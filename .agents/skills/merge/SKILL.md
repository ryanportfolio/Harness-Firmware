---
name: "merge"
description: "User-typed $merge or /merge only: self-review, Codex review, Opus loop, CI, squash-merge. Codex or Antigravity (Gemini) lead."
---

# Merge via Codex review + Opus loop

Editing this skill → read [references/maintenance.md](references/maintenance.md).

**Lead** = model this session runs on; say it in the announcement, keep it all session. Codex lead (GPT / Sol / Astra): 3 fresh Codex agents. Neon lead (Gemini via Antigravity): 3 fresh Neon subagents. Both: Neon review per [references/gemini-reviewer.md](references/gemini-reviewer.md).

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
- 3 self-review agents before Opus round 1, and again under Step 4's large-fix rule, billed to the lead's own account; 1 `neon-review` run plus one retry when required, else 1 optional Gemini seat (Codex lead), billed to user's Antigravity account (backup account on quota hit);
- `$codex-review` before Opus round 1 and on every later head move before an Opus rerun, each with its own one automatic retry, billed to user's Codex subscription or the gateway `codex-review`'s preflight reports;
- 1× `$opus-fullreview` + ≤3 Opus reruns (`$opus-review`), or a lower cap in `AGENTS.md`, billed to user's Claude subscription or Max account pool; mode = user's OK for these runs, which review skills otherwise ask for;
- sending scoped PR diff + needed context to OpenAI, Anthropic and Google, as the review skills and reference describe;
- in-scope fixes for confirmed findings, committed + pushed to PR branch;
- squash-merge once Step 6's gate passes.

Review skills' "review ≠ fix authority" rule lifted for in-scope fixes only. Still NOT authorized: scope growth, design changes PR didn't make, force-push, admin bypass, direct push to target, paid usage credits, ultrareview, model fallback. Cap hit → that PR blocked; mode stays ON for others. Host or managed-policy rejection stays binding: report it, don't route around it.

## Requirements

Before Step 1 → read [references/opus-route.md](references/opus-route.md) (skill resolution, proxy route, fallback check).

- Missing skill or failed preflight → stop before merge, report. Never substitute self-review and call the gate passed.
- Opus reviews run on real Claude through the Claude CLI the review skills name (directly or via the owner's local Max-pool proxy). Never route Claude through Antigravity or any other vendor; Claude unavailable → stop, say so.
- Multi-agent tools for Step 2: inspect current tools; a config flag alone ≠ proof. None exposed, or no fresh-context spawn → say so, skip the 3 reviewers only: the Neon review in `gemini-reviewer.md` still runs and can still block; then Step 3. Never replace them with main-thread self-review and call Step 2 done.

## Step 1: Integrate

1. Inspect repo, remote, branch, working changes, existing PR. Target = task's or repo default. Keep unrelated work; never reset it. Detached HEAD / on target → task branch before commit; respect user-chosen branch. Don't touch other checkouts w/o authorization.
2. Run relevant local checks. Stage explicit paths, inspect staged diff, commit, push. Never bypass hooks. Reuse branch's open PR (`gh pr list --head <branch>`); creating one, or a reused PR whose change now touches flows, boundaries, data model or state → read [references/pr-body.md](references/pr-body.md). Verify PR base, head, remote.
3. Fetch target, check mergeability. Conflicts → [references/head-moves.md](references/head-moves.md).

Session's first push to this repo → read [references/destination-trust.md](references/destination-trust.md), run every check first; any fails or can't run → stop, ask user. Later pushes this session reuse that evidence only while the push URL list is unchanged; changed, or evidence lost to a summary → rerun the checks.

Every push: `git push origin HEAD:refs/heads/<branch>`, `-u` only on branch's first push. Print no credentials. Every `git push` approval request includes verified login, repo, visibility, permission, and `gh repo view` URL. Never weaken approvals or route around denial.

Record PR number, target, head SHA.

## Review rules (Steps 2-4)

No edits, commits or pushes while any reviewer runs. Verify each finding yourself; reviewer's word ≠ proof. Before triaging or fixing in any round → read [references/findings.md](references/findings.md). Fix confirmed BLOCKING / SHOULD-FIX, never NITPICK; unproven security/auth/data loss → ask user.

## Step 2: Self-review

- Read [references/self-review-brief.md](references/self-review-brief.md): packet, 3 areas, fresh-context launch, brief, usable-report rule. Neon review right after, per [references/gemini-reviewer.md](references/gemini-reviewer.md); its **Required** rule decides whether a missing one blocks the merge.
- Wait for all. Unusable report → relaunch that area once; fails again → area uncovered, never clean.
- Triage per Review rules. Delete packet when Step 2 ends unless a reviewer failed.

## Step 3: Codex review

`$codex-review` on the head Step 2 left, then on every head move before an Opus rerun. Before each run → read [references/review-runs.md](references/review-runs.md). Counts only with verified scope identity. Unverified, fails after its retry, or can't start → stop before merging, report (no Codex = no merge). Codex runs don't count toward the Opus rerun cap.

## Step 4: Opus review loop

Each round: `git fetch origin <target>`, scope = full PR diff from `git merge-base origin/<target> <head>` to current head. Opus review skills have no automatic retry: failed, empty, or incomplete run → keep verified findings, stop loop, report whether inference started, ask. Counting rules → [references/review-runs.md](references/review-runs.md).

1. Round 1: `$opus-fullreview`, 1 run.
2. Reruns: after any pushed commit or other head move → Step 3 on new head, then 1 `$opus-review` (or `$claude-review` with Opus), full PR diff.
3. Fixes → Review rules + self-check in [references/findings.md](references/findings.md); large fixes → full Step 2 again before push.

**Loop end.** Pass = latest round, on current head, confirmed 0 BLOCKING / SHOULD-FIX (waived excluded). Round 1 passes → no rerun.

- Cap (Authorization): check budget before any fix/review. After last rerun: no more commits, no more reviews; anything still needing fix (BLOCKING, SHOULD-FIX) or head moved → PR `blocked`: stop, report open items, leave unmerged. User can hand-fix, waive, or authorize more reruns.
- Head moved by anything else → [references/head-moves.md](references/head-moves.md).

## Step 5: CI

`gh pr checks <number> --json name,bucket,state,workflow,link`. No-CI repo → local verification contract, report that limit. Anything not passed, or expected workflow missing → [references/ci.md](references/ci.md). CI fix → rerun round, same budget.

## Step 6: Merge

1. Re-read PR head. ≠ head where loop + CI both passed → back to Step 4; verdict covers only head it saw.
2. Base drift, every time: `git fetch origin <target>`; `gh pr view <number> --json mergeStateStatus`. `DIRTY` → Step 1.3. Files target changed since branch point (`git diff --name-only <merge-base> origin/<target>`) overlap PR's files (`git diff --name-only <merge-base> <head>`) → review + CI never saw that combination: `git merge origin/<target>` into branch (never rebase: force-push not authorized), local checks, push → back to Step 4 (rerun, same budget) + Step 5. No overlap → continue.
3. Review gate: every Step 3 run completed with verified scope identity (per `codex-review`'s evidence step) and its findings that Review rules say to fix are fixed or waived (confirmed NITPICKs: `won't fix` line in PR body); latest Opus round that counted (per Step 4: completed, verified scope identity, full PR diff from merge-base) ran at `<verified-head>` and passed per Loop end. Self-review, the Gemini seat, a failed or incomplete run, or a narrower scope does not count. None → stop, report; never merge. Neon review required (`gemini-reviewer.md`) → also needs 1 counted `neon-review` run on this PR, its confirmed BLOCKING / SHOULD-FIX fixed or waived. Missing, and the user has not waived the run → PR `blocked`, never merge.
4. Squash unless user/repo says otherwise: `gh pr merge <number> --squash --match-head-commit <verified-head>`. No head guard available → say so, use guarded API or hold; never merge unreviewed commits.
5. Confirm PR merged, fetch target, see merge commit. Keep branch unless user asked cleanup. Next change → new task branch from updated target, keep uncommitted work.

Interrupted → inspect real Git + PR state before retry; lost response ≠ failed write. Pause only blocked action, finish independent authorized work, report exact blocker.

## Report

Last line per PR: `merged <PR URL> at <head SHA>` or `blocked` + open items. Before writing → [references/report.md](references/report.md).
