---
description: "Pressure-test a recommendation, or a just-made change the user points /why at, with one fresh reviewer: on /why, or before presenting own weighty rec (hard to undo, 2+ real options, real time or money at stake). Never from ordinary why questions or paraphrases."
---

# Why

Take a quick, honest second look at a recommendation: why it matters, the real reasoning, and what it might be missing. The user can already see the pick, so pressure-test it without explaining the conversation again.

The word "why" used normally in conversation is not a trigger. Never fire on it.

This is not `/impartial-review`: one fresh subagent for distance, the rest done yourself, fast.

## Step 1: Lock onto what's being reviewed

If the argument names work already done (`/why this change`, `/why the diff`, `/why the retry wrapper you added`), go to "Change mode" below and skip the rest of this step. Otherwise:

- **Default: the assistant message directly before the user's `/why`.** Don't look further back unless that turn has nothing to review.
- An argument (`/why the caching approach`) can narrow this to one pick in that turn or point to an earlier one. It wins over the default.
- Several distinct recommendations and no argument to tell them apart → ask one short question naming the candidates.
- No actual recommendation in that turn → say so in one line and stop. Don't invent one or reach back for an older pick without asking.

Open the final review with one sentence restating the pick, so the user can confirm you're aimed right.

## Step 2: Ground it before you defend it

If the pick rests on a **checkable fact about this repo** (a file exists, a pattern is already used, a constraint applies), confirm it with a fast grep or read. A wrong premise is the most important thing a review can catch. If the pick touches a project landmine (copy policy, dependency or migration, i18n/theming), read [references/grounding.md](references/grounding.md). Nothing to verify → don't pad.

## Step 3: Get fresh eyes on the blind spots

You tend to approve your own work, so send the pick to a reviewer with no memory of this session.

- **One agent only:** `general-purpose`, fresh context, via the Agent tool. Honor an explicit user model choice; otherwise inherit the configured session model. Check the exposed tool and model options before dispatch. An unavailable requested model is a capability gap, not permission to substitute silently.
- **Feed it only the pick** under review plus at most the single user message that prompted it. Never the whole conversation.
- **Ask it for** unstated assumptions, ignored edge cases, costs or risks not surfaced, and the conditions under which this is the wrong call. Tell it to be specific and skeptical, not to restate the pick, and to say plainly if the pick looks weak. It may do one targeted grep or read to check a claim, but it should not explore the repo.
- If fresh dispatch is unavailable or fails, disclose that the independent check did not complete. Useful personal critique may continue, clearly labeled as self-review; it cannot complete the independent gate. A reviewer that finds no valid criticism is a valid result, not a failure.
- You own the synthesis: drop off-base findings (the reviewer lacks full repo context), fold the rest in, and never relay raw output.

## Self-run mode

Run this yourself before presenting a weighty pick: one that is hard to undo, has two or more real options, or puts real time or money at stake. Skip it for a simple yes or no.

- The pick under review is the recommendation you are about to give. Feed the reviewer that draft plus the user message that prompted it.
- Do Steps 2 and 3 as written, and skip Step 4. Present the refined recommendation in the session's normal style with one added line: `Pressure-tested (/why): <what the reviewer changed or confirmed>`. If the check overturns the pick, lead with the new pick and say why on that line.
- No file edits for the pick until the user answers.

## Change mode

Use this only when the user points `/why` at a change already made. Assume the code works, and ask whether the change should exist in this form. Finding bugs belongs to `/impartial-review` or `/code-review`; if you notice one, name it and move on.

- **Target:** the uncommitted changes (`git status --short`, `git diff`, `git diff --staged`, and the contents of new files), narrowed to what the user named. If there are none, use the latest commit. If neither fits, say so and stop.
- **Goal:** state in one line what the change was meant to do, and judge it against that.
- **Project rules:** check it against `CLAUDE.md` and the matching `.claude/reference/` file, such as `pitfalls.md`. A change that works but breaks a project rule should not ship as it is.
- **Reviewer:** follow Step 3, but give the reviewer only the target (new files included) and the goal line. Leave out credentials and environment files. Ask for the strongest honest case against keeping the change: does it do more than the goal needs, is it needed at all or does it treat a symptom, what else could it affect, how hard is it to undo once it lands, and is there a smaller way?
- **Answer:** use the Step 4 shape with the change as the pick, but put what's wrong with it before the reasons to keep it. Replace the bottom line with a verdict: **keep**, **revise** or **drop**, how sure you are, and the one thing that would change it. Give a good change a plain "keep"; don't invent objections. Make no edits until the user answers.

## Session-brief mode

When a brief opens with a `/why` step (a session chip from `start_session` `own_initiative`), run it first, however small the pick.

- The pick is the brief's recommendation. Ground it (Step 2) against freshly fetched `origin/main`, and feed the reviewer (Step 3) the brief only.
- Rejected → report why and stop. Do not start the brief's work until the user answers.
- Refined → apply the refinement, proceed with the work, and state the change in the first report.
- Confirmed → proceed.
- Skip Step 4. Put one line in the first report: `Pressure-tested (/why): <what the reviewer changed or confirmed>`.

## Step 4: Write the review

Before writing, read [references/review-format.md](references/review-format.md) (sections, style, worked example). Shape: one-line restate → `### Why it matters` → real reasoning → what it could be missing → alternatives only if real → bottom line.

This skill **reviews and explains; it does not implement.** No file edits while running it, even if the review changes the user's mind. Session-brief mode is the one exception: after a confirmed or refined check, the brief's own work proceeds.
