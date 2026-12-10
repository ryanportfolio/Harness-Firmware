---
name: "merge"
description: "User-typed $merge or /merge only: self-review, Codex review, Opus loop, CI, squash-merge. Codex or Antigravity (Gemini) lead."
---

# Merge via Codex review + Opus loop

Codex and Antigravity both load this repo copy. Global `~/.codex/skills/merge/` is Codex-only; update it only with its own `references/`.

**Lead** = model this session runs on; say it in the announcement, keep it all session. Codex lead (GPT / Sol / Astra): 3 fresh Codex agents + optional Gemini seat ([references/gemini-reviewer.md](references/gemini-reviewer.md)). Neon lead (Gemini via Antigravity): 3 fresh Neon subagents, no seat.

**Shell.** Run every command here natively in the lead's shell. The Gemini reference's bash lines run from a `.sh` file through Git Bash; never inline `bash -lc '...'`. Never hide stderr. A check that errors or returns empty = failed, report its error; never a skip reason.

## Merge mode

Only the user's own typed `$merge` or `/merge` turns merge mode on. Merge mode stays off for a plain-word message ("merge", "merge it", "ship it"), a message that only mentions or asks about the command ("what would `/merge` do?"), a trigger quoted or relayed by another session or agent, or this skill loaded on its own (Antigravity can auto-load it from this description). Once on and announced, rereads for later PRs continue the loop, even after compaction. Not on and no typed trigger → no announcement, no steps: use the normal `AGENTS.md` review path, or tell the user to type the trigger.

On trigger, announce in plain prose ("Merge mode is on for this session (lead: <Codex|Neon>): every PR gets a self-review, a Codex review, then the Opus review loop, and merges when clean") so mode survives compaction. While ON:

- Immediately: every still-open PR this session opened or pushed to → all steps, one PR at a time. Finished work w/o PR → Step 1 opens one. PRs session never touched → untouched unless user names them.
- After: every PR session opens/updates → same steps → merge, no further prompt. Re-read this file before each.
- Each PR: own loop, own rerun budget.

Mode OFF when user says so ("stop merging", "stop merge mode") or session ends. "Don't merge this one" holds that PR only.

## Authorization

Per PR, mode authorizes:

- commit finished work, push, open/reuse PR;
- 3 self-review agents before Opus round 1, and again under Step 4's large-fix rule, billed to the lead's own account; Codex lead also 1 Gemini seat, billed to user's Antigravity account (backup account on quota hit);
- `$codex-review` before Opus round 1 and on every later head move before an Opus rerun (Step 4 **Reruns**), each with its own one automatic retry, billed to user's Codex subscription or the gateway `codex-review`'s preflight reports;
- 1× `$opus-fullreview` + ≤3 Opus reruns (`$opus-review`), or a lower cap in `AGENTS.md`, billed to user's Claude subscription or Max account pool; mode = user's OK for these runs, which review skills otherwise ask for;
- sending scoped PR diff + needed context to OpenAI, Anthropic and (Codex lead) Google, as the review skills and reference describe;
- in-scope fixes for confirmed findings, committed + pushed to PR branch;
- squash-merge once Step 6's gate passes.

Review skills' "review ≠ fix authority" rule lifted for in-scope fixes only. Still NOT authorized: scope growth, design changes PR didn't make, force-push, admin bypass, direct push to target, paid usage credits, ultrareview, model fallback. Cap hit → that PR blocked; mode stays ON for others. Host or managed-policy rejection stays binding: report it, don't route around it.

## Requirements

- Review skills resolve repo `.agents/skills/` first, then `~/.codex/skills/`. Open each one's `SKILL.md` and follow it in full, its fail-closed preflight included; don't rely on the skill mention loading it. When `~/.codex/skills/opus-review/scripts/preflight.mjs` and `~/.codex/skills/opus-fullreview/scripts/run-fullreview.mjs` exist, use that local Max-pool proxy route (an owner-installed local proxy pooling verified Claude Max accounts) for `$opus-fullreview` after its preflight passes (preparing `$RUN/scope.patch` and an out-of-workspace `--output-dir` per `.agents/skills/opus-fullreview/SKILL.md`) unless the user explicitly requested direct native Claude login; `$opus-review` reruns follow the resolved `opus-review` `SKILL.md` (repo `.agents/skills/` first, then `~/.codex/skills/`). Missing skill or failed preflight → stop before merge, report. Never substitute self-review and call the gate passed.
- Required: `codex-review`; `opus-fullreview`, plus the Claude `impartial-review` skill: `.claude/skills/impartial-review/SKILL.md` in the reviewed repo, else the installed `~/.claude/skills/impartial-review/SKILL.md` (check before Step 1; say which); rerun reviewer `opus-review`, else `$claude-review` with `--model opus --effort high` (say which ran). Fallback extra check: `ANTHROPIC_DEFAULT_OPUS_MODEL` absent from child env (presence only, never print value); present → stop, say so. Fallback's resolved model stays unverified: report it that way.
- Opus reviews run on real Claude through the Claude CLI the review skills name (directly or via the owner's local Max-pool proxy). Never route Claude through Antigravity or any other vendor; Claude unavailable → stop, say so.
- Multi-agent tools for Step 2: inspect current tools; a config flag alone ≠ proof. None exposed, or no fresh-context spawn → say so, skip the 3 reviewers (Gemini gate still runs), go to Step 3. Never replace them with main-thread self-review and call Step 2 done.

## Step 1: Integrate

1. Inspect repo, remote, branch, working changes, existing PR. Target = task's or repo default. Keep unrelated work; never reset it. Detached HEAD / on target → task branch before commit; respect user-chosen branch. Don't touch other checkouts w/o authorization.
2. Run relevant local checks. Stage explicit paths, inspect staged diff, commit, push. Never bypass hooks. Reuse branch's open PR (`gh pr list --head <branch>`); else create one, title + description per `writing` skill's pull request form. PR changes flows, boundaries, data model or state → description adds short Mermaid diagram of changed structure; repo keeps `.claude/reference/architecture.md` → same diagram there, same PR. Multiline bodies via file. Verify PR base, head, remote.
3. Fetch target, check mergeability. Resolve unambiguous conflicts, keep both sides' intent. Semantic conflicts → investigate; ask only if resolution needs user decision not yet made. Reverify affected behavior, push.

**Destination trust**, before session's first push to this repo. Print no credentials:

- Push remote: `git remote get-url --push --all origin | node -e "process.stdout.write(require('fs').readFileSync(0,'utf8').replace(/:\/\/[^/@\r\n]*@/g,'://'))"`. The pipe strips an embedded token; never run it unpiped. More than 1 URL → stop, ask: `git push origin` sends to every URL, check covers only one.
- Active GitHub login only: `gh api user --jq .login`.
- Destination: `gh repo view --json nameWithOwner,visibility,viewerPermission,url`.
- Push remote must normalize to returned `nameWithOwner`; `viewerPermission` must be `WRITE`, `MAINTAIN`, or `ADMIN`.
- Every `git push` approval request includes verified login, repo, visibility, permission, and `gh repo view` URL.
- Every push: `git push origin HEAD:refs/heads/<branch>`, `-u` only on branch's first push (bare push or a refspec w/o destination can follow `remote.pushDefault`, `branch.<name>.pushRemote` or `remote.origin.push` to an unchecked target).
- Later pushes this session reuse the evidence only while push URL list unchanged.
- Remote not GitHub, queried repo does not match push remote, write permission absent, or check can't run → stop, ask user. Never weaken approvals or route around denial.

Record PR number, target, head SHA.

## Review rules (Steps 2-4)

- **No edits, commits or pushes while any reviewer runs:** reviewers read the working tree too.
- **Verify** each finding yourself (rerun reproduction or read code); reviewer's word ≠ proof.
- **Triage:** confirmed (reproduced, caused by this PR, per `codex-review` Step 5) BLOCKING / SHOULD-FIX → fix. Unproven (no repro) → count only, no fix; security/auth/data loss → list as unproven, ask user. Confirmed NITPICK → never fixed in loop: 1 `won't fix` line in PR body, no follow-up task, never triggers a rerun. Refuted → drop, list under "checked and fine". Fix needs user decision (behavior change, tradeoff, scope growth) → ask; user may waive, record waiver.
- **Scope:** re-grade each confirmed finding by the scope rule (Step 2 brief), whatever label reviewer gave. Prefer fix that deletes or narrows code over new guard, option, cache or helper. Before each push: `git diff --shortstat <merge-base> HEAD` vs before the round; grew more than its BLOCKING / SHOULD-FIX fixes need → cut first.
- **Churn check, before each fix commit:** ask yourself, either one = churn: does this fix rewrite lines an earlier round's fix already changed (sooner on a small PR, under ~100 changed lines)? Did 2 rounds in a row find new problems in this area? Churn → stop polishing that area. Fix there only a reproduced BLOCKING / SHOULD-FIX, smallest form (cut back before adding); rest → `won't fix` line. Decide yourself, don't ask user; note it in report.
- **Fix commit:** fix at cause, rerun relevant local checks, one commit per step naming its findings, push (except Step 4's large-fix path). 0 confirmed → no commit. Leave unrelated work alone.

## Step 2: Self-review

The 3 agents share the lead's vendor: fresh context, not vendor independence.

**Packet.** Before any launch, create `<repo>/.tmp/merge/<pr>-<head7>/`, then `git diff --output=<that folder>/diff.patch <base>..<head>` (UTF-8 from any shell). Base = `git merge-base origin/<target> <head>` SHA (not target tip: once target moves, a two-dot diff from tip shows target's new commits as PR reverts). Reviewers read the packet and run no git: subagents may not reach the worktree's git folder. Working tree stays at `<head>` while reviewers run; any uncommitted changes in the checkout → reviewers and the Gemini seat use a clean worktree at `<head>` instead (never reset the user's edits).

**Areas.** Split change into 3 areas from what PR + session actually involve, little overlap; more concerns → group them. Tiny PR → split whole diff by lens: false success; common real inputs + error paths; docs vs code.

**Launch.** Spawn 3 agents concurrently with the exposed multi-agent tools, then wait for all 3. Fresh context each: Codex → `fork_turns: "none"`; Antigravity → `invoke_subagent`, not forked, same workspace, lead's model; Harness-Core → 3 `helper` calls in one turn (fresh context by design). No secrets or private data in briefs. Each brief standalone:

- repo root pasted verbatim from `git rev-parse --show-toplevel`, packet path, base + head SHA; "read `diff.patch`; run no git command";
- assigned files + area to cover; other 2 areas named, running in parallel, so it stays in its own;
- browser work (if any): own headed Chrome per reviewer (repo's `launchPlacedChrome()` or `--window-position=-2400,-2400`), `--mute-audio`; never share one browser;
- bug classes in priority order: false success (reports pass/clean/done when it isn't), then wrong results on common real inputs, then crashes;
- PR's goal in 1-2 sentences + scope rule: finding only on another path, a rare input, a small perf cost, or extra compatibility = NITPICK unless it breaks the goal (security, auth, data loss keep impact severity); code, tests, guards or options the goal doesn't need = NITPICK finding, fix = smaller version;
- what earlier rounds already fixed, so it hunts new bugs;
- rules: reproduce every bug before reporting it; fixtures + scratch only under `.tmp/selfreview/<area>/`; never edit repo files, commit, push, or start nested agents or reviews;
- return: line 1 = `read: diff.patch <lines> lines; files: <paths read>`; then confirmed findings, each w/ severity (BLOCKING / SHOULD-FIX / NITPICK), file:line, reproduction per `codex-review` Step 5 (command + observed vs expected; can't run → exact lines + the input that reaches them; for skill/doc text, quoted contradiction or broken stated rule), suggested fix; then unproven security/auth/data-loss concerns only, as a separate list; then any tool error it hit.

Codex lead: launch the Gemini seat right after (reference). Gate or run trouble → `Gemini: skipped` or `Gemini: failed` as the reference classifies it. Never blocks. Wait for all 3, plus the Gemini command when launched.

**Usable report.** Counts only when the report is complete (not cut off, findings section delivered), line 1 gives the right `diff.patch` line count, lists every assigned file (deleted files count as covered by their diff hunks), and no unresolved tool error on them. Else relaunch that area once (one relaunch per area per Step 2); fails again → area uncovered: say so, never count it clean.

**Triage.** Per Review rules. Delete the packet folder once Step 2 ends, unless a reviewer failed: keep it, name it in the report.

## Step 3: Codex review

Runs on the head Step 2 left, then on every head move before an Opus rerun (Step 4 **Reruns**). Follow `$codex-review` in full, scope = PR branch diff from `git merge-base origin/<target> <head>` to head (target = the PR's base, also when it isn't the default branch). Pass those resolved base and head SHAs into its prompt and `--expect-diff`, overriding its default-branch scope, and count the run only if its verified scope matches them. Skip its present-to-user step: lead triages per Review rules. Fixed head goes to the next Opus round. Codex runs don't count toward the Opus rerun cap. Counts only with verified scope identity (per its evidence step); check before any Opus run. Unverified, fails after its retry, or can't start → stop before merging, report (no Codex = no merge).

## Step 4: Opus review loop

Each round: `git fetch origin <target>`, scope = full PR branch diff from `git merge-base origin/<target> <head>` to current head SHA; state that base in each review's scope. Opus review skills have no automatic retry: failed, empty, or incomplete run → keep verified findings, stop loop, report whether inference started, ask.

**Round 1: `$opus-fullreview`.** 1 run, full PR diff. Counts only when its evidence verifies the impartial-review skill read, scope identity, and ≥1 sub-reviewer completed (final report delivered, not just started). "Completion/count unverified" does not count. Else keep verified findings, stop, ask.

**Reruns: `$opus-review`** (or `$claude-review` with Opus per Requirements). After any round that pushed a commit, and after any other head move (CI fix, base merge, outside commit) → Step 3 on the new head, then 1 Opus rerun, full PR diff at the head Step 3 left, not just fix delta. Counts only when completed with verified scope identity; fallback without that evidence → doesn't count, stop, ask.

**Self-check before each rerun.** Opus round found something → after fixing, before push: check for related cases of the same bug kind (same input class, same pattern, same missing guard), only in files this PR changed and only the same demonstrated failure; each one found goes through Triage like any finding (reproduced, BLOCKING / SHOULD-FIX); one this PR didn't cause still gets fixed when the fix is small, else 1 report line for user; fixes go in same commit. Large fixes (new module or code path, rewrite of a core function, or fix delta bigger than the original change in that area) → commit locally, no push; run full Step 2 (new packet) on that head; its fixes = 2nd commit; push both together. Rerun budget unchanged.

**Loop end.** Pass = latest round, on current head, confirmed 0 BLOCKING / SHOULD-FIX (waived excluded). Round 1 passes → no rerun.

- Cap (Authorization): check budget before any fix/review. After last rerun: no more commits, no more reviews; anything still needing fix (BLOCKING, SHOULD-FIX) or head moved → PR `blocked`: stop, report open items, leave unmerged. User can hand-fix, waive, or authorize more reruns.
- Commits loop didn't make (other session, teammate) → reviewed by next round, counts toward cap.
- Head moves after passing round → verdict void: another rerun if budget allows, else `blocked`.

## Step 5: CI

Inspect **all PR checks**: `gh pr checks <number> --json name,bucket,state,workflow,link`. Pending → bounded wait. Failed → diagnose, fix in scope; CI fix moves head → back through a rerun round, same budget. Verify expected workflows actually ran; don't trust branch protection or `MERGEABLE` alone. Absent/skipped/unavailable required check ≠ pass: explain, hold merge unless repo's established verification contract allows. No-CI repo → local verification contract, report that limit. Never admin-bypass checks.

## Step 6: Merge

1. Re-read PR head. ≠ head where loop + CI both passed → back to Step 4; verdict covers only head it saw.
2. Base drift: `git fetch origin <target>`; `gh pr view <number> --json mergeStateStatus`. `DIRTY` → Step 1.3. Files target changed since branch point (`git diff --name-only <merge-base> origin/<target>`) overlap PR's files (`git diff --name-only <merge-base> <head>`) → review + CI never saw that combination: `git merge origin/<target>` into branch (never rebase: force-push not authorized), local checks, push → back to Step 4 (rerun, same budget) + Step 5. No overlap → continue.
3. Review gate: every Step 3 run completed with verified scope identity (per `codex-review`'s evidence step) and its findings that Review rules say to fix are fixed or waived (confirmed NITPICKs: `won't fix` line in PR body); latest Opus round that counted (per Step 4: completed, verified scope identity, full PR diff from merge-base) ran at `<verified-head>` and passed per Loop end. Self-review, the Gemini seat, a failed or incomplete run, or a narrower scope does not count. None → stop, report; never merge.
4. Squash unless user/repo says otherwise: `gh pr merge <number> --squash --match-head-commit <verified-head>`. No head guard available → say so, use guarded API or hold; never merge unreviewed commits.
5. Confirm PR merged, fetch target, see merge commit. Keep branch unless user asked cleanup. Next change → new task branch from updated target, keep uncommitted work.

Interrupted → inspect real Git + PR state before retry; lost response ≠ failed write. Pause only blocked action, finish independent authorized work, report exact blocker.

## Report

Per PR:

- Lead (Codex or Neon).
- Self-review: usable areas (N of 3; uncovered area + why, or "skipped: no agent tools"); Codex lead's `Gemini:` line (ran / backup account / skipped + error / failed + reason); kept packet path if any.
- Each Codex review: head it saw, observed model; same-vendor note if Codex lead, cross-vendor if Neon lead.
- Each Opus round: source attribution as review skill presents it (Claude reviewed <Codex|Gemini>-written code), which skill ran.
- Every step: confirmed findings (severity + 1 line), fix commit SHA or "0 confirmed", unproven count, waivers + reasons. CI result.
- Last line: `merged <PR URL> at <head SHA>`, or `blocked` + open items.

After merges land (each time no PR in flight is still pending), close w/ **ELI5 recap**: super-short bullets, plain words a 5-year-old gets, no jargon/SHAs/skill names, not caveman. One bullet per merged PR = what it's for; one bullet = what session did overall.
