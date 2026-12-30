---
name: wow-loop
description: "Evidence-gated review + repair loop, one deliverable or set of like items. Use: /wow-loop, wow factor, 'dial it to 11', target score ('get it to 8/10', 'bring everything under 6 up to 6+'), substantial visual work (3D, animation, UI, rendered docs) needing reference fidelity or repeated correction. Skip routine cosmetic edits + talk about the skill itself."
---

# Wow loop

Improve one deliverable, or every item in a set of like items, until independent critics, working from their own captures and measurements, establish that it meets a written quality contract.

Target comes from `$ARGUMENTS` or the conversation, including any score the user names as the bar (section 2, "Target score"). A request only to rate or score something, with no improvement asked for, is outside this loop: answer it directly or ask whether to run the loop. Explicit invocation runs the loop even for a small deliverable. Use `arena` when the solution shape is open, `lab` when the user wants to hand-tune values. Neither is a prerequisite.

When recording review evidence or presenting before/after artifacts, read the [evidence report](references/evidence-report.md), keep this workflow's acceptance gates, and carry its applicable evidence requirements into critic briefs.

## Invariants (hold every round)

- Self-review never establishes acceptance. Reading code never establishes a visual. Every visual verdict comes from a capture the verdict-giver read.
- Critics and judges write captures and reports, never the deliverable.
- Verdicts are binary per check and per finding. Never ask for, compute or report a numeric quality score; they drift upward every round. A score the user names is converted once into the contract (section 2), and only the final report quotes the user's wording.
- Critics and judges never see the user's target score, earlier verdicts before their own assessment, or the builder's explanations or hopes.
- Never weaken a check to obtain a pass. User feedback amends the contract as a versioned, named check.
- Every subagent brief that renders or drives a page carries the browser rule, both parts:
  - Launch: headed Chrome on the real GPU. A headless, minimized, or software-rendered run is never evidence for GPU, WebGL, or animation claims. Static media may render without it. Ordinary checks by parallel subagents share one Chrome through `connectSharedChrome()` (`scripts/lib/shared-browser.mjs`), each in its own `browser.newContext()`; `launchPlacedChrome()` is for heavy 3D, frame timing and special launch flags; `mcp__playwright-iso__*` is one browser shared by the whole session, so only one agent at a time may drive it.
  - Drive: copy verbatim from [browser rule](references/dispatch.md#browser-rule-drive).
- Inspect exposed agents, model options, and concurrency before dispatch. Honor explicit user model choices; otherwise inherit the configured model. Missing independent context or a required evidence tool is an unavailable gate. Batch fresh critics within capacity and serialize shared browser control and performance measurements.
- Before each dispatch, read [role briefs](references/dispatch.md#role-briefs-what-each-dispatch-must-contain). Subagents receive the prompt plus relevant project constraints, never this skill or the conversation, so every rule a role needs travels in its brief.
- Save state before each dispatch, after each report, and before yielding.

## 1. Start or resume

Slug: kebab-case from the target name. If `.tmp/wow-loop/<slug>/state.json` exists, resume; if its `task` differs from the current request, ask the user or pick a new slug.

**First run.** Preserve the requested starting state, including dirty and untracked content. Use an isolated task worktree when needed; do not switch to a default branch that omits the user's intended work. Concurrent workstreams get their own ports and build output dirs (`NEXT_DIST_DIR=.next-dev2`). Take one real capture of the current artifact and read it. Record a missing capability (no renderer, no GPU, no capture tool) as `unavailable` on the checks it blinds and tell the user now.

**Resume.** Reconcile with the latest user instructions. Recompute every module fingerprint (section 3). A mismatch marks that module's checks, its dependents' checks, and the whole-deliverable checks `stale`; unrelated passes stay. Verify evidence paths still exist; a report whose captures are gone is `stale`. Recover partial work before repeating it. Enter at `next_action`, targeting the module with the most acceptance blockers, then highest severity, then dependency order. Do not restart all modules.

Track every process the task starts. Keep review servers alive while critics need them; stop owned processes before yielding and prove the port is free. Never stop processes the task did not start.

## 2. Contract

Recon first: one read-only agent (or the orchestrator, for a small target) gathers exact code excerpts with line refs, live measurements, existing pins, reusable pieces, and the reference material. Nobody downstream works from memory.

One director writes `spec.md` (exact values: dimensions, tokens, timing tables, file layout, module list, risks) and `bar.md`. Two competing directors only when the direction is materially unresolved. Before briefing the director or writing the contract, read [contract](references/contract.md) for mechanism examples and the checks each medium needs, and pick what applies.

`bar.md` is torn down from one named reference the user, the conversation, or the director supplies: a specific model, page, video, or document. Record the reference identity and store its captures or excerpts under `captures/reference/`. Write mechanisms, not adjectives. If no reference exists, derive checks from the user's goal and say so in `bar.md`.

Each check gets a stable ID and records: requirement; gating or advisory; module or whole; reference or rationale; state, view, or interaction to inspect; method; pass condition with tolerance; dependencies. Five to twelve checks per module is the working range. Separate reference fidelity, comparative appeal, functional correctness, and performance; a pass in one says nothing about another.

Method is `scripted` (dimensions, page count, text present, colors, console errors, frame time, triangle count, foot slide, clipping depth, win rate over fixed seeds: anything a script can measure) or `judged` (composition, fidelity, motion, taste). Prefer scripted wherever a criterion allows. Scripted checks go into `check.sh` (or the project's test runner) and run after relevant edits without a critic. Acceptance review requires every applicable gating scripted check passing; baseline and [progress-only reviews](references/waves.md#select-without-weakening-acceptance) can diagnose failing builds but never establish acceptance. Record advisory failures.

Freeze the contract before implementation. Amendments append a version and named checks.

**Target score.** When the user names a score ("get it to 8/10"), settle three things once, before the contract freezes: which items it covers; that it applies to every item, never the average; and the benchmark it is judged against, which becomes the `bar.md` reference. Read the number on the user's own scale.

- At 90% of the top or higher (9 or 10 of 10, 90 of 100, 5 of 5), or "dial it to 11", it means standard acceptance (section 8).
- Lower means the user accepts visible flaws: propose which named checks become advisory for this run and why, let the user confirm, and record the result as a contract amendment with a neutral ID (`relax-1`) that does not reveal the target. Nothing is inferred from the number alone. If the user cannot be asked, keep standard acceptance and say so.

The user's wording lives only in `state.json`. A bar the user states as standing policy for a kind of work is offered for `/recall save` at acceptance.

**Modules.** Prefer one module; split only for clear independent build/review benefits. Each module lists its artifact paths (disjoint from other modules), dependencies, and local checks. Always define whole-deliverable checks: composition, integration, transitions, full playback, complete user journey.

**Items.** When the deliverable is a set of like things (49 icons, every skill card, each page of a deck), write one shared rubric of three to six checks, instantiated per item as `<check>@<item>`, plus item-specific checks only where an item differs. Each item gets its own captures and verdicts, never one verdict for the set. Items that share files (one sprite sheet, one card component) belong to the same module. Critics may review items in batches within capacity. Rank repair work by the check failing on the most items (a shared cause), then the most failed gating checks per item, then highest severity.

**Baseline.** When the user named a target score, asked for before/after, or the work is a set of items, run one review-only pass (section 5) on the untouched deliverable after the contract freezes and before any writer starts. Run `check.sh`, record any failures, and dispatch the critics even when gating scripted checks fail. The pass records each item's starting check results and findings. In items mode, compare the failing items against the budget (section 3) before the first writer: if the budget cannot plausibly reach them, say so and ask for more budget, a subset, or a priority order. If no valid baseline can be captured, label results current-only per the evidence report.

## 3. State and budget

`.tmp/wow-loop/<slug>/` holds `state.json`, `spec.md`, `bar.md`, `check.sh`, `captures/<round>/<module>/`, `reports/<round>/<role>.json`. It is gitignored and worktree-local: record the worktree's absolute path, resume in the same worktree, and keep it until the loop passes. The orchestrator alone writes `state.json`; agents write to assigned paths. Write to a temp file and rename, so an interrupted save keeps the last checkpoint.

Read [state](references/state.md) before writing `state.json` or recomputing a fingerprint. The JSON holds paths and statuses only; detailed evidence stays in `reports/` and `captures/`. Findings history is kept, never overwritten.

The default budget is 12 implementation attempts across the entire run, which is four full waves (section 4). One round, or attempt, is one writer on one module, regardless of item count. Reserve the whole wave before launch, including first builds and repairs after final review. Failed or interrupted reservations still count, and resume never resets counts. Baseline, peer comparison and review-only passes cost no attempts. Track critic retries separately; change the evidence method after two consecutive identical review failures.

Explicit user round, time, cost and review limits remain binding and override defaults. Finish pending review and required read-only checks within those limits even when no full wave fits.

## 4. Build

Read [wave protocol](references/waves.md) before implementation and on resume. By default every build or repair is one wave: three isolated writers start at the same time from the same incumbent on the same module. Their outputs are frozen, each writer compares all three, and independent critics review the eligible candidates. The incumbent stays unless evidence proves an improvement, and lessons from all three go to every writer in the next wave. Writers never share writable paths, build directories or ports. Never silently fall back to solo work.

Each implementer runs `check.sh`, captures named beats or views plus one natural run, reads those captures, and reports changed files, states tested, evidence paths, limits and remaining work. Reports are claims. Edits invalidate reviews of changed fingerprints.

## 5. Critique

Two fresh critics per eligible candidate, distinct lenses, each briefed to disprove the work. After a critic's initial assessment, send it the open findings for explicit resolution checks. A finding not mentioned is not fixed.

Severity anchors, carried verbatim into every critic brief:

- blocker: broken, wrong, or reads as something else; fails the goal in normal use.
- major: a flaw a typical user notices in normal use without looking for it.
- minor: a trained eye finds it, or it shows only at an edge state, zoom, or timing.

The two lenses:

- Experience critic: takes its own captures at every named state, view, and zoom the checks require, plus a natural run, plus at least two the contract did not list (another viewport, a later page, an off-axis angle, a mid-transition frame). It varies viewpoint, zoom, viewport, pointer, scroll and timing, since defects hide where nobody planned to look. It passes or fails each judged check from what it sees, comparing against the stored reference captures in the same session.
- Engineering critic: reruns `check.sh`, tests, typecheck, build, console and resource checks, and performance measurement under recorded conditions. It reads the full diff for regressions, including in other items that share the changed files, scope violations, nondeterminism, accessibility damage and leaked processes. Adapt the lens to the medium (export integrity and link checks for a document).

Reports use the JSON [critic report](references/dispatch.md#critic-report) schema, which goes in every critic brief. Return a report to the critic when a gating finding has no evidence path or a handed-over finding has no resolution. Measure when a finding could be argued (pixel stats, bounding boxes, timings). Read every capture cited.

## 6. Repair loop

Reconcile findings against evidence and contract; disputed findings get a recorded reason, not silent deletion. When the orchestrator disputes a judged gating verdict or its severity, or the implementer contests one with evidence, one second fresh experience critic judges that check from its own captures without seeing the first verdict. The stricter verdict stands unless a measurement refutes it, and the check is not re-judged again on the same fingerprint. Only the user waives a gating finding.

Send ranked confirmed gating findings to the next wave. Each implementer reproduces assigned defects before fixing and proves each fix with a fresh capture under the same conditions. Rerun failed checks and every check the fix could affect, including the checks of every item in a module whose shared files changed; keep unrelated passes.

After each wave, send one update covering all attempts: approaches, comparison gaps, selection or retention reason, budget left, before/current captures for touched items or modules, change in gating checks passed and open findings by severity.

If the same check fails two waves running, record the cause and change approach, decomposition or evidence method. Before a wave would reach or cross four attempts on one module, reassess strategy within the remaining budget. Never lower the bar or repeat identical attempts without new evidence. Record unmet checks and `next_action` on stopping. A missing capability or external prerequisite yields `blocked`.

## 7. Whole deliverable and blind judging

After every module passes locally, a fresh experience critic takes the complete deliverable and the whole-deliverable checks: full playback for animation, the complete journey for an interface, every rendered page for a document, every item side by side for a set (consistent style, scale, and treatment), composition and integration for a scene. The engineering critic reruns integration and regression checks on the same fingerprint.

When reference fidelity is a goal and comparable evidence exists, read [blind judging](references/dispatch.md#blind-judging) and run it. Preference votes locate unmet requirements; they do not gate on their own, and judges are not rerun to obtain a better vote.

## 8. Accept and report

The orchestrator reads the key captures itself, runs remaining project-required checks and any check invalidated since its last pass, and confirms process cleanup. `passed` requires: every gating check `passed` on the current fingerprint and contract version; both critic lenses and the whole-deliverable pass complete; no open gating finding; evidence paths present. Never mark a module passed while its dependents' checks or the whole-deliverable checks are stale. Any gating check `failed`, `unavailable`, or `stale` blocks acceptance. Advisory findings may remain and are named. In items mode every item must meet this; an item still short is reported with its failing checks, the cause, and what it would take.

**Lock it in.** After `passed`, offer the user two things and do neither without a yes. First, promote the gating scripted checks from `check.sh` into the project's test runner, so the bar survives once `.tmp/` is gone; name the tests and the file they would land in. Second, commit a scorecard (reference, rubric, per-item before and after, evidence summary, date) to a path the user picks, and, if the user stated the bar as standing policy, record it with `/recall save`.

Report, leading with one result line ("41 of 49 items meet the bar; 38 failed it at baseline"). Then:

- per item or module, gating checks passed out of total and open findings by severity, at baseline and now, with the main fault fixed or the reason it is still short;
- the target as the user worded it and the amendment it became, if any;
- which checks were scripted and which judged, and that judged checks are judgments;
- what changed, and remaining findings with causes;
- before/after evidence per the evidence report, the state path, and the exact next action if unfinished.
