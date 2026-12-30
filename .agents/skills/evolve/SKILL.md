---
name: evolve
description: "Several versions → take the best of each → new versions built from those → $happy-loop until fresh critics pass it. Works on anything: code, a page, art, sound, writing, a name, a plan. Use: $evolve [what], 'make versions, take the best, make new versions from the best', 'keep iterating, versions then best of', 'evolve this'. One round of versions, no polishing → $arena. One settled version to polish → $happy-loop."
---

# Evolve for Codex

Versions → best parts → new versions from the best parts → `$happy-loop` until it passes.

The steps never change; what counts as evidence does. Settle these three in the brief first, for this kind of thing:

- **Meet it**: how its audience meets the real thing. Page: rendered, every state. Code: run, with its tests. Writing: read start to finish. Sound: heard. Plan: someone follows it.
- **Use it cold**: what a stranger does with it once, with no help, and what shows they got it right. Page: acts on it. Code: calls it from its docs. Writing: says back the point. Name: spells it after hearing it. Plan: names the first three moves.
- **Check it**: what can be proven wrong, and against which source. Facts, numbers, tests, speed, a stated limit.

The request names what to evolve, plus any limits. Nothing named → the thing this conversation is working on. Run by yourself to the end; stop only for a decision that is truly the user's. The request covers scratch work. Building it into the real product, committing and publishing each need the user's word.

## 1. Set up once

- Check that the session exposes agent tools. If not, say so and stop: versions and judging in one context are not independent. Every version maker, judge and critic starts with `fork_turns: "none"`.
- Work in `.tmp/evolve/<slug>/`. Save any current one as `v0`, unchanged. It competes in every comparison.
- Write `brief.md`: who it is for and why, the user's request word for word, the fixed limits, what it must do in order of worth, the three answers above, and what is easy to get wrong.
- Judges and critics are read-only; a check that must write runs on its own copy.
- Shared material (content, data, interfaces, references) goes in one place every version uses. Check it at its source now: a mistake there passes through every version unseen. Label anything made up.
- A new instruction from the user goes into `brief.md` word for word and outranks every critic.

## 2. First versions

Three fresh subagents at once, one version each, same brief. Give each a different core idea, not a different finish. Each writes only in its own folder (code that needs git: its own worktree outside the repo folder, from the same commit, with the uncommitted files it needs copied in), meets its own real output and fixes it before returning. A worker that returns nothing is retried once; fewer than two versions to compare, `v0` included → stop and say so.

## 3. Take the best

One fresh judge sees `v0` and all versions under neutral names, never who made them or which you prefer. It returns:

- an overall ranking;
- for each thing it must do: which version does it best, and the exact part to keep;
- each version's worst faults, and anything that fails **Check it**;
- what to cut.

Meet every version yourself too, then write `keep.md`: parts to keep, parts to cut, faults not to repeat. Overrule the judge only with evidence.

## 4. New versions from the best

Two or three fresh subagents build again from `brief.md` + `keep.md`, by step 2's rules; they may read the first versions. They use the kept parts that fit the limits, and differ in how those combine. A pile of every good part is a failure: each must hold together as one thing. Extra size needs a reason.

Judge again (step 3, new judge, `v0` and the top-ranked first version included). The top-ranked version that meets every fixed limit wins, even an older one. None does → fix the closest one first. Copy the winner to `final/` and work only there; it takes at most two ideas from the others. Remove extra worktrees after the report.

## 5. Happy loop

Use `$happy-loop` on the winner and follow it. Its "make three different ones" start is already done, so round one opens with the critics. These replace its rules where they differ:

- Start two critics per round, side by side: one at `$happy-loop`'s bar, one at the raised bar ("the best a top team could ship for this user"). Both happy in the same round = pass. Round six is the only other stop.
- The raised-bar critic adds two tests, on its own copy. **Use it cold** comes first: its first prompt holds only the thing and what to do with it, never the brief or the expected answer. After it reports, send the brief for the review and **Check it** in full, from the source.
- Critics tend to ask for more. Fix by cutting, simplifying or replacing before adding. After each round, compare its size with the winner's; bigger needs a reason.
- A fix that could cost the user money, data or a wrong decision gets its own check, one that fails when the fix is wrong.
- No pass by round six → stop. Show the best version and what critics still dislike, and ask whether to go on.

## 6. Report

Follow `$happy-loop`'s report. Add: which parts came from which version, the versions not chosen (with links), and how many versions and critics it took. Offer the next step: putting it to real use.
