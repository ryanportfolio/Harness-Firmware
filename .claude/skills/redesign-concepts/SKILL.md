---
name: redesign-concepts
description: "Built UI → screenshots → Codex image_gen → 10 redesign concepts → owner picks → build plan. Use: /redesign-concepts, 'show what we have to Codex, get 10 better versions', 'prototype improvements to current UI'. Brief only → design-prototypes."
---

# Redesign concepts

Critique an existing build from real screenshots and get generated redesigns of it. The images are design targets, not implementation. This skill does not edit the product, commit images, or deploy. Default to 10 concepts; honor a different count the user asks for.

Script paths below are from the repository root; in a plugin or personal install, use the `scripts/` folder in this skill's base directory. Either way, run them from the workspace root, because every path they write is relative to it.

## 0. Preflight and cost

- Find the shared Codex runner: `.claude/scripts/codex-run/codex-run.mjs` in the git root, else `<this skill's folder>/../../scripts/codex-run/codex-run.mjs`. Neither found → stop and tell the user the runner is missing (not a login problem).
- `node "<runner>" --preflight` must show `"chatgptLogin": true`, because the image tool needs a direct ChatGPT login. If it does not, stop and ask the user to run `codex login` in their own terminal; never handle credentials. The runner's `README.md` explains any other failure `reason`.
- Each image costs about 60-70k Codex tokens on the user's subscription, so 10 images is roughly 700k. Say so before starting the batch.
- Pick a fresh scratch dir inside the workspace that git ignores, for example `.tmp/redesign-<n>/`. Codex's `workspace-write` sandbox reads and writes only inside the workspace, so references and outputs both live there.
- Load the project's own UI or art-direction skill or reference first, if it has one, and carry its constraints into the shared identity line.

## 1. Capture

Take real screenshots of the current build at the size its users see: desktop (1440x900) for a desktop product, a phone viewport for a mobile-first one. Use the project's verification setup, following its browser rules. Cover each key screen and state, especially the busiest: first paint, an open menu or drawer, a filtered or search state, an admin or manager view, a detail page. Reuse verification captures only if they are fresh.

Keep the originals wherever the project or user keeps screenshots. Copy only the chosen references into `<scratch>/refs/`.

## 2. Critique, then concepts

Read every capture yourself and list the concrete problems this product actually has, for example repetition, too many controls at once, jargon, weak hierarchy, or important things pushed below the fold. Don't assume clutter: a sparse screen can hide what matters, and an expert tool may need more on screen. From that list, write the design direction every concept shares and who the screens are for.

Each concept targets one screen, names the problem it answers, and carries one idea. Vary them across composition, metaphor, hierarchy and interaction; recolors don't count as concepts. If the product has both user-facing and admin screens, mix them. Mark any concept that needs data or backend the product lacks.

## 3. Prompts

Write `<scratch>/concepts.json` in the format shown in the header of `scripts/make-prompts.mjs`. The values there are only an example: every field comes from this product and the step 2 critique, and none has a default. Take `identity` (palette roles, type and card style) from the screenshots, match `orientation` to the captures, and list the current screen first in each concept's `refs`.

Use `negatives` only for things this product must not get beyond the built-in list: a near-copy of the screenshot, a different visual identity, device frames, placeholder or garbled text, and more than one screen.

```bash
node .claude/skills/redesign-concepts/scripts/make-prompts.mjs <scratch>
```

It writes the prompts and a numbered `index.md`.

## 4. Generate

```bash
bash .claude/skills/redesign-concepts/scripts/run-batch.sh <scratch> 3
```

It runs three images at a time through the shared runner, with a 20 minute cap per image. It accepts only a PNG of 100 KB or more from a run the runner reported ok, and moves any other PNG aside in `out/`. Rerun the same command to resume: it skips accepted images and retries the rest.

When a runner call fails, its failure line names the `reason`, the log in `logs/`, and the run dir under `runs/` that holds `stderr.log`. On `model_rejected`, run `codex debug models`, tell the user about a newer Astra, and edit the runner's `models.json` only with the user's OK. If a run's `stderr.log` shows `401 Unauthorized: Incorrect API key provided` while preflight says ChatGPT, check https://status.openai.com before debugging auth; report an outage and stop.

## 5. Review and present

Read every image. Note real flaws: invented labels, a list that shows internal names, garbled text, a concept that copied the screenshot. Regenerate only a clear failure, by deleting its PNG and rerunning the batch, and say what changed.

Always show the images inline, all in one reply; never hand over only paths or links. When the session has a file tool with `display: "render"` (SendUserFile), send them all in one call with it. Otherwise embed each one as `![NN name](<relative path>)` under a bold numbered heading. The Claude desktop app opens only files inside the session's own folders, so copy outputs that live elsewhere into a git-ignored folder in the session's working directory first, for example `.tmp/<name>-concepts/`. If the images still do not show, say so and give the paths.

Then give a numbered one-line summary per image, flag the ones that need new data, and recommend a set with a concrete reason tied to the problems from step 2.

## 6. Fold picks into the build

When the owner picks, write `<scratch>/synthesis.md`, and copy it to wherever the project keeps plans if the work will outlive the session. It resolves conflicts between the picked concepts:

- vocabulary: one word per thing across all screens, with the old terms each replaces;
- which existing features or controls each idea replaces, moves or hides;
- new data or backend each needs, and where it would come from;
- build order.

Then turn it into build work: plan tasks, or quality-loop checks. If the project runs `wow-loop` or a similar contract, add a versioned amendment with named checks for the new design, and name each old check it retires and why. Retire a check only because the feature it tested is gone or replaced; never relax a check to make the new design pass.
