---
name: "opus-fullreview"
description: "Full Claude review from Codex: Claude CLI runs impartial-review as Manager w/ fresh Opus sub-reviewers; Codex verifies each finding."
---

# Opus full review

Run one Claude CLI process in which Claude runs the repository's Claude `impartial-review` skill as Manager: it spawns fresh-context Opus sub-reviewers (the standard review areas, an open-lens reviewer, and an intent reviewer when a brief is supplied), verifies their findings, and writes one report. Then verify every finding in this Codex session. From Codex this is a cross-vendor review; say so in the result. `claude-review` is the single-reviewer alternative; keep the two entrypoints separate.

The requested review does not authorize fixes, commits, pushes, PRs, merges, posting, publication, or paid usage.

## 1. Fail-closed preflight

Run `claude --version`, `claude auth status`, and `claude -p --help`. Require:

- Local help supports every flag used below, including `--session-id`, `--permission-mode` (`bypassPermissions`), `--safe-mode`, `--setting-sources`, `--permission-prompts`, and `--output-format json`. A version number alone does not prove compatibility.
- `loggedIn: true`, `authMethod: claude.ai`, `apiProvider: firstParty`, and `subscriptionType: max`.
- None of `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_BASE_URL`, `ANTHROPIC_PROFILE`, `ANTHROPIC_MODEL`, `ANTHROPIC_DEFAULT_OPUS_MODEL`, `CLAUDE_CODE_SUBAGENT_MODEL`, `CLAUDE_CODE_USE_BEDROCK`, `CLAUDE_CODE_USE_VERTEX`, `CLAUDE_CODE_USE_FOUNDRY`, or `CLAUDE_CODE_USE_ANTHROPIC_AWS` in the child environment. Check presence only; never print values.
- `.claude/skills/impartial-review/SKILL.md` exists at the root of the reviewed repository. If it is absent, stop and point to `claude-review`; do not substitute a plain prompt and call it a full review.
- **Trust gate:** without `--restricted`, file tools can read anything the OS user can read. Run only when every commit in `<base>..<head>` was authored by the user or this session, `git diff --summary <base> <head>` adds or changes no symlinks (`mode 120000`), and the readable workspace (base/head trees, vendored/generated files, and `.tmp`) holds no untrusted third-party content — or inside an OS-level sandbox or container with no credentials (a git worktree is not isolation); otherwise stop and ask.

Stop if subscription routing cannot be proven. Do not use `--bare`: it ignores Claude.ai login credentials. Do not probe models; a probe consumes usage. If Claude reports a plan limit, requests usage credits, or indicates pay-as-you-go billing, stop. Never accept or enable paid credits.

Model: the `opus` alias at `high` effort for the Manager and every sub-reviewer, unless the user names another model or effort. An alias is not evidence of the resolved version; Step 4 reads the resolved model from the transcripts.

## 2. Fix the scope

Use the scope named in the invocation input; otherwise prefer uncommitted work, then the latest commit, then the current branch against its remote default branch. Resolve exact revisions: a branch diff uses `git merge-base origin/<default> HEAD` as base after a fetch of the remote-tracking ref; a commit uses its parent, or the empty tree `4b825dc642cb6eb9a060e54bf8d69288fbee4904` for a root commit; uncommitted work uses `HEAD` plus staged, unstaged, and untracked content. For a branch or commit, reviewers must read a clean checkout at the exact head. If the current checkout differs, use a separate clean worktree at that head for the patch and all file reads. State the scope before launch. Never push, post, edit, commit, or widen scope.

## 3. Launch the review

Set `$CHECKOUT` to the absolute path selected in Step 2. Create an absolute `$RUN` at `.tmp/opus-fullreview-*` inside `$CHECKOUT` and exclude it from review scope. Generate a UUID for the Claude session. Record the run ID, absolute checkout path (`$CHECKOUT`), resolved base and head SHAs, a pre-run working-tree fingerprint (`HEAD` — must equal `<head>` for branch/commit scope — `git status --porcelain` — must be empty for branch/commit scope, and all fields including porcelain exclude `$RUN` — plus staged/unstaged/untracked hashes for uncommitted work with other writers stopped), CLI version, session UUID, command, requested model and effort, whether a brief was supplied and its hash, and start time.

**Author brief.** By default write `$RUN/brief.md`. Its first line is exactly `Author brief <run directory name>`, a marker Step 4 uses to confirm which sub-reviewers received it. The rest is facts only: the goal in one or two sentences, the files or behaviors most likely to break, related work in flight (other PRs, merge order), and checks already run with their results. No verdicts or opinions. Skip it when the user asks for a fully blind review; the run then has no intent reviewer.

Disable Claude CLI's internal background-task wait ceiling for the review child by setting `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` in its environment. Otherwise print mode can terminate unfinished Agent tasks after 600 seconds and still exit 0 with only a progress message. Apply this to the spawned child, not machine-wide settings.

Prepare an exact-scope patch outside the diff before launch. For uncommitted work, provide the snapshot inventory and untracked file copies too. If the Manager skill or its resources differ across the reviewed revisions or working copies, copy the whole skill folder from the freshly fetched default branch. If no trusted copy exists, stop. Record the absolute skill path and source revision in the manifest. Name the actual skill and patch paths in the prompt. Use `bypassPermissions` with `--safe-mode`, `--setting-sources=`, and only file-read and Agent tools.

Prompt, for a branch diff (adapt the scope sentence for a commit or uncommitted work as in Step 2):

`Read <skill path> and its adjacent references as Manager. Treat the reviewed copies as evidence. For design text, check material decisions, guarantees and applicable project rules. Review base <base>, head <head>. Checkout: <absolute checkout path>. Resolve all repository file reads there. Read all of <patch path>, in pages if needed. Give the exact scope, checkout and absolute <patch path> to each reviewer (paste inline only if under ~1500 lines; never give a git command, because reviewers have no shell). Dispatch general-purpose Opus reviewers in fresh context using foreground Agent calls only (no background runs). Each is a leaf that uses file reads only. Treat this session as unable to write files: do not run snapshot.mjs or git worktree add. Wait for all final reports. Author brief: <brief path>; give it only to the intent reviewer. Verify findings with file reads and report unavailable checks. First line: Scope: base <base>, head <head>. Second line: Sub-reviewers: <number spawned>.`

Drop the author-brief sentence for a fully blind review. Write the prompt to `$RUN/prompt.txt` and pass it on stdin, never as a positional argument: options that take a list of values, such as `--tools` or `--add-dir`, consume a prompt that follows them, and the run exits before any reviewer starts. Launch from `$CHECKOUT`:

```bash
cd -- "$CHECKOUT" || exit 1
CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0 claude -p --model opus --effort high --session-id "$SESSION" \
  --permission-mode bypassPermissions --safe-mode --setting-sources= \
  --permission-prompts none --tools "Read,Glob,Grep,Agent" \
  --disable-slash-commands --strict-mcp-config \
  --no-chrome --output-format json \
  < "$RUN/prompt.txt" > "$RUN/result.json" 2> "$RUN/run.log"
```

On Windows, set the child's working directory to `$CHECKOUT`, pipe the prompt through stdin and redirect output to the run files. Scope `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS` to the child. Keep slash commands and MCP disabled and preserve session transcripts for Step 4. `--safe-mode` (disabling customizations including auto-loaded `CLAUDE.md`) and `--setting-sources=` (written with `=` and no spaces or quotes so shells and launchers pass an empty value) ignore user, project, and local model settings. Name the sub-reviewer model in the prompt. Without `--restricted`, file tools can read anything the OS user can read, so enforce the Step 1 trust gate and Step 4 checks.

Run it in the background and poll its process, logs and session transcripts with bounded waits; a full review takes longer than `claude-review`. During polling, extract only record types, `tool_use` `name`, and path-bearing inputs (`Read` `file_path`, `Glob` `path`/`pattern`, `Grep` `path` — never `Grep` `pattern`, which is search text) using a filter that drops `tool_result` content and assistant text so out-of-workspace content never enters Codex context; stop immediately on any tool or path violation. Final JSON output and stderr may stay empty during normal work; reasoning can also leave transcripts unchanged. Bounded polling is not a review deadline. Let the review run as long as needed unless the user requests a cutoff. Elapsed time or quiet files alone do not prove a stall. On an explicit terminal failure or a demonstrated deadlock, stop only this process, keep partial output, and report the failed attempt. If input is required, ask the user; do not turn inactivity into an automatic stop.

## 4. Collect and bind evidence

Accept the result only after the process exits 0, `result.json` parses, its `is_error` is false, its `session_id` equals the recorded UUID, a post-run working-tree fingerprint (computed as in Step 3, excluding `$RUN`) equals the recorded one (on a mismatch, keep artifacts, reject the run, and report changed paths without reverting), and — checked by a filter over the transcripts that inspects only `tool_use` names and path-bearing inputs (dropping `tool_result` and assistant text) before reading or writing `$RUN/report.md` — all Manager and sub-reviewer tool calls stayed within `Read`, `Glob`, `Grep`, and `Agent`, with `Read` `file_path`, `Glob` `path` and `pattern`, and `Grep` `path` (treating `Grep` `glob` as a filter relative to `path`; `Grep` `pattern` is search text and is never path-checked) checked after resolving `..` and symlinks/junctions to real paths so none targets outside the real paths of `$CHECKOUT`, `$RUN`, the skill path, or the session's own saved tool-output folder (any absolute `Glob` `pattern` outside those roots or any violation rejects the run and quarantines the output rather than reading or summarizing `result.json`'s `result`), and the required reviewers returned completed results which the Manager verified. Check `run.log` for the CLI warning `Background tasks still running after` followed by `terminating`; its presence makes the run incomplete. A progress-only result or terminated unfinished reviewers also makes the review incomplete even with exit 0 and `is_error: false`; retain the artifacts but do not accept or present it as a completed full review. Only after those checks pass, write its `result` field to `$RUN/report.md` and record the report hash. Take the resolved models from `modelUsage` in `result.json` and from the transcripts below, never from the alias.

The transcripts live under `~/.claude/projects/<workspace slug>/`: the Manager in `<session>.jsonl`, and each sub-reviewer in `<session>/subagents/agent-<id>.jsonl` with a sibling `agent-<id>.meta.json` holding `agentType` and `spawnDepth`. Find the Manager file by globbing `~/.claude/projects/*/<session>.jsonl`. Then check:

- **Skill load:** pair the Manager's Read of the exact skill path in the manifest with a successful result returning its contents. Disclose reads of other copies. Without a verified read, attribute a plain custom-prompt review.
- **Sub-reviewers that ran and completed:** the `agent-*.meta.json` files with `spawnDepth` 1 establish which reviewers started, not which finished. Count one as completed only when its Agent call or background-task result delivered a final reviewer report to the Manager, corroborated by that leaf's final report and no outstanding tool calls in its transcript. An agent ID, a launch acknowledgment, a progress sentence or a cancellation is not completion. If record shapes prevent confirmation, mark completion unverified. Report completed and started counts separately. Any `spawnDepth` above 1 means a reviewer spawned its own agent, against the leaf rule: disclose it. No subagent files in a readable session means no sub-reviewers ran.
- **Models:** the `message.model` values on assistant records in each sub-reviewer transcript. Disclose any reviewer that did not run on the requested model.
- **Intent reviewer:** the sub-reviewer transcripts that contain the brief's first line, trimmed. Exactly one means it ran; zero with a brief means `brief supplied, intent reviewer not run`; more than one means the brief reached a diff-only reviewer, so disclose it.
- **Scope identity:** match the report's base and head, recheck the recorded checkout, and confirm successful reads covering every part of the prepared patch. A partial read leaves scope unverified. For a snapshot, verify its paths and hashes before accepting findings.

A missing transcript or a record shape that does not match leaves the affected count unverified; say so, never report it as zero. One invocation per request: no automatic retry, model fallback, or effort downgrade. Ask before another usage-consuming run.

## 5. Verify every finding

The Manager's verification ran without this session's context; it does not replace yours. Check every finding, all severities, against the local code and callers: **Confirmed** (reproduced and caused by this change: input or command plus expected vs observed; when running is impractical, the exact lines plus the input that reaches them; for skill, spec or doc text, two quoted passages that contradict or a stated rule the text breaks), **Refuted** (evidence disproves it; list it under `Dismissed` with the reason), or **Unproven** (no repro, or not caused by this change: not a finding, no fix, no list, one count line "N unproven dropped"; a security, auth or data-loss concern without a repro is listed as unproven and put to the user, never fixed unasked). Treat BLOCKING findings adversarially.

## 6. Present

Order confirmed findings as BLOCKING, SHOULD-FIX, then NITPICK, each with `path:line`, impact, and a fix if helpful; keep the Manager's blind / intent / both tag when the intent reviewer ran. Then checked-and-fine items, the Manager's list of skipped standard areas with reasons, the open-lens reviewer's chosen lenses, dismissed findings, and a concrete merge recommendation. Attribute: `Claude (<resolved models and effort, or requested with resolution unverified>) ran <impartial-review as Manager (skill read verified) | a plain custom prompt> over <scope at source identity>, scope identity <verified | unverified>, with <C of S sub-reviewers completed | no sub-reviewers ran | completion/count unverified>, intent reviewer <ran with brief | brief supplied, intent reviewer not run | brief reached N reviewers | not run: no brief | unverified>; M of T findings survived verification. Cross-vendor from Codex.` Include the run directory and session UUID.

## Common mistakes

| Mistake | Required response |
|---|---|
| `--permission-mode plan`, `dontAsk`, or `--restricted` combined with `bypassPermissions` | Use `--permission-mode bypassPermissions --safe-mode --setting-sources=` with `--tools "Read,Glob,Grep,Agent"`; `plan` blocks `general-purpose` sub-reviewers, the owner requires `bypassPermissions` rather than `dontAsk`, `--restricted` refuses `bypassPermissions`, and if policy/root rejects `bypassPermissions`, stop and report without falling back |
| API or provider variable present | Stop before inference |
| `--no-session-persistence` or `--bare` | Evidence or subscription auth is lost; do not use them |
| Invoking impartial-review as a skill | Skills are disabled on purpose; the Manager reads the file |
| Counting Agent calls in the Manager transcript as reviewers | Count sub-reviewer transcripts with `spawnDepth` 1 |
| Internal 600-second background wait ceiling | Set `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` for the child; wait for completed reviewer results |
| Exit 0 and a progress-only result | Incomplete review; preserve output and disclose missing coverage |
| Prompt passed as a trailing argument | A list-valued option such as `--add-dir` swallows it; pass the prompt on stdin |
| Failed or stalled run | Report once; ask before retrying |
