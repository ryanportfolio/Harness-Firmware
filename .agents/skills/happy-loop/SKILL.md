---
name: happy-loop
description: "Improve anything (art, code, writing, design, a plan) round after round until a fresh-context critic is happy with it. Use: $happy-loop, 'keep iterating till a fresh critic is happy', 'boil the ocean on this'. Ranking UI against rival apps or climbing a scripted score → $climb-loop."
---

# Happy loop for Codex

Boil the ocean. Make the thing, show it to someone who has never seen it, fix what they dislike, repeat until a stranger would ship it. Aim for the best of its kind, not for passing.

The request names what to improve, plus any bar or limits. Run by yourself between rounds; stop only for a decision that is truly the user's.

## Before round 1

- Check that the session exposes agent tools. If not, say so and stop: a self-review never counts as the critic. Every critic, including one comparing directions, starts with `fork_turns: "none"` and is read-only.
- Save the starting state, so every round has a before.
- Set the bar: the best real examples you can find of the same kind of thing. The critic compares against them.
- If the direction is open, make three clearly different ones, have a critic compare them, build the strongest, keep the others to show the user.

## Each round

1. **Improve.** Go for the biggest gain, not the easiest edit.
2. **Capture the real thing** the way its audience meets it: running, rendered, read start to finish, in every state. If a critic says "can't tell", capture that next round.
3. **Look yourself first.** Fix what you can already see is wrong, then capture again: the critic always sees the current version, including fixes made since the last critic.
4. **Ask a new critic.** A fresh subagent every round. Give it the captures, the purpose, the fixed limits and the bar. Never tell it your opinion, what changed, the round number or what earlier critics said. Read-only.
5. **Check each complaint, then fix it.** Confirm it is real and not a capture fault. Fix every significant one, and the minor ones that are cheap.

Ask the critic for:

- First line: `HAPPY: yes` (would ship it as finished, no significant complaint) or `HAPPY: no`.
- A score per area, and how it ranks against the bar.
- The weakest things, most important first, each marked SIGNIFICANT or MINOR, with where it shows and a concrete fix.
- No invented complaints, and no going easy.

## Keep climbing

- First "happy" → raise the bar: harder comparison, closer evidence, states nobody has checked. Then ask another new critic.
- Keep the best version. A round that makes it worse gets undone.
- Never soften the brief, reuse a friendly critic or drop a comparison to get a yes.

## Stop when

- Two new critics in a row are happy, the second at the raised bar, or
- two rounds in a row bring no real gain. Say plainly what the critic still dislikes.

Afterwards run the project's normal tests and reviews. A happy critic does not replace them.

## Report

Result first: before and after, what each round changed, what is unchecked (including any edit made after the last critic), and the directions not taken.
