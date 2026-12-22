# Neon (Gemini) reviewer (Step 2)

5th reviewer, other vendor → catches blind spots the Opus reviewers share. Whole diff, read-only. Launch it in the same message as the 4 `Agent` calls. Wait for all 4, plus its background exit when it launched.

**Required** when the user's or repo's rules ask for a Neon review before merge, or when `~/.claude/scripts/agy-run/agy-run.mjs` exists. Then a failed gate or failed run is retried once. If there is still no usable report, the PR is `blocked`: report the reason, never merge, and never substitute another reviewer. Only the user can waive it. One completed whole-diff run per PR is enough; Codex reruns cover later fixes.

**Not required** (neither is true) → failed gate or run = one report line, no question, never blocks.

Model slug lives only here: `gemini-4-neon-high`. Newer Gemini ships → change this one slug.

## Gate

From session's own Bash, before launch, both must pass:

```bash
test -f ~/.claude/scripts/agy-run/agy-run.mjs
"$LOCALAPPDATA/agy/bin/agy.exe" models 2>/dev/null | grep -q '^gemini-4-neon-high'
```

`agy models` is free, no usage. Either fails → report line `Gemini: skipped (<runner missing | agy missing or signed out | slug not listed>)`, finish the other reviewers, then apply **Required** above.

## Brief

- `<run>` = new folder outside repo: `mktemp -d "${TMPDIR:-/tmp}/merge-gemini-XXXXXXXX"`; `cygpath -w` → Windows path. Literal paths in every command.
- Write `git diff <base>..<head> > <run>/diff.patch` (base = merge-base SHA, same as other reviewers).
- `<run>/brief.md`: PR goal + scope rule, bug classes in priority order, earlier fixes, all areas listed as what to cover (whole diff, all lenses, not one area), same severity scale as other reviewers. Gemini is read-only: it reads `<run>\diff.patch` and repo files, runs nothing. So: no reproduction asked; return each finding with severity, file:line, reasoning, how to reproduce, suggested fix. Line 1 = model id its environment reports.

## Launch

Same message as the other reviewers' launch, one background Bash call (`run_in_background: true`, `timeout: 1800000`). Fresh agy conversation (never `-c` / `--continue`).

```bash
cd "<repo>" && node ~/.claude/scripts/agy-run/agy-run.mjs --out "<run>/gemini.md" --log "<run>/gemini.log" -- --model gemini-4-neon-high --print-timeout 0 --settings '{"permissions":{"allow":["read_file(*)"],"deny":["command(*)","read_url(*)","write_file(*)","edit_file(*)"]}}' -p="Read <run-windows-path>\brief.md and answer it as it asks." > "<run>/gemini.account.json"
```

- Read-only by permission, not by brief: shell, URL fetch and file writes are denied (headless agy auto-denies anything not allowed; tested: `git status` → `Permission denied`). Gemini cannot change the checkout or send data anywhere except its own model service. It can still read any local file, so the diff and repo files it opens go to Google.
- Runner switches to the backup account on a 429 quota hit by itself (pre-approved). `gemini.account.json` `failover: true` → report "backup account".

## Result

- Wait for its background exit before triage.
- Failed run (non-zero exit, empty `gemini.md`, line 1 not a Gemini id, timeout, untrusted-folder refusal) → report line `Gemini: failed (<reason from gemini.log>)`, then apply **Required** above. Never counts as clean.
- Findings → normal triage: session reproduces each one itself before fixing.
