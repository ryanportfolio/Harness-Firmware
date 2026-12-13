---
name: conductor
description: "Unattended builds across compactions with parallel workers and 15-minute recovery checks in T3. Use for 'keep building while I sleep' or /conductor."
---

# Lead an unattended build

Start only when the user asks for unattended execution of a concrete goal. Discussing, creating or inspecting this skill never activates it. Status is read-only. Resume a paused run only on a new user request. An explicit build stop applies to the whole team.

Example request

> /conductor start. Finish the export milestone while I sleep. Decide engineering tradeoffs and log them. Use Opus, Neon and fresh Astra agents as needed. Repeat reviews on my existing subscriptions for this build. Stop before publishing.

## Establish one lead

- Identify goal, acceptance evidence, scope, deadline or budget if given, and actions reserved to user. Infer from current conversation. Never import permission from another build, example, worker or scheduled prompt.
- Check actual tools, model availability, running work and existing lead. For ordinary verified rounds without unattended coordination, use /long-horizon if available.
- Resolve one private shared directory outside checkouts. Use configured project artifact directory plus `conductor/`. Otherwise use `~/.harness/conductor/<environmentId>/<projectId>/` in T3, or `~/.harness/conductor/<sha256 of absolute Git common directory>/` for local Git. Without stable identity or shared access, stay in foreground.
- Before creating anything, check existing run directories and the lead thread for this milestone. Resume from the recorded absolute path across branches. For new work, exclusively create a child directory named for the milestone (lowercase ASCII words and digits separated by hyphens). On collision, reconcile. Never take over a live lead or infer abandonment from age alone. Include absolute path in thread, timer and every brief.
- If shared storage or same-thread scheduling is missing, disclose the gap and continue available foreground work. Never promise unattended recovery, install background services or substitute a different cadence silently.

## Write before dispatch

Lead maintains five files. Keep credentials, private inputs and raw transcripts out. Use normal prose for human handovers.

| File | Contents |
| --- | --- |
| OWNER.md | Dated, relevant user words and source pointers, scope, repeat permissions, exclusions, amendments and expiry. Preserve original grant. |
| BUILD.md | Goal and rationale, acceptance checks, project rules, decision authority, capacity, wake and shutdown steps. Include enough to resume without this skill loaded. |
| STATE.md | Run key, lead identity, active/paused/stopped/done, saved timer ID and verification, current revisions, verified evidence, queue with dependencies, blockers, next actions and wake paths. |
| TEAM.md | Worker IDs/links, roles, paths, write ownership, resource reservations, assigned checks, watches and integration owner. |
| DECISIONS.md | Append each question otherwise sent to user, alternatives, evidence, independent objections, choice, reason, downside, rollback and follow-up. Label delegated decisions and cite authority. |

Each worker owns only its `work/<key>.md` journal among shared records. Capture revision, edits, checks, evidence paths, pending action and resources. Give existing and new workers current guide path, stop rules and their brief. Verify access or relay sanitized instructions and collect reports directly. Propagate amendments promptly.

## Start recovery

After writing the records, follow [T3 recovery](references/t3.md) to set up one check in the lead thread every 15 minutes unless the user specifies otherwise. Never arm a timer without authorization for recurring work. Verify it before claiming recovery is active. On a scheduled turn, use the stored ID only and skip setup. For an interactive resume, reconcile live work and changed permissions before reactivating.

## Keep work moving

1. Start ready work immediately. Timer covers interruptions. Never wait for a tick between tasks. Break goal into independent changes with owners, dependencies, allowed files, evidence and handoff. Give fresh agents self-contained briefs through Agent without inherited conversation. Use T3 delegation where required for another provider. Follow runtime rules for separate checkouts, top-level threads and waits.
2. Parallelize independent work. Isolate writers by files or worktrees. Workers decide when to run their own checks. Coordinate real shared limits, count active and reserved capacity once, include helper processes, release promptly. Serialize only actual conflicts. Never stop another team's jobs.
3. Decide routine in-scope questions and log those the user would have received. For consequential choices already delegated by the user, use only the independent critique step of /why. Give one fresh read-only reviewer the proposal and minimal context. Check objections against evidence. Log the decision and its original grant, then proceed within that grant, including supported refinements. This is a delegated decision, outside the self-run mode for recommendations awaiting a user answer. A reviewer cannot grant permission or sign for the user. If the grant is unclear, the required critique is unavailable or a gate still requires the user, park that choice and advance independent work.
4. Honor explicit build-wide reuse and rerun permission without repeated prompts or invented call caps. Verify requested models and routing. Use actual Claude for Opus. If a named provider is unavailable, report it and advance unrelated work. Respect provider limits and remaining quota. Stagger transient retries and work elsewhere meanwhile. Never silently switch models, bypass hard limits or add spend. Preserve required review, testing and merge rules. The skill itself grants no publication, merge mode, destructive action, account change or waiver.
5. Inspect actual changes and check evidence against current revision and scope. Recheck affected claims after changes. Never weaken a failing check. Assign one integrator per authorized change. Update state before dispatch, after each decision or result and before yielding. Keep current queue short, archive old evidence beside it.

## Recover or finish

On wake or compaction, reread latest user direction, five files and changed journals. Check run identity and stop state first. Reconcile live workers, dirty files, branches, checks, watches and artifacts before acting. A timer firing says nothing about idleness. Verify a real wake path for waiting work. After uncertain dispatch, reconcile task IDs before retrying. Follow delegated task instructions and PR watches without polling. Recover partial work only after confirming previous writer finished or stopped. Never restart a completed session just to check it.

Park blocked dependencies, including personal hardware steps or login. Keep advancing independent work. If only external work remains in flight, keep its verified wake path. Avoid repeated retries without changed evidence and skip unchanged status messages.

On owner stop, deadline or budget exhaustion, verified completion or only owner action left, **record stop first**. Pause and verify this run's timer per [T3 recovery](references/t3.md). Halt dispatch, notify workers, safely stop owned work as appropriate and account for anything still running. A late wake must honor stop even if timer cleanup failed. Hand back verified results and gaps, decisions, evidence and guide paths, timer status and smallest remaining user action.
