import {spawn, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {closeSync, existsSync, openSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync} from 'node:fs';
import {delimiter, isAbsolute, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const runner = fileURLToPath(new URL('../codex-run/codex-run.mjs', import.meta.url));
const roles = JSON.parse(readFileSync(new URL('../codex-run/models.json', import.meta.url), 'utf8')).roles;
const seats = {
  fable: {vendor: 'claude', model: 'claude-fable-5-2', effort: 'high'},
  opus: {vendor: 'claude', model: 'claude-opus-5-6', effort: 'medium'},
  ...Object.fromEntries(['sol', 'sol-prev', 'astra'].map(role => [role, {...roles[role], vendor: 'codex'}])),
  'helium-xhigh': {vendor: 'agy', model: 'gemini-helium-xhigh', effort: 'xhigh'},
  'neon-high': {vendor: 'agy', model: 'gemini-4-neon-high', effort: 'high'},
};
const readTools = 'Read,Glob,Grep';
const claudeFlags = [
  '--permission-mode', 'dontAsk', '--permission-prompts', 'none', '--restricted', '--safe-mode',
  '--tools', readTools, '--allowedTools', readTools, '--disable-slash-commands',
  '--strict-mcp-config', '--no-session-persistence', '--no-chrome', '--output-format', 'stream-json', '--verbose',
];
const agySettings = JSON.stringify({permissions: {
  allow: ['read_file(*)'],
  deny: ['command(*)', 'write_file(*)', 'mcp(*)', 'read_url(*)',
    'execute_url(*)', 'download_url(*)', 'unsandboxed(*)'],
}});

function hash(text) {
  return createHash('sha256').update(text).digest('hex');
}

function inside(root, path) {
  const local = relative(root, path);
  return !isAbsolute(local) && local !== '..' && !local.startsWith('..' + sep);
}

// Ignore the checkout and relative PATH entries even during preflight.
function executable(name, cwd) {
  const suffix = process.platform === 'win32' ? '.exe' : '';
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    if (!isAbsolute(dir) || inside(cwd, dir)) continue;
    try {
      const file = realpathSync.native(resolve(dir, name + suffix));
      if (!inside(cwd, file) && statSync(file).isFile()) return file;
    } catch { /* Continue to the next PATH entry. */ }
  }
  throw new Error(name + ' executable was not found outside the checkout on PATH.');
}

// Claude seats must use the signed-in Max account and the pinned model, whatever proxy, key, model
// or host-app settings this session carries, so Claude never sees those settings. The two kept
// names say where the login and Git Bash are.
const claudeOverride = /^(ANTHROPIC_|CLAUDE(?!_CONFIG_DIR$|_CODE_GIT_BASH_PATH$)|FALLBACK_FOR_ALL_PRIMARY_MODELS$)/i;
const claudeEnv = Object.fromEntries(Object.entries(process.env).filter(([name]) => !claudeOverride.test(name)));

function probe(command, args, cwd, env = process.env) {
  return spawnSync(command, args, {cwd, env, encoding: 'utf8', windowsHide: true, timeout: 30_000});
}

function preflight(vendor, selected, cwd, command) {
  if (vendor === 'codex') {
    const result = probe(process.execPath, [runner, '--preflight'], cwd);
    if (result.status !== 0) throw new Error('Codex runner is unavailable. Run its --preflight for details.');
    return;
  }
  if (vendor === 'agy') {
    const catalog = probe(command, ['models'], cwd);
    if (catalog.status !== 0) throw new Error('Antigravity catalog is unavailable. Check agy models.');
    const slugs = new Set(catalog.stdout.split(/\r?\n/).map(line => line.trim().split(/\s+/)[0]));
    const missing = selected.filter(([, seat]) => seat.vendor === 'agy' && !slugs.has(seat.model));
    if (missing.length) throw new Error('Antigravity catalog missing ' + missing.map(([name]) => name).join(', '));
    return;
  }
  const help = probe(command, ['-p', '--help'], cwd, claudeEnv);
  if (help.status !== 0 || claudeFlags.some(flag => flag.startsWith('--') && !help.stdout.includes(flag))) {
    throw new Error('Claude CLI does not support the required restricted print options.');
  }
  const result = probe(command, ['auth', 'status'], cwd, claudeEnv);
  let auth;
  try { auth = JSON.parse(result.stdout); } catch { /* Require structured auth evidence below. */ }
  if (result.status !== 0 || auth?.loggedIn !== true || auth.authMethod !== 'claude.ai' ||
      auth.apiProvider !== 'firstParty' || auth.subscriptionType !== 'max') {
    throw new Error('Claude CLI did not verify a first-party Claude Max login.');
  }
}

function verifiedClaudeAnswer(output, model) {
  const events = output.trim().split(/\r?\n/).map(line => JSON.parse(line));
  const result = events.at(-1);
  const observed = new Set(events.filter(event => event.type === 'assistant' && event.message?.model &&
    event.message.model !== '<synthetic>').map(event => event.message.model));
  const usage = result?.modelUsage ?? {};
  if (result?.type !== 'result' || result.is_error !== false || !result.result?.trim() ||
      observed.size !== 1 || !observed.has(model) || Object.keys(usage).length !== 1 ||
      usage[model]?.canonicalModel !== model || usage[model]?.provider !== 'firstParty') {
    throw new Error('Claude answer or exact first-party model could not be verified.');
  }
  return result.result;
}

async function runSeat(name, seat, cwd, run, briefPath, brief, command) {
  const output = resolve(run, name + '.out');
  const log = resolve(run, name + '.err');
  let args;
  if (seat.vendor === 'codex') {
    args = [runner, '--out', resolve(run, name), '--role', name, '--sandbox', 'read-only',
      '--timeout-min', '60', '--cd', cwd, '--label', 'jeeves ' + name, '--prompt-file', briefPath];
  } else if (seat.vendor === 'claude') {
    args = ['-p', '--model', seat.model, '--effort', seat.effort, ...claudeFlags];
  } else {
    const prompt = 'Read "' + briefPath + '" and answer it. Open no other file in its folder.';
    args = ['--model', seat.model, '--settings', agySettings, '--disable-slash-commands', '-p=' + prompt];
  }

  const out = openSync(output, 'wx');
  let err;
  let exit;
  try {
    err = openSync(log, 'wx');
    exit = await new Promise((done, fail) => {
      const input = seat.vendor === 'claude' ? 'pipe' : 'ignore';
      const env = seat.vendor === 'claude' ? claudeEnv : process.env;
      const child = spawn(command, args, {cwd, env, windowsHide: true, stdio: [input, out, err]});
      if (child.pid) console.log(name + ': started (PID ' + child.pid + ')');
      child.once('error', fail);
      child.once('close', (code, signal) => done({code, signal}));
      child.stdin?.on('error', fail);
      child.stdin?.end(brief);
    });
  } finally {
    closeSync(out);
    if (err !== undefined) closeSync(err);
  }

  if (seat.vendor === 'codex') {
    const resultPath = resolve(run, name, 'result.json');
    if (existsSync(resultPath)) {
      const result = JSON.parse(readFileSync(resultPath, 'utf8'));
      if (!result.ok) throw new Error(result.reason ?? 'Codex result failed validation.');
      if (exit.code === 0) return;
    }
    throw new Error(exit.code === 0 ? 'Codex result.json missing.' : 'Exit ' + (exit.signal ?? exit.code));
  } else {
    if (exit.code !== 0) throw new Error('Exit ' + (exit.signal ?? exit.code));
    const raw = readFileSync(output, 'utf8');
    const answer = seat.vendor === 'claude' ? verifiedClaudeAnswer(raw, seat.model) : raw;
    if (!answer.trim()) throw new Error('Empty answer.');
    writeFileSync(resolve(run, name + '.md'), answer, {flag: 'wx'});
  }
}

async function main() {
  const {values} = parseArgs({options: {
    dir: {type: 'string'}, run: {type: 'string'}, preflight: {type: 'boolean'}, only: {type: 'string'},
  }});
  if (!values.dir || (!values.preflight && !values.run)) {
    throw new Error('Usage: node jeeves-run.mjs --dir <checkout> [--preflight | --run <folder>] [--only <seat,...>]');
  }
  // .native returns the on-disk letter case, so a lowercase drive or folder still matches Git's path.
  const cwd = realpathSync.native(values.dir);
  const git = probe(executable('git', cwd), ['rev-parse', '--show-toplevel'], cwd);
  if (git.status !== 0 || realpathSync.native(git.stdout.trim()) !== cwd) throw new Error('--dir must be the checkout root.');
  const requested = values.only?.split(',') ?? Object.keys(seats);
  if (requested.some(name => !Object.hasOwn(seats, name)) || new Set(requested).size !== requested.length) {
    throw new Error('Unknown or duplicate seat in --only.');
  }
  const selected = requested.map(name => [name, seats[name]]);
  let run;
  let brief;
  let briefPath;
  if (!values.preflight) {
    run = realpathSync.native(values.run);
    if (inside(cwd, run)) {
      throw new Error('Use a run folder outside the checkout.');
    }
    briefPath = resolve(run, 'brief.md');
    if (!existsSync(briefPath) || readdirSync(run).some(file => file !== 'brief.md')) {
      throw new Error('Use a fresh run folder containing only brief.md.');
    }
    brief = readFileSync(briefPath, 'utf8');
    if (!brief.trim()) throw new Error('brief.md is empty.');
  }
  const blocked = [];
  const commands = new Map();
  for (const vendor of new Set(selected.map(([, seat]) => seat.vendor))) {
    try {
      const command = vendor === 'codex' ? process.execPath : executable(vendor, cwd);
      preflight(vendor, selected, cwd, command);
      commands.set(vendor, command);
    } catch (error) { blocked.push(vendor + ': ' + error.message); }
  }
  if (blocked.length) throw new Error(blocked.join('\n'));
  console.log(JSON.stringify(Object.fromEntries(selected), null, 2));
  if (values.preflight) return;

  const briefSha256 = hash(brief);
  writeFileSync(resolve(run, 'launch.json'), JSON.stringify({
    cwd, seats: Object.fromEntries(selected), briefSha256,
  }, null, 2), {flag: 'wx'});
  const states = await Promise.all(selected.map(async ([name, seat]) => {
    try {
      await runSeat(name, seat, cwd, run, briefPath, brief, commands.get(seat.vendor));
      console.log(name + ': completed');
      return [name, {completed: true}];
    } catch (error) {
      console.error(name + ': ' + error.message);
      return [name, {completed: false, reason: error.message}];
    }
  }));
  writeFileSync(resolve(run, 'seats.json'), JSON.stringify(Object.fromEntries(states), null, 2));
  if (hash(readFileSync(briefPath, 'utf8')) !== briefSha256) {
    throw new Error('The shared brief changed during the run. Discard the comparison.');
  }
  if (states.some(([, state]) => !state.completed)) process.exitCode = 1;
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
