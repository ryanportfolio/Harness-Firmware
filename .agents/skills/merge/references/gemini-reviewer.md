# Neon (Gemini) reviewer (Step 2)

Whole diff, read-only.

**Required** (either lead) when the user's or repo's rules ask for a Neon review before merge, or the `neon-review` skill is installed (repo `.agents/skills/`, `~/.agents/skills/`, `~/.codex/skills/` or `~/.claude/skills/`):

- Run `neon-review` on the full PR diff, following its `SKILL.md` in full. Skip every section below. Merge mode is the user's OK for this run and one retry. A Neon lead's own subagents never count as this run.
- It counts only when that skill's success check passes (`verdict: "PASS"` in `evidence.json`, which covers reading the scope packet).
- Both tries fail, or the skill is missing → PR `blocked` now, before Step 3 spends Codex and Opus runs: report the reason, never merge, and never substitute another reviewer. Only the user can waive the run.
- One counted run per PR is enough; later Codex and Opus runs cover fixes. A repeated Step 2 after a large fix skips it.

**Not required** → optional Gemini seat for a Codex lead, sections below; Neon lead: none. Failed gate or run = one report line, no question, never blocks.

Model slug: `gemini-4-neon-high`. Newer Gemini ships → change it in all 3 places in this file.

## Gate + launch script

Write one `.sh` file with literal paths, run it with Git Bash (SKILL.md **Shell**), right after spawning the other reviewers. It touches agy's home folders and model service: sandbox blocks it → request escalation once; denied → `Gemini: skipped (sandbox)`. 30 min cap.

```bash
test -f ~/.claude/scripts/agy-run/agy-run.mjs || { echo "GATE: runner missing"; exit 2; }
models=$("$LOCALAPPDATA/agy/bin/agy.exe" models) || { echo "GATE: agy models failed (exit $?)"; exit 2; }
[ -n "$models" ] || { echo "GATE: agy models returned nothing"; exit 2; }
grep -q '^gemini-4-neon-high' <<< "$models" || { echo "GATE: slug not listed"; exit 2; }
cd "<repo>" && node ~/.claude/scripts/agy-run/agy-run.mjs --out "<run>/gemini.md" --log "<run>/gemini.log" -- --model gemini-4-neon-high --print-timeout 0 --settings '{"permissions":{"allow":["read_file(*)"],"deny":["command(*)","read_url(*)","write_file(*)","edit_file(*)"]}}' -p="Read <run-windows-path>\brief.md and answer it as it asks." > "<run>/gemini.account.json"
```

- `GATE: runner missing` or `GATE: slug not listed` → `Gemini: skipped (<GATE line>)`. Any other `GATE:` line (agy failed or returned nothing) → `Gemini: failed (<GATE line and stderr>)`. Continue either way.
- `agy models` is free. Fresh agy conversation every run (never `-c` / `--continue`).
- `--settings` makes it read-only (shell, URL fetch and writes denied; tested). It can still read any local file, so the diff and repo files it opens go to Google.
- Runner switches to the backup account on a 429 quota hit by itself (pre-approved). `gemini.account.json` `failover: true` → report "backup account".

## Brief

- `<run>` = new folder outside repo: `mktemp -d "${TMPDIR:-/tmp}/merge-gemini-XXXXXXXX"` (Git Bash); `cygpath -w` → Windows path.
- Copy the Step 2 packet's `diff.patch` to `<run>/diff.patch`.
- `<run>/brief.md`: PR goal + scope rule, bug classes in priority order, earlier fixes, whole diff and all lenses to cover, same severity scale as other reviewers. Gemini reads `<run>\diff.patch` and repo files, runs nothing: no reproduction asked; return each finding with severity, file:line, reasoning, how to reproduce, suggested fix. Line 1 = model id its environment reports.

## Result

Failed run (no `GATE:` line and non-zero exit, empty `gemini.md`, line 1 not a Gemini id, timeout, untrusted-folder refusal) → no relaunch: `Gemini: failed (<reason from gemini.log>)`, continue. Never counts as clean.
