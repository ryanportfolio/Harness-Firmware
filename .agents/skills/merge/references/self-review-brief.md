# Self-review: packet, areas, launch, brief (Step 2)

The 3 agents share the lead's vendor: fresh context, not vendor independence.

## Packet

Before any launch, create `<repo>/.tmp/merge/<pr>-<head7>/`, then `git diff --output=<that folder>/diff.patch <base>..<head>` (UTF-8 from any shell). Base = `git merge-base origin/<target> <head>` SHA (not target tip: once target moves, a two-dot diff from tip shows target's new commits as PR reverts). Reviewers read the packet and run no git: subagents may not reach the worktree's git folder. Working tree stays at `<head>` while reviewers run; any uncommitted changes in the checkout → reviewers and the Gemini seat use a clean worktree at `<head>` instead (never reset the user's edits).

## Areas

Split change into 3 areas from what PR + session actually involve, little overlap; more concerns → group them. Tiny PR → split whole diff by lens: false success; common real inputs + error paths; docs vs code.

## Launch

Spawn 3 agents concurrently with the exposed multi-agent tools, then wait for all 3. Fresh context each: Codex → `fork_turns: "none"`; Antigravity → `invoke_subagent`, not forked, same workspace, lead's model; Harness-Core → 3 `helper` calls in one turn (fresh context by design). No secrets or private data in briefs.

Right after, read [gemini-reviewer.md](gemini-reviewer.md) and launch what it asks for: `neon-review` when required (either lead), else the optional Gemini seat (Codex lead). Wait for all 3, plus that command when launched.

## Brief

Each brief standalone:

- repo root pasted verbatim from `git rev-parse --show-toplevel`, packet path, base + head SHA; "read `diff.patch`; run no git command";
- assigned files + area to cover; other 2 areas named, running in parallel, so it stays in its own;
- browser work (if any): own `browser.newContext()` per reviewer in shared Chrome via `connectSharedChrome()` (repo `scripts/lib/shared-browser.mjs`, else `~/.claude/scripts/shared-browser/`); own headed Chrome only for frame timing, heavy 3D or special launch flags, with `--window-position=-2400,-2400 --mute-audio`;
- bug classes in priority order: false success (reports pass/clean/done when it isn't), then wrong results on common real inputs, then crashes;
- PR's goal in 1-2 sentences + scope rule: finding only on another path, a rare input, a small perf cost, or extra compatibility = NITPICK unless it breaks the goal (security, auth, data loss keep impact severity); code, tests, guards or options the goal doesn't need = NITPICK finding, fix = smaller version;
- what earlier rounds already fixed, so it hunts new bugs;
- rules: reproduce every bug before reporting it; fixtures + scratch only under `.tmp/selfreview/<area>/`; never edit repo files, commit, push, or start nested agents or reviews;
- return: line 1 = `read: diff.patch <lines> lines; files: <paths read>`; then confirmed findings, each w/ severity (BLOCKING / SHOULD-FIX / NITPICK), file:line, reproduction per `codex-review` Step 5 (command + observed vs expected; can't run → exact lines + the input that reaches them; for skill/doc text, quoted contradiction or broken stated rule), suggested fix; then unproven security/auth/data-loss concerns only, as a separate list; then any tool error it hit.

## Usable report

Counts only when the report is complete (not cut off, findings section delivered), line 1 gives the right `diff.patch` line count, lists every assigned file (deleted files count as covered by their diff hunks), and no unresolved tool error on them. Else relaunch that area once (one relaunch per area per Step 2); fails again → area uncovered: say so, never count it clean.

## After triage

Delete the packet folder once Step 2 ends, unless a reviewer failed: keep it, name it in the report.
