---
name: redesign-concepts
description: "$redesign-concepts: built UI screenshots → image_gen → 10 redesigns → owner picks → build plan. Brief only → design-prototypes."
---

# Redesign concepts

Critique an existing build from real screenshots and get generated redesigns of it. The images are design targets, not implementation: do not edit the product, commit images, or deploy. Default to 10 concepts; honor a different count. Not for exploring directions from a brief before anything is built.

Script paths are from the repository root; in a personal install, use the `scripts/` folder in this skill's directory. Either way, run them from the workspace root, because every path they write is relative to it.

## 0. Preflight and cost

- Needs an image generation tool exposed in this session (built-in `image_gen`) that accepts reference images, and a way to capture screenshots. Image tool that takes no reference images (Harness-Core `image`) but nested Codex runs are permitted → generate with `run-batch.sh` (step 4), not the tool, and do not hand-build runner calls. Otherwise missing either: say so and stop; never draw concepts in code or call a paid API.
- Each image costs about 60-70k tokens on the user's subscription, so 10 images is roughly 700k. Say so before starting the batch.
- Use a fresh scratch dir inside the workspace that git ignores, for example `.tmp/redesign-<n>/`; the sandbox reads and writes only inside the workspace.
- Load the project's own UI or art-direction skill or reference first, if it has one, and carry its constraints into the identity line.

## 1. Capture

Screenshot the current build at the size its users see (desktop 1440x900, or a phone viewport for a mobile-first product) with the project's verification setup and browser rules (`AGENTS.md`). Cover each key screen and state, especially the busiest: first paint, an open menu or drawer, a filtered or search state, an admin view, a detail page. Reuse captures only if fresh. Keep originals where the project or user keeps screenshots; copy the chosen references into `<scratch>/refs/`.

## 2. Critique, then concepts

Look at every capture and list the concrete problems this product actually has, for example repetition, too many controls, jargon, weak hierarchy, things pushed below the fold. If you cannot view images, use the read-only runner check from step 5 over the captures, asking for a list of concrete problems per screen; if neither is possible, stop before drafting. Don't assume clutter: a sparse screen can hide what matters, and an expert tool may need more on screen. From that list, write the shared design direction and who the screens are for.

Write the concepts: one screen, the problem it answers and one idea each, varied across composition, metaphor, hierarchy and interaction (recolors don't count). Mix user-facing and admin screens if both exist. Mark concepts that need data or backend the product lacks.

## 3. Prompts

Write `<scratch>/concepts.json` in the format shown in the header of `scripts/make-prompts.mjs`. The values there are only an example: every field comes from this product and the step 2 critique, and none has a default. Take `identity` (palette roles, type, card style) from the screenshots, match `orientation` to the captures, and list the current screen first in each concept's `refs`. Use `negatives` only for things this product must not get beyond the built-in list: a near-copy of the screenshot, a different visual identity, device frames, placeholder or garbled text, more than one screen.

Then run `node .agents/skills/redesign-concepts/scripts/make-prompts.mjs <scratch>`. It writes `prompts/NN-name.txt`, `prompts/NN-name.refs` (that concept's reference images) and `index.md`.

## 4. Generate

For each prompt without a valid `out/NN-name.png` (a PNG of 100 KB or more; a smaller file was drawn some other way and does not count), call the image tool with that prompt and its refs as input images, and save to the exact path. Skipping valid outputs lets a rerun resume.

`bash .agents/skills/redesign-concepts/scripts/run-batch.sh <scratch> 3` drives separate Codex runs three at a time instead, through the repo's shared runner `.claude/scripts/codex-run/codex-run.mjs`. Use it only when nested Codex runs are permitted here. Run it as one command with a timeout of at least ceil(images / parallel) × 20 minutes (each image run may take up to its 20-minute cap), or detached and then one bounded wait loop on `out/*.ok`; not repeated quick polls. A rerun skips only images the script itself accepted, marked by `out/NN-name.png.ok`; it moves an unmarked PNG to `out/NN-name.unconfirmed.png` and regenerates it. When a runner call fails, its failure line names the `reason`, the log and the run dir. `model_rejected` means the model pin is stale: tell the user, and edit the runner's `models.json` only with the user's OK.

## 5. Review and present

Look at every image and note real flaws (invented labels, internal names in lists, garbled text, a copy of the screenshot). Cannot view images → one read-only runner call (`--role astra --sandbox read-only`) with the original capture and every output attached via `--image`, asking for a flaw list per image; say in the reply that this check stood in for your own look. Regenerate only clear failures and say what changed.

Always show the images inline, all in one reply, never only as paths or links: use the runtime's image output or attachment mechanism when it has one; otherwise embed each as `![NN name](<path>)` under a bold numbered heading (if the chat renders images only from the workspace, copy outputs from elsewhere into a git-ignored workspace folder first). If the images still do not show, say so and give the paths. Give each a stable number and a one-line summary, flag the ones that need new data, and recommend a set with a concrete reason tied to the step 2 problems.

## 6. Fold picks into the build

On the owner's picks, write `<scratch>/synthesis.md` (copy it to the project's plans if the work outlives the session) resolving conflicts between concepts: one vocabulary across screens and the old terms it replaces, which existing features each idea replaces or hides, new data each needs and its source, and build order. Turn it into plan tasks or quality-loop checks. For a `wow-loop` or similar contract, add a versioned amendment with named checks and name each old check it retires because its feature is gone; never relax a check to make the new design pass.
