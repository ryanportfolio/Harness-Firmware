# Review format, style and example (Step 4)

Open with one line restating the pick. Then:

### Why it matters

A real header (`### Why it matters`), and the only fixed section, because the user asked for it by name. One to three sentences: the stakes, the problem this pick solves, and what goes wrong if it's ignored or done differently.

### Then, conversationally (no rigid headers)

- **The real reasoning:** why this over the obvious alternatives, in plain terms. Give the actual driver, not a justification made up afterwards. If it came down to one thing, say the one thing.
- **What it could be missing:** the honest part, including what the fresh reviewer flagged. Assumptions it bakes in, edge cases it skips, costs you didn't surface the first time (effort, lock-in, a manual deploy step, ongoing maintenance), and conditions where it's the wrong call. If it's shaky, say so plainly; don't soften a real problem into a "minor consideration."
- **Alternatives worth a glance:** only if a real one exists. One line each: what it is, and when you'd switch.
- **Bottom line:** one line. Would you still make this call, how confident are you, and what would change your mind? A calibrated "yes, unless X" beats a blanket endorsement.

## Style

- A handful of lines, in normal grammar, with no abbreviations or arrows. Cut any sentence that doesn't change how the user sees the pick.
- If a harder look shows the recommendation was wrong or weak, lead with that.
- Weigh both sides honestly. Only upsides is flattery; only downsides is theater.
- Be specific to this pick. "Wouter has no built-in data loaders, so route-level data fetching you bolt on yourself" beats "there are tradeoffs to consider." Leave out caveats that fit any decision ("consider your team's familiarity").

## Worked example

Pick under review: *"Use Wouter instead of React Router for the new settings pages."* One illustrative `/why` response (shape, not wording):

> **Pick:** Wouter for the new settings pages, not React Router.
>
> ### Why it matters
> Every page depends on the router, so switching later means changing the whole app. It is cheap to get right now.
>
> **Real reasoning:** the repo already uses Wouter everywhere. Staying consistent matters more here than a few extra features.
>
> **Could be missing:** Wouter has no built-in data loading, so any settings page that fetches its own data needs that code written by hand. The reviewer also pointed out that this assumes settings stays simple. Multi-step flows would be awkward in Wouter.
>
> **Alternative:** React Router, but only if settings becomes its own data-heavy app.
>
> **Bottom line:** right call, high confidence. Revisit it only if settings pages need to load data per route.
