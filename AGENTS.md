# Codex Instructions

This is the Codex boundary for repositories using the Harness Firmware starter. Claude Code keeps using `CLAUDE.md` and `.claude/` unchanged.

## Defaults

- Read `.agents/skills/caveman/SKILL.md` before the first reply and follow it, without asking or requiring `$caveman`. It covers session replies and files only agents read (skill bodies and their references, `.claude/reference/` entries, subagent briefs). In short: cut whole sentences that add nothing, keep normal grammar in the rest, and make the last message of a job stand alone. "Stop caveman" or "normal mode" turns it off for the current session only.
- Use the Writing skill for text other people read, such as website copy, product UI, onboarding, guides, release notes, commits and PR text.
- No jargon, in chat or in files: say what a thing does in plain words instead of coining labels, internal codes or shorthand the reader hasn't seen. If a new term is unavoidable, define it the first time.
- State every condition and consequence in security warnings, irreversible confirmations, and ambiguous multi-step decisions.
- Read only `CLAUDE.md`'s `What this project is`, `Verification` (`CRITICAL: Verification` in older copies), and `Environment & deploy target` sections for configured project facts. Use `.claude/reference/` for architecture, commands, deployment, and pitfalls. Other `CLAUDE.md` workflow rules are not Codex instructions.
- Never execute `.claude/hooks/session-start.sh` in Codex.
- No unit tests or type tests unless the user asks.
- When two fixes in a row fail to clear the same failure (same test, same error), stop. Write down in one sentence the assumption both fixes share and test it directly before a third attempt. Never switch to a weaker check to get a pass. If the assumption is false, start the next fix from what is true. Loop skills with their own rule for repeated failures follow theirs.
- A test or check that would still pass if the code returned nothing proves nothing. Before trusting one you wrote or have never seen fail, run it once on a case it must reject and watch it fail: missing or empty output, or, for a check that looks for something absent (a linter, secret scan or brand gate), a planted bad case.
- Don't silence the compiler, type checker or linter to make an error or warning go away: no `@ts-ignore`, `@ts-nocheck`, `as any`, `eslint-disable`, `#[allow(...)]`, `# type: ignore` or `# noqa`, and no turning a rule or strict mode off in config. Fix the cause. A suppression is right only when the tool is wrong about this code (a false positive, or a gap in third-party types); then scope it to the smallest unit the tool allows and name the tool's mistake in its comment or `reason`.

## Capabilities

- Inspect tools exposed in the current session before using subagents, browser control, connectors, or interactive input. Config flags alone are not proof.
- All sessions and subagents on the same Playwright major.minor version share one test Chrome: `connectSharedChrome()` from `scripts/lib/shared-browser.mjs` (needs `playwright` or `playwright-core` installed). Each parallel job uses its own `browser.newContext()`, never a tab in someone else's, and ends with `browser.close()`, which leaves Chrome running for the others. Launch a separate one through `launchPlacedChrome()` (`scripts/lib/launch-chrome.mjs`) only for frame-timing or performance measurements, heavy 3D, video export, special launch flags or a debugging port, a visible window, a persistent profile or extension, or crash and memory tests. The `playwright-iso` MCP server from `.mcp.json` (`@playwright/mcp --isolated`) is one browser per session, shared by every agent that uses it (`--isolated` only keeps the profile in memory): use it from one agent at a time. Never the official playwright plugin: it holds one persistent profile, and a second connection fails with "Browser is already in use ... use --isolated" and deadlocks.
- Run independent subagent work in parallel when the parts don't depend on each other's results or edit the same files; keep dependent or overlapping work sequential, and give parallel writers separate files or worktrees.
- Spawn subagents with fresh context (`fork_turns: "none"`) and a self-contained brief by default. Inherit conversation history only when the task specifically benefits from it. Independent reviewers always start fresh; report a capability gap if the exposed runtime cannot provide this.
- Serial fallback is valid only when independence is not part of the deliverable. `impartial-review` and `why` require fresh independent context; if unavailable, report the gap.
- Claude `Workflow` programs are not Codex programs. Recreate their intent with exposed Codex agents or flag them blocked.
- Keep critical Codex rules here rather than in project hooks, which require separate trust and can be disabled.

## Safety

- Caveman is a communication default, not side-effect authorization. Auto-merge and other persistent side-effect modes require explicit current-session intent.
- Project memory is `.claude/reference/`, read and written through the `recall` skill. Do not use or enable Codex's built-in `memories` feature for project knowledge. Before opening or updating a pull request, re-check the reference entries the change may have made stale (`recall`: `memory-audit.mjs --diff`).
- Standing exception: a confirmed project quirk that cost a retry, a backed-out change, or a user correction may be saved to `.claude/reference/pitfalls.md` without asking (see the recall skill). No other reference or memory write inherits this, except that a requested `$user-walk` run refreshes `.claude/reference/features.md` (feature names and locations) as part of that run.
- Stage explicit paths, preserve unrelated changes, and verify before claiming completion.
- If a skill causes a permission request, pause, or unfinished authorized work, link the exact `SKILL.md`, quote the blocking instruction, and explain why existing authorization does not cover the action. Distinguish an explicit requirement from an interpretation; user instructions take precedence over skill guidelines within system and developer constraints.

## Claude review on every PR

Nothing merges until the PR has been through an Opus review (`opus-review` where installed, else `$claude-review` with the Opus model, or in merge mode the `merge` skill's Opus loop) and its surviving findings are fixed or explicitly waived by the user. This applies to every merge path, including `gh pr merge` and squash-merges done by agents.

- **Run it automatically.** Opening or updating a PR is itself the trigger: run `opus-review` where installed (repo `.agents/skills/`, then `~/.codex/skills/`), else `$claude-review` with `--model opus`, at high effort, in the same turn, without asking and without waiting for a merge request. Naming it as a next step and stopping does not count. This standing rule is the user's request and model choice for that review. In merge mode (the user typed `$merge` or `/merge`) the `merge` skill's loop replaces this trigger: three fresh-context self-reviewers, then `$codex-review`, then `$opus-fullreview` and up to 3 Opus reruns, with `$codex-review` again on every head move before an Opus rerun. Don't run a separate Opus review on top of it.
- Sequence: open PR → the Opus review on the full PR diff against the default branch → verify each finding → fix confirmed BLOCKING and SHOULD-FIX findings → push → merge. Rerun only on the user's OK, because each run bills their Claude subscription. Typing `$merge` or `/merge` is that OK for every PR in the rest of the session. Only the user's own typed `$merge` or `/merge` turns merge mode on: a plain "merge" or "merge it" gets the normal path above, and never opening the `merge` skill file on your own to start its loop.
- If the Claude CLI is unavailable (not logged in, CLI broken, `opus` alias rejected), say so and stop before merging. Never substitute a self-review and call it done.
- The review result goes in the handover: source attribution, findings that survived verification, and what was fixed.

## Shared Assets

- `.claude/skills/` remains Claude’s library. Codex uses standalone native skills under `.agents/skills/`, registered in `.agents/skill-modes.json` as `native` or `disabled` (Claude-only). Read them directly and resolve resources from their Codex skill directory.
- Read relevant `.claude/reference/` material before unfamiliar work and `.agents/CODEX-SKILL-COMPATIBILITY.md` before adapted, gated, or dangerous skills.
- Adding or editing a skill updates its standalone Codex version in the same change and registers it `native` (or `disabled`) in `.agents/skill-modes.json`; never ship a generated adapter. For a `native` skill, once its port matches, run `node .claude/scripts/sync-codex-skills.mjs --baseline <name>` (`disabled` skills skip it), then `--check`; it warns on drift or a missing registration, locally and in CI, and fails only on unreadable input. Use `addskill` for create/import/update/install; it uses built-in `skill-creator` for Codex authoring.
- For Codex setup, skills, or runtime troubleshooting, inspect local configuration, exposed tools, and relevant installed sources first. Consult official documentation when local evidence is insufficient or current product behavior needs verification.
- Tool mapping: `.agents/codex-tools.md`.

## Starter Maintenance

Only in the canonical `claude-starter` template repository: keep `bootstrap/` PowerShell 5.1 files ASCII-only and shell scripts LF. Claude gets its hooks and slash skills; Codex gets `AGENTS.md` and `.agents/skills/`. Keep private paths, tokens, and maintainer-only workflow out of defaults.
