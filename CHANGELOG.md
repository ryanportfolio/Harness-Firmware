# changelog

All notable changes to this project are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project aims at [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Version boundaries before 1.2.0 are reconstructed from git history rather than
release tags, so the grouping is approximate. Anything older than 1.0.0 is
condensed.

## [Unreleased]

### Added

- `opus-crew` for Claude Code. Once you start it with `/opus-crew`, the main
  session splits each task and runs the independent pieces at the same time on
  Opus subagents. The main session puts the results together and makes the
  final decisions. It stays on until you say "stop opus crew".
- `connectSharedChrome()` (`scripts/lib/shared-browser.mjs`): on Windows, every
  session on the machine uses one offscreen, muted test Chrome, each job in its
  own window with its own cookies. Chrome closes 60 seconds after the last job
  leaves. `ui-quality`, `user-walk` and the `product-walkthrough` checks use it.
  Speed measurements and heavy 3D still launch their own browser.
- `evolve` for Claude and Codex. It makes several versions of one thing, takes
  the best parts of each, builds new versions from those parts, then runs
  `happy-loop` until two new critics pass it in the same round. It works on
  any kind of work, and stops to ask after six rounds without a pass.
- `happy-loop` for Claude and Codex. It improves one piece of work (art, code,
  writing, design or a plan) round after round. A new critic who has not seen
  the earlier rounds judges each one. It stops when two critics in a row are
  happy, or when two rounds bring no real gain.
- Use `$conductor` in Codex or `/conductor` in Claude Code to lead an
  unattended build. The lead records delegated decisions, coordinates
  parallel work and checks for stalled tasks every 15 minutes by default.
  Scheduled recovery requires T3 and a running host. Starting a build
  grants no permission to publish or merge. The lead reconsiders priorities
  at each wake and keeps two current records, OWNER.md and STATE.md.
  New runs use Python 3.10+ to verify and rotate these records. Existing
  five-file runs keep their original recovery instructions.
- An optional Gemini 4 Neon reviewer in the self-review step of `/merge` and
  `$merge`. When Antigravity (`agy`) and the `agy-run` runner are installed and
  signed in, the skill sends the PR diff to Gemini alongside the other
  reviewers. Gemini works read-only: shell, web fetch and file writes are
  denied. The PR diff and any repo files it opens go to Google, and the
  runner switches to a backup account if the main one runs out of quota.
  Without `agy`, the step is skipped with one report line. A failed Gemini run
  never blocks a merge.
- `.claude/scripts/codex-run/`, one launcher for every skill that runs the
  Codex CLI. Skills no longer type their own `codex exec` lines. The runner
  passes the prompt on stdin, so `$` and backticks reach Codex unchanged. It
  sets the sandbox explicitly on every run and turns off the user's Codex
  hooks, plugins and MCP servers for that run. It stops a run that passes its
  time limit (30 minutes unless the skill sets another) and prints progress
  every 30 seconds. It then reads the session's own rollout file to confirm
  the model, effort and sandbox Codex actually used; before, skills read them
  from log header lines. Model ids live only in `models.json` as roles (`sol`,
  `sol-prev`, `astra`), so a new model means editing one file. Each run writes
  `result.json` with `ok`, a failure `reason` (`timeout`, `model_rejected`,
  `model_mismatch`, `sandbox_mismatch` and others), token usage and review
  evidence. `codex-review`, `astra-review`, `codex-fullreview`,
  `astra-fullreview`, `impartial-review`, `long-horizon`, `long-horizon-lite`,
  `long-horizon-workflows`, `arena`, `climb-loop`, `security-loop`,
  `codex-image-gen` and `redesign-concepts` launch Codex only through it, in
  both their Claude and Codex versions. The pattern follows how T3 Code runs
  one-shot Codex jobs. Checked on codex-cli 0.171.0.
- `long-horizon-lite`, a lighter `long-horizon` for Claude Code whose audits
  come from Codex. It keeps the state file, a fresh executor per step, a
  done-check fixed before the executor starts, and parallel rounds for steps
  that do not touch the same files or resources. Git carries the bookkeeping:
  each round works on its own branch and enters the task branch as one merge
  commit, in place of hash manifests and copying files by manifest. The audit
  reads that merge commit against its first parent, which is the step's whole
  change and no other step's. Every round gets a worktree, so the main
  checkout stays on the task branch. A round passes on its write-scope check
  and its done-check exit code, and the done-check must first fail on the code
  before the work, because a check that already passes proves nothing. Audits
  come in groups so a long task does not pay for one per round: one Sol run at
  high effort judges three merged rounds at a time, each with its own verdicts
  (status, check quality, integrity, contract), while the next rounds keep
  going. The auditor judges a step against what the step and its acceptance
  checks say and lists anything past that as notes that fail nothing, so the
  loop can end. At the end of each major section a Sol run covers any one or
  two rounds left over, and once every round has passed, one Astra run at high
  effort checks that the steps work together. On the last section it covers
  the whole task.
  Audit findings the code can close become fix steps, which are audited in a
  later group. A finding only a contract change can close goes to the user as
  a proposed amendment. The contract changes only on the user's explicit OK:
  it then carries a version that every audit prompt names, and rounds whose
  acceptance cases changed lose their verdict and are audited again. Work
  that passed its checks but has not passed both audits is reported as
  provisional. The Manager reads exit codes, verdict lines and short executor
  reports; logs, diffs and report bodies pass between workers by file path,
  which keeps the main session's context small. Typing `/long-horizon-lite` is the OK for those
  Codex runs, and the skill reports how many it spent. Three more paths sit
  in a second reference file with the contract amendment. A step that
  installs or updates a dependency needs the user's OK for that exact command
  and runs alone, in a round with its own dependency folder, because `npm ci`
  over a linked folder emptied the main workspace's copy; after the merge the
  main workspace is brought to the merged lockfile before the check runs
  there. A round whose code is right and whose done-check is wrong gets a new
  check, which must pass at the round's merge commit and fail at its first
  parent, and is then audited again. A section can ship as its own pull
  request: the next section runs on a new branch cut from the updated default
  branch, because a squash merge leaves the old branch's commits out of it.
  The skill needs Codex, a Git repo, and results a commit can hold; tasks
  where every step must be audited before the next go to `long-horizon`.
  User-invoked only; disabled for Codex, where a Codex auditor would share
  the author's vendor.

- `user-walk` for Claude and Codex. It finds where a first-time user wastes
  steps in a web app. The main session lists every feature from the code with
  `file:line` citations and the shortest path to it, then replays each path in
  the browser to confirm the count. A fresh agent that has not seen the code or
  the map gets only a goal in the user's words ("save the results as a
  document you can keep") and tries it in headed Chrome through the skill's
  driver, `scripts/walk.mjs`. The driver logs every action, refuses controls
  whose text or label is on a skip list (deletes, payments, sending,
  sharing), accepts navigation keys only, undoes any step that lands on
  another site, blocks writes to other sites, redacts secret fields, requires
  a control to be on screen before it is used, and caps the actions per goal.
  Its `check-walker` command reads a walker's transcript to prove it used only
  the driver. The skill runs only on the owner's own apps. The report ranks features by
  wasted steps (backtracks, dead ends, extra screens), not raw clicks, and
  names the skill to run next for each finding: `climb-loop` for the look,
  `ui-quality` for accessibility and states, `conversion-ux` for sign-up and
  checkout. Feature names and locations go in a new committed
  `.claude/reference/features.md`, empty in the template, listed in the
  kernel's reference table and checked by `doctor`; `AGENTS.md` lets a
  `$user-walk` run refresh it. `ui-quality`, `product-walkthrough` and
  `conversion-ux` descriptions now route friction requests here. Idea from Lauren
  Tan's talk "All Code Is Slop (Except Mine)" (AI Engineer).

- `untangle` for Claude and Codex. It surveys a codebase for structure that
  makes changes harder: code that must change together but doesn't show it,
  code tied together that changes for different reasons, code with no reason
  of its own to exist, and special cases. Every problem cites `path:line` and
  evidence, including `scripts/co-change.mjs`, which lists files that keep
  changing in the same commits. Problems are grouped under the fix that removes
  several, fresh critics try to refute each fix, and the run stops at a ranked
  decision log. Only the fixes the owner picks are made, through
  `long-horizon`, with a behavior baseline recorded first. Idea from caldoai/skills
  `untangle-codebase`, which refactors the whole codebase with no
  approval step.

- `climb-loop` for Claude and Codex. It hill-climbs a target round after round.
  For UI, Opus, the newest Sol and Astra each rank our screens blind against
  frozen captures of reference apps the user names, per category, until, in
  every category, most judges put ours in the top tier, for two fresh rounds in
  a row (a tie for first counts unless every design is tied; the owner can pick
  a stricter gate). Judges rank instead of scoring because absolute scores
  drifted in the source run, and they never see the target. Judges report a
  missing or unreadable image in its own field and other limits as a
  per-category caveat, so an honest caveat no longer voids a result. A one-call
  repeat after the baseline counts the categories where a judge's verdict on
  ours moves on identical screenshots; self climb logs, per seat, the
  categories where its champion's order against the baseline changed between
  rounds that judged the same champion. A new brief version voids a pending
  confirmation round and the passed round it would confirm. Sol judges alone until it puts ours first in every category,
  then Opus joins, then Astra, to save usage. A scripted mode turns past agent mistakes
  into an eval, climbs it to a perfect score, then cuts cost while staying
  perfect. With no reference app named, it suggests `redesign-concepts` on the
  current UI, builds the owner's pick, then climbs against its own earlier
  versions and the frozen original. Adapted from Theo's "Agents Sucked At UI
  (Until Today)" video.

- `wow-animation` for Claude and Codex, moved in from a personal install. It
  starts a shareable promo, explainer or game trailer animation about a real
  subject: parallel recon agents write `facts.md` (every on-screen string and
  number with its source), directors pitch beat sheets, the user approves one
  animatic, and `wow-loop` judges the build before any export. Defaults are 16:9,
  silent and no periods in display text; `references/score.md` covers sound
  only when the user asks for it. The craft stays in `motion-design`.

- `.claude/scripts/check-skill-size.mjs` and a `validate-template` step that
  fail when any `SKILL.md` in `.claude/skills/` or `.agents/skills/` is 20,000
  bytes or more. After compaction, Claude Code re-attaches an invoked skill cut
  at about 20,000 characters, which dropped the finding-verification steps of
  `codex-review` and `codex-fullreview`, the guardrails of `long-horizon`, the
  accept-and-report step of `wow-loop` and the output format of
  `impartial-review`. Those five skills and `long-horizon-workflows` now keep
  their stop rules, caps, gates and verification steps in the body and move
  rarely needed sections, word for word, into `references/`. `addskill`
  authoring notes the limit.
- Three kernel rules adapted from unclebob/ub-mode (`CLAUDE.md` under Core
  principles, `AGENTS.md` under Defaults). After two fixes in a row fail to
  clear the same failure, stop and test the assumption they share before a
  third attempt. A test or check proves nothing until it has been seen to fail
  on a case it must reject. Compiler, type checker and linter suppressions are
  allowed only where the tool is wrong about the code, scoped to the smallest
  unit, with the reason stated.
- `seo-loop` for Claude and Codex: measured rounds that make a site easier to
  index and to quote in AI answers. Two deterministic checks gate each round:
  `scripts/seo-check.mjs`, a zero-dependency crawler for status codes,
  redirects, robots.txt, sitemap, canonical, noindex, hreflang, titles,
  descriptions and JSON-LD syntax, and the owner's willaicite audit for AI
  crawler access, raw-HTML rendering and citation readiness. Its `diff` mode
  compares two runs and fails on any new finding or lower willaicite score. A
  round keeps a change only when the targeted findings disappear and a fresh
  reviewer finds no faked dates, figures, authors, reviews or markup. Ideas from
  AgriciDaniel/claude-seo (MIT); its weighted scores and word-count rules were
  left out.

- `motion-design` and `product-walkthrough` for Claude and Codex, moved in from
  personal installs. `motion-design` plans, builds and verifies animation that
  has to read and feel right (explainers, promos, game trailers, hero and UI
  motion), with a seekable `frame(t)` engine, a stills script and in-page
  WebCodecs export. `product-walkthrough` builds an onboarding tour that replays
  a product's real screens, rebuilt from its CSS and markup, while a guide cursor
  acts, in a player that embeds or exports to MP4. New in this import:
  `motion-design` gets `references/ui-loops.md` (one story per visual for UI
  cards, dashboards and mockups, plus cycle and live-page rules) and loop checks
  for the seam, the empty hold and the rest frame; `product-walkthrough` applies
  the story rule to each chapter's result, and its determinism check now also
  compares a chapter's first frame after a replay and after another chapter has
  played. Ideas adapted from elayadesign/ai-design-skills (MIT). The
  `ui-quality` and `conversion-ux` descriptions were shortened to keep the Codex
  skill catalog under its 7,500-character budget.

- `gauntlet` for Claude: one command runs a draft through the quality chain
  used to build `conversion-ux`. The owner confirms a contract, then dare's four
  fresh-context steps run with two owner gates, a final draft is written, one
  fresh reviewer checks it (why), the draft is rewritten and run through a blind
  arena with the draft as baseline, and the real check runs. It commits without
  pushing and stops for `/merge`. Skills run fully; other artifacts need a stated
  way to test candidates and one real check, and are labeled experimental.
  Disabled for Codex.

- `ui-quality` for Claude and Codex: a quality floor for everyday screens
  (forms, tables, dashboards, settings), the work `showpiece` leaves alone. Build
  mode reads the project's design system and a short saved decisions file, then
  lists every state a screen can be in before any markup. Audit mode runs a probe
  that measures the rendered page in headed Chrome: axe-core, plus contrast over
  images and gradients, focus visibility and focus hidden under sticky UI, reflow
  at 320 and 640 px, WCAG text spacing, text enlargement, reduced motion, layout
  shift and dark mode. The probe looks inside open shadow roots and iframes,
  leaves pixels that move on their own out of the focus comparison, counts the
  opacity of the boxes around text, and reports focus that loads another page,
  a page with no mobile viewport tag, and focusable elements Tab never reaches.
  It also checks that the page loaded whole: failed requests, uncaught errors,
  broken images, a heading drawn in a fallback font, videos that fail or stall,
  and a white first paint under a dark page.
  Each rule cites its WCAG 2.2 criterion, platform guideline or craft basis.
  Ideas taken from ui-ux-pro-max-skill (MIT); its style, palette and font tables
  were left out.

- `conversion-ux` for Claude and Codex: audits an existing screen or guides a new
  one so users can decide and act. Built around one test (every element asks the
  user a question; make it an easier, honest one) and a walk through seven stages,
  from arrival to exit, that checks the user's choices survive each hand-off, such
  as a plan picked before sign-in. Rules for hierarchy, buttons, defaults, filters,
  price display, paywalls, onboarding and states sit under the stage they serve;
  build mode walks the same stages forward. Rules come from four uxpeak videos;
  the presenters' A/B results are marked as unsupported claims, and the studies
  they cite are checked against the original papers. An honesty guard rules out
  confirmshaming, fake urgency, hard cancellation and mixed-unit price comparisons.

- `security-loop` for Claude and Codex: whole-repository security audits built on
  Cloudflare's `security-audit` skill (MIT), with independently verified findings,
  a coverage ledger, and reruns that pick up the previous run's gaps. Checks on the
  owner's own code run in a fresh worktree with an empty environment; untrusted code
  stays source-only. Adds a history secret sweep that never prints values, existing
  GitHub alerts and `npm audit` as leads, one cross-vendor check on confirmed high
  and critical findings, and fix rounds for the findings the owner picks. The bundled
  validators carry a fix for upstream's copies, which reject every input on Windows.

- `addskill` now reminds template maintainers to register new skills in a setup-menu
  group and run the template manifest check. Generated projects skip this step.

- `cache-loop` for Codex and Claude: browser/CDN cache policies, asset versioning,
  release freshness, private-response isolation, and repeat-visit verification.

- Review on every PR. `CLAUDE.md` now has Claude Code run `/codex-review`
  in the same turn whenever it opens or updates a PR, and nothing merges until
  the surviving findings are fixed or waived (the `/merge` loop replaces the
  trigger in merge mode). `AGENTS.md` gives Codex the same rule the other way
  round: `$claude-review` with the Opus model. Before this, the session-start
  reminder only suggested a Codex review before merging.
- `SubagentStart` hook (`.claude/hooks/subagent-start.sh`): every Claude Code
  subagent, including Explore and Plan, now gets terse writing rules for all its prose, reasoning and notes included: result
  first, shortest text that keeps every fact, paths, code and errors kept exact,
  uncertainty marked. The caveman output style never reached subagents.
- The same hook tells every subagent to collect every helper result before it
  stops. A subagent's turn ending is final, so a background task still running
  then loses its result; a long-horizon executor lost four helper results this
  way in an Agent SDK session, where a launching subagent does not wait for
  its background helpers (interactive sessions already make it wait). Helper
  agents run in the foreground when the Agent tool offers that choice; a Bash
  command that may pass the 10-minute tool limit runs in the background while
  the subagent polls it.
  `long-horizon` carries the same rule for executors and has the Manager
  resume, by message, an executor that returns without its promised files.
- Skill locks: a project lists skills it keeps as they are in the optional
  `.agents/skill-locks.json` (`{"version": 1, "locks": {"<skill>": "<reason>"}}`).
  The `sync-starter` pull skips every locked skill's `.claude/skills/<name>/` and
  `.agents/skills/<name>/` folders and registry entries and reports each skip with
  its reason; `addskill` imports and updates, `init-project` profiles and
  `adopt-repo` follow the same rule, and `sync-codex-skills.mjs --write` leaves a
  locked skill's generated adapter in place. An unreadable lock file stops the change
  instead of being ignored. Pushing a change back to the template is unaffected.
  Harness Console's skill sync reads the same file. Documented in
  `docs/codex-skills.md`.
- `deep-plan` skill: turns a loose idea on any subject into decisions the user
  makes, asked in rounds of at most 4 questions through the question popup (a
  chat format stands in when no popup tool is exposed). When a working directory
  exists, it keeps a decision ledger at `.tmp/deep-plan/<slug>/ledger.md` so a
  later session can resume. It stops at a recap with a reversal check on the
  weightiest decisions and builds nothing until the user picks Go, then offers
  `writing-plans` as the handoff. Start it with `/deep-plan` in Claude Code, where
  the model can also load it when asked, or `$deep-plan` in Codex, which never
  starts it on its own; the Codex version is classified Adapted.
- `/smart-compact` (Claude Code only): reviews the session, writes custom
  `/compact` instructions from it, and runs `/compact` with them, in one command.
  It is a Claude Code mod, not a skill: a plugin in
  `.claude/skills/smart-compact/` whose hooks module registers the command,
  writes the instructions in a fork of the session, then runs `/compact` from a
  timer once the command finishes. It works in the terminal and in the desktop
  app's Code tab. If the review fails, nothing is compacted; a cancelled or
  interrupted `/compact` is not retried. The instructions keep the session's
  named reply style, such as caveman, as their first line, and leave it out
  when there is none. To use it in every project, copy the folder to
  `~/.claude/skills/smart-compact/` (Claude Code loads a plugin from a folder
  there in every session), or install it from this repo's marketplace as
  `smart-compact@claude-starter`; installing `claude-starter` alone does not
  include it.
- `apply-firmware` skill: brings the folder you are in up to the full firmware
  in place, whether it is a plain folder, an existing repository, or a project
  with an older or partial copy. Its read-only `scripts/detect.mjs` compares the
  folder with a fresh template clone and sorts every firmware file into add,
  refresh an unedited older copy, merge, conflict, retired, skipped, or keep;
  the skill then shows one preview, asks about each file the user edited, and
  backs up anything it replaces. It never commits, pushes, or touches app code.
  `adopt-repo` remains the way to mirror an external repository. Start it with
  `/apply-firmware` in Claude Code or `$apply-firmware` in Codex; the Codex
  version is classified Adapted.

### Removed

- `advocate` skill. `/why` now covers it: point it at a change already made
  (`/why this change`) and it asks whether the change should exist, checks it
  against the project's rules, and ends with keep, revise or drop. Plain `/why`
  still reviews the last recommendation. Existing projects keep their copy of
  `advocate` until it is deleted by hand.
- `compact-review` skill. `/smart-compact` replaces it with the same review
  prompt and runs `/compact` itself, so there is no longer a way to get the
  instructions without compacting. It was Claude-only, so Codex loses nothing.
- Caveman's `lite`, `full` and `ultra` levels, and the unused Wenyan (classical
  Chinese) variant. Caveman now has one style; `/init-project` offers normal
  prose as the only alternative. `/why` reviews, which used `full`, are now
  short and in normal grammar.
- Leftover folders of retired skills: `.claude/skills/writing-skills/` and
  `.agents/skills/writing-skills/` (the old manuals, examples and scripts, with
  no `SKILL.md`) and `.agents/skills/humanizer/` (one `patterns.md`, superseded
  by the `writing` skill's own catalog). No runtime loaded them, but every new
  project still received them. The `addskill` authoring reference keeps its own
  copy of the MIT license and now points to the upstream originals. Existing
  projects keep their copies until deleted by hand.

### Changed

- `wow-loop`, `writing`, `redesign-concepts`, `impartial-review` and `why` are
  shorter: repeated rules are stated once and text that a script already
  enforces is gone. `why` no longer opens a separate reviewer file on every
  run. The Codex copies got the same edits where they had the same text.
- `perf-loop` includes a page-load rig: `probe.mjs` measures a URL in real
  Chrome, `serve.mjs` serves a build over HTTP/1.1 or HTTP/2, and `ab.mjs`
  compares two builds with interleaved runs. A single measurement or one
  before/after comparison can use the rig without rounds or reviewers.
- `sync-starter` says how to merge the template's `CLAUDE.md` rules into a
  project: which sections to update, which to keep word for word, and when to
  stop and ask.
- `caveman` is rewritten. It now cuts whole sentences that add nothing and
  keeps normal grammar in the rest, instead of dropping articles and using
  arrows and abbreviations. The message that ends a job says where the work
  stands, what you need to do, whether it is ready to merge, what changed and
  why, and what is unchecked. There is no `ultra` level any more. The output
  style and both skill copies carry identical rules, and the session-start
  hook names the style without restating it. Subagents and new skill files
  follow the same style. Code-diff cleanup moved to the `writing` skill, and
  the rule for when to run `why` moved into `why`.
- `wow-loop` runs in waves of three writers. Each writer works on its own
  copy of the current best result. Once all three outputs are frozen, each
  writer compares all three, and the next wave gets the lessons from every
  approach, including rejected ones. Peer comparison never replaces the
  independent critics. The current version stays unless a candidate shows a
  verified gain with no regression. The 12-attempt budget covers four full
  waves: three slots are reserved together, failed attempts still count, and
  the loop stops rather than quietly falling back to one writer at a time.
  Both the Claude Code skill and its Codex port changed; wave rules live in
  `references/waves.md`. Ported from Harness-Core.
- `codex-review`, `codex-fullreview`, `merge` and `why` have shorter skill
  bodies: about 8,700, 8,600, 8,900 and 5,100 characters, down from 17,500,
  19,800, 18,100 and 10,900. The Codex ports of `codex-review` and `merge`
  shrank the same way. Claude Code puts the body of every skill used in a
  session back into context after each compaction, so a shorter body costs
  less there. Each body keeps the ordered steps, the commands for a normal
  run and every safety, approval and quota rule. Rare branches, failure
  handling, reviewer briefs and report templates moved to `references/`
  files, each named in the body with the condition that calls for it. No rule
  was removed. Some references are read on every run, so the cost of one
  run did not fall by the same amount.
- Astra runs pin `gpt-6.3-astra` in place of `gpt-6.2-astra`. The pin lives in
  `.claude/scripts/codex-run/models.json`, so every skill that runs
  `--role astra` picks it up. Needs Codex CLI 0.177.3 or newer; older versions
  do not list the model.
- Skill fixes from test runs in a non-Claude agent harness (GPT lead, `helper`
  sub-agents, no image viewing). `long-horizon` and `long-horizon-workflows`
  keep repeated control steps in saved scripts, edit the state file by
  section heading, and pick the review route only when it is needed;
  `long-horizon` points small and medium work to `long-horizon-lite`, and
  `long-horizon-workflows` names the fresh-agent tool for each runtime and a
  Claude reviewer when the lead is not Claude. `codex-fullreview` ships its
  session evidence counter as `scripts/count-evidence.mjs` instead of an
  inline `node -e` block. `codex-review` reports wrong values its own repro
  prints and gives a Windows detached launch. `codex-image-gen`,
  `design-prototypes` and `redesign-concepts` say what to do without an image
  viewer. `merge` and `opus-fullreview` fall back to the installed
  `impartial-review` copy. `fable-mode` runs the project's own test command
  once in the real tree. A Codex `smart-compact` skill writes the
  `/smart-compact` summary where Claude Code's plugin is not available.
- Design reviews focus on decisions and guarantees from the first pass.
  Codex review reports verify patch access, and Opus full review can dispatch
  read-only reviewers.

- `init-project` (Claude and Codex) now settles what a project is with six
  questions: what it is, who it is for, what it is not, what done looks like,
  the smallest version that proves it, and the unbuilt features wanted. It
  runs while `What this project is` has a FILL IN marker or when the user asks
  to plan; narrow updates skip it. Every answer drafted from the repo is
  confirmed before it is written, the rest are asked in one round, and
  nothing is invented; a FILL IN line names whatever stays unanswered. The
  first four answers fill `What this project is`. The last two go to
  `docs/specs/YYYY-MM-DD-project-brief.md`: what the smallest version must
  prove, done checks as "do this, expect that" rows, and features in the
  user's order. Setup writes the brief and builds nothing. `adopt-repo`
  sweeps and shows that output before a shared push. Details:
  `references/memo.md`.
- `coordinate` run with no session name now oversees the child sessions this
  session started. A child report that claims done or ready to ship gets a
  ship review by this session alone: it reads the diff and checks for one
  recorded commit, tests the change's assumptions against the user's words,
  sorts its main pieces into checked fact, convention or unknown, and looks
  for cuts first. The verdict is Ship, Ship after fixes, Not yet or Rethink,
  and goes back to the child with the commit it covers. Children with merging
  or deploying in their brief wait for it. A Ship verdict is not merge
  approval and does not replace the Codex review. Named-peer mode is
  unchanged.
- `fable-mode` body rewritten in the terse style the repo uses for files only
  agents read, with the evidence each claim needs (current state, change,
  cause) in a table. After two fixes fail on the same failure it now says to
  name the assumption both shared and test it before a third, and never to
  switch to a weaker check. A check you wrote or never saw fail gets run once
  on the failure it guards against: missing or empty output or, for a check
  that looks for something absent, a planted bad case. A change or cause claim
  gets its before measurement before the first edit. Verdicts are given per
  claim: with no before measurement and no way to rebuild the before-state,
  "works now" can still be VERIFIED while "the patch fixed it" stays
  INCONCLUSIVE, unless the problem still shows, which makes it NOT VERIFIED.
  The three verdicts are now defined together by what valid evidence (a
  valid check or a direct observation) settles: VERIFIED when it establishes
  the claim, NOT VERIFIED when it contradicts it (including a valid check
  that found the required output missing or empty), INCONCLUSIVE when it does
  neither. A check you wrote or never saw fail counts as valid once it has
  failed on its must-reject case, and a result within normal variation
  settles nothing.
  The Claude and Codex copies are now the same text.
- Codex reviews pin `gpt-6.2-sol` in place of `gpt-6.1-sol`. That covers
  `codex-review` and `codex-fullreview` (Manager and sub-reviewers), the Codex
  example in `impartial-review`, the README skill list and the harness loop
  diagram.
- Astra runs pin `gpt-6.2-astra` in place of `gpt-6-astra`: `astra-review`,
  `astra-fullreview` (and through them the Astra seat in `climb-loop`),
  `codex-image-gen` and `redesign-concepts`. `astra-review` and
  `astra-fullreview` now check `codex debug models` for a newer Astra before
  launch and run on it when one is listed, as the Sol skills already do.
- `servers` records a verification browser without a full machine snapshot.
  `launchPlacedChrome()` records every Chrome it starts through
  `registerByMarker()`, which looked the process up in a snapshot that also ran
  two connection queries. Those queries can take seconds each on Windows, and
  the lookup never read their results. `snapshot({ net: false })` now asks for
  processes only and returns empty port lists, and `registerByMarker()` uses
  it, so each headed Chrome start returns sooner. Listing and closing in
  `/servers` still take the full snapshot. The Codex copy has the same change.
- `merge` checks for a counted review right before merging. Step 5 now stops
  unless the latest review round that counted under Step 3 ran at the head
  being merged and passed. A failed or incomplete run, a self-review, or a
  review narrower than the full PR diff does not satisfy it. The Codex copy
  applies the same gate to its Opus rounds.
- `seo-loop` now works the way people think about SEO: keywords, the pages
  that answer them, and whether AI answers mention the site. Parallel subagents
  study the site (offer, audience, what sets it apart, every page, the facts it
  states, where it is mentioned elsewhere, visitor paths, technical health).
  The skill then works out how each kind of visitor would search for it, at
  each stage from first noticing a problem to using the site, and compares
  that wording and coverage with 5 to 10 sites in the same field. The result
  is a query-to-page plan with draft copy and a list of facts the owner
  confirms one by one, built in reviewed batches and rechecked after deploy.
  It uses no paid keyword or rank data: chosen wording is reported as a
  reasoned pick, and spot-check searches and AI answers as single samples.
  The crawler, the willaicite audit and the `diff` tool are unchanged and
  now sit in `references/technical.md` as one part of the study. Each batch
  passes only when every diff against the last accepted state exits 0, or
  exits 1 with every regression line expected; exit 2 fails. `SKILL.md`
  drops from 17,716 to 10,294 bytes. The integrity rules add copying from the
  field, padding to a length, stacking query variants and build-time dates to
  the banned list, and `checks.md` notes that willaicite v1.4.0 scores FAQ
  headings and FAQPage markup without evidence that they affect citations.
- 25 Codex skill descriptions are shorter, taking the Codex skill catalog from
  7,716 to 7,242 characters. Most of the cut removes `$name` from a skill's own
  description: Codex loads a skill by name when the user types `$name`, so
  repeating it adds nothing. `$name` stays where it marks an explicit-only
  skill (`advocate`, `why`, `merge`, `external-review`) or is the skill's only
  trigger (`deep-plan`, `design-prototypes`, `redesign-concepts`). Claude
  descriptions are unchanged.
- The 7,500-character cap on the Codex skill catalog (every skill name plus
  description) is gone. `test-codex-contract.mjs` still prints the total but no
  longer warns, and `addskill` and `docs/codex-skills.md` no longer ask to stay
  under it. The cap was a margin under Codex's own fallback of 8,000
  characters, which Codex applies only when it doesn't know the model's context
  window; otherwise Codex allows 2% of the window in tokens.
- Files that only agents read (skill bodies and their references,
  `.claude/reference/` entries, subagent and Codex briefs) are now written in
  caveman ultra, the same as chat replies. Safety, authorization and gating
  lines in them stay full sentences with every qualifier. Files for human
  readers still use the `writing` skill in normal prose. `CLAUDE.md`,
  `AGENTS.md`, the `caveman` skill and output style, and `addskill` carry the
  rule; `addskill` applies it to the lines an edit touches, and a whole-skill
  rewrite counts as a behavior change that needs an evaluation record.
- Every skill description in both runtimes is rewritten in caveman-ultra style,
  keeping each trigger command, quoted user phrase, and gating limit word for
  word. The Codex skill catalog drops from 7,625 to 6,510 characters, back
  inside its 7,500 budget. `addskill` now requires the same style for new and
  edited descriptions and names the budget check.
- The `caveman` skill body now uses the caveman output style's rules, so Codex,
  which has no output style, follows the same rules as Claude Code, including
  no em dashes and one-line process summaries. It leaves out the output style's
  `stop caveman` line and its rule to switch to full sentences when compression
  obscures meaning. It keeps its
  recommendation rules (lead with the pick, make the question line
  self-contained, run `why` on weighty picks) and its pointer to the code-diff
  cleanup guide.
- `merge-ready` and the personal `/merge` skill are now one `merge` skill, shipped
  in the template and installed as the same file at `~/.claude/skills/merge`.
  Typing `/merge` commits, pushes and opens or reuses the PR, then runs the review
  loop: one `codex-fullreview` on the full PR diff, fixes for confirmed 🔴 and 🟡
  findings, then `codex-review` on the full diff at each new head until a round
  confirms none, with at most 3 reruns before it stops and asks. After the loop and
  CI pass at the same head, it squash-merges. `/merge` also turns on merge mode for
  the rest of the session: open PRs the session already made go through the loop
  right away, and every later PR goes through it and merges without another prompt. Round one no longer runs `codex-review` alongside
  `codex-fullreview`. User-invoke only.
- `merge` runs a self-review before the first Codex round. Four fresh-context
  subagents each review one area of the PR, chosen from what the change
  involves. Each reports the bugs it reproduced (scratch files go under
  `.tmp/selfreview/`) and, separately, suspicions it could not confirm. The
  session verifies and fixes each confirmed finding in one commit, then starts
  `codex-fullreview`. After a Codex round finds bugs, the session checks for
  related cases of the same kind before the rerun; a full self-review repeats
  only when the fixes are large. Codex stays the merge gate.
- `merge` now has a Codex version, started by typing `$merge`. It runs the
  same steps with Claude Opus as the reviewer through Claude CLI:
  `opus-fullreview` for round one, then up to 3 `opus-review` reruns
  (`claude-review` with Opus where `opus-review` is not installed). Its
  self-review uses three fresh agents instead of four. To fit the new entry in
  the Codex skill catalog budget, the Codex descriptions of `conversion-ux`,
  `opus-fullreview`, `showpiece` and `ui-quality` are a few words shorter.
  Projects that copied the earlier `"merge": "disabled"` entry from the
  template should switch it to `"native"` in `.agents/skill-modes.json` when
  they update.
- `codex-fullreview` falls back to the global Codex skill at
  `~/.agents/skills/impartial-review/SKILL.md` when the reviewed repository has no
  `.agents/skills/impartial-review/SKILL.md`, so it runs outside template repos.
- `sync-codex-skills.mjs --check` and `--write` now warn and exit 0 on a Claude
  skill changed since its Codex port was reviewed, a skill with no
  `.agents/skill-modes.json` entry, mode `adapter`, a missing or stale
  `.agents/skill-sources.json` entry, and a leftover generated adapter. They exit 1
  only on broken input: unreadable or malformed JSON, a skill without frontmatter or
  a description, an invalid skill name or mode, or a deletion that would leave the
  repository.
- The project website is now https://harnessfirmware.com: the README links it,
  the plugin manifest uses it as `homepage`, and the repository's About panel
  comes from `scripts/readme/repo.json`. `scripts/readme/meta.mjs` validates that
  file on every run (`--lint`), applies it through `gh api` (`--apply`), and on
  pushes to `main` fails CI when the live About panel drifts from it (`--check`).

### Fixed

- Git now checks out Claude and Codex `SKILL.md` files with LF line endings
  on Windows, keeping their byte counts consistent with CI. Pulling this
  change can leave existing files in CRLF. If the size check still fails,
  open each flagged file in your editor, switch its line endings from CRLF
  to LF, save it and rerun `node .claude/scripts/check-skill-size.mjs`.
  Files that still reach 20,000 bytes need to be shortened.
- `init-project`'s project brief no longer points at a missing claim or an already-shipped smallest version: part 1 marks a missing claim to settle before the first build, the proof-check line is left out once the smallest version shipped, and the `First build` line in `CLAUDE.md` stays until nothing in the brief is left to build.
- The evaluation record used by `addskill` and `refine` (`evaluation.md`) no
  longer lets a result inside run-to-run variation fit both `NOT VERIFIED` and
  `INCONCLUSIVE`. `NOT VERIFIED` now needs variation small enough to rule out
  meeting the threshold; variation wide enough that the result could meet or
  miss it, or left unmeasured on a noisy check, makes the result
  `INCONCLUSIVE`. `fable-mode` gets the matching fix: its `INCONCLUSIVE`
  used to cover any "result within run-to-run variation", which could pull in
  a well-measured null result that refutes the claim. It now covers variation
  left unmeasured on a noisy check, or too wide to decide the claim.

- The `minimal` skill preset no longer drops `fable-mode`. `long-horizon`,
  `long-horizon-workflows`, `babysit-ci` and `dare` hand work to it, so a
  minimal project had those hand-offs pointing at a missing skill. The four
  hand-offs are now listed under `skills.dependencies`, so `apply-firmware`
  reports a gap when a project records `fable-mode` as removed, and asks per
  item whether to add it back (a yes also clears it from the record).
  `check-template-manifest.mjs` now fails when a preset omits a skill that a
  kept skill depends on, so this cannot come back unnoticed.

- `apply-firmware` also reports a dependency turned `off` in the project's
  `skillOverrides`, which it used to miss because it only checked for skill
  folders; `removed-skills.mjs` already warned about it. Bringing back a skill
  the project removed or turned off is asked per item and now actually copies
  it back and clears the record entry or `off` override; the "leave it out"
  choice no longer applies to required skills, which are restored anyway. The
  manifest now also lists the review, planning and pitfall skills that
  `long-horizon`, `long-horizon-workflows`, `dare` and `babysit-ci` hand off
  to, and `long-horizon-workflows` needs `long-horizon`.

- `sync-codex-skills.mjs` no longer crashes on a directory link that loops
  back into the skill folder it sits in. When it walks a folder on disk (a
  checkout that is not a git root, or a link git lists as one entry, as git
  does on Linux), it skips a link to a folder it is already inside, where it
  used to recurse until `stat` failed with `ELOOP` and exited 1. Links that do
  not loop, including two links to the same folder, are walked and hashed as
  before.

- `sync-codex-skills.mjs --check` now notices a broken Codex copy of shared
  files. It used to hash only the Claude source, so deleting a section from
  `.agents/skills/product-walkthrough/references/review-checklist.md` still
  passed as current. A new `.agents/skill-shared.json` lists the folders a
  native port keeps identical to its Claude source (today `references/` and
  `templates/` of `product-walkthrough`), and `--check` warns about each
  missing, extra or changed file there, ignoring CRLF versus LF in text files.

- `launchPlacedChrome()` (`scripts/lib/launch-chrome.mjs`) disables the Chrome
  features `AutofillAiWalletPrivatePasses` and `AutofillAmbientAutofill`. With
  either on, Chrome 156 checks for a blank Windows password by calling
  `LogonUser` with an empty password on every fresh profile, and Windows logs a
  failed logon (Security event 4625) for each verification Chrome; one morning
  of verification runs logged 370+ and locked the account. Chrome honors only
  the last `--disable-features` switch, so the launcher sends one merged switch
  with Playwright's own list (read from the installed `playwright-core`), these
  two features, and any `--disable-features` a caller passes. Before this, a
  caller's `--disable-features` silently replaced Playwright's list.
- The `SessionStart` and `SubagentStart` hook commands in `.claude/settings.json`
  quote `$CLAUDE_PROJECT_DIR`. Unquoted, a project path containing a space split
  into several arguments and both hooks failed with `No such file or directory`.
  `/apply-firmware`'s `detect.mjs` marks a template hook that differs from a
  project hook only in quoting as `replaces <old command>`, and `apply-firmware`
  and `sync-starter` swap the old hook out instead of adding a second copy, so
  existing projects pick up the quoted commands without running each hook twice.
- `conversion-ux` says "19 dollars a month" where it said "$19 a month". Claude
  Code replaces `$` plus digits in a skill body with the argument at that index,
  so a `/conversion-ux` request of 20 or more words turned the price into its
  20th word. The wording works in both runtimes; `\$19` would show its backslash
  in Codex.
- `writing-plans/plan-document-reviewer-prompt.md` is removed from both runtimes.
  Nothing referenced it, so no skill directed an agent to it.

- README diagrams paint an opaque background matching GitHub's canvas. A
  `<picture>` follows the operating system's colour scheme, not GitHub's theme
  setting, so a reader with GitHub in dark mode and a light OS got the light
  diagram on a dark page, with its dark headings nearly invisible.

- The Claude source hash in `sync-codex-skills.mjs` covers only the files git would
  commit (tracked, plus untracked files no `.gitignore` rule excludes), so an ignored
  `Thumbs.db` or `.DS_Store` in a skill folder no longer reads as drift. Without git
  it walks the folder as before. Hashes of committed folders are unchanged.
- `sync-codex-skills.mjs` warns about a hand-written Codex-only skill in
  `.agents/skills/` with no `.agents/skill-modes.json` entry; it passed silently.
- `removed-skills.mjs` warns when a skill the template manifest marks required is
  installed in neither runtime, even after its registration was deleted too; it
  warned only when the skill was still registered.

- `write-ci-workflow.mjs` no longer emits `tsc -b --noEmit` for TypeScript
  project references that form a chain. `--noEmit` reaches every project, and
  TypeScript rejects a project with source files that references one that does
  not emit (TS6310, reproduced with TypeScript 5.9.3). The pair is kept only for
  a root `tsconfig.json` with no inputs of its own (`files: []` or `include: []`,
  including values inherited through `extends`) whose referenced projects
  reference nothing further, the layout Vite generates; anything else, or a base
  config that cannot be read, gets plain `tsc -b`.
- `write-ci-workflow.mjs` reads a tsconfig that starts with a byte order mark,
  and asks the project's own TypeScript (`tsc --showConfig`, from
  `node_modules/typescript`) for the root's inputs when `extends` names a
  package. Both cases used to read as unknown and get plain `tsc -b`, which fails
  with TS5096 when a referenced project uses `allowImportingTsExtensions` without
  `noEmit`. Without TypeScript installed, a package base still reads as unknown.
- `write-ci-workflow.mjs` no longer counts a Python dependency with an
  environment marker, such as `pytest; sys_platform == "win32"`, as installed.
  pip and uv skip it on the ubuntu runner, so the workflow now installs the tool
  (`pip install pytest`, or `uv run --with pytest`). This includes a marker on a
  backslash-continued requirements line and a `;` written as a TOML escape.
- `write-ci-workflow.mjs` quotes requirements filenames for the shell, so
  `requirements dev.txt` reaches `pip install -r` as one argument.
- `.agents/template-manifest.json` lists `impartial-review` as a dependency of
  `opus-fullreview`. Its Manager reads `.claude/skills/impartial-review/SKILL.md`
  and stops without it, so a project that kept `opus-fullreview` but dropped
  `impartial-review` got a review skill that could not run.

## [1.7.0] - 2026-10-01

### Added

- Project CI from `/init-project`. New projects had no CI: the template's
  `validate-template.yml` is removed at creation. `.claude/scripts/write-ci-workflow.mjs`
  detects Node, Python, Rust and Go at the repo root and builds a
  `.github/workflows/ci.yml` with one job per stack, running only the typecheck, test
  and build commands the project has, plus a `firmware` job for the Codex skill sync
  check. With nothing detected, the workflow posts a notice instead of a test that
  checks nothing. Without a typecheck script, a TypeScript project gets `tsc --noEmit`,
  or `tsc -b` when the root `tsconfig.json` lists project references (with `--noEmit`
  when the declared TypeScript is 5.6 or later). Python runs pytest only when
  `test_*.py` or `*_test.py` files exist, and installs pytest, mypy or pyright itself
  unless a dependency list the install step installs already names it (extras and
  dependency groups it skips do not count). It prints by default; `--write` writes the file and refuses to replace an existing one
  without `--force`. `init-project` (Claude and Codex) shows the result and writes it
  after approval. Subfolder projects are not detected.
- `.agents/template-manifest.json`: one list, shipped into every new project, of
  which paths a new project gets (`projectPaths`), which stay in the template
  (`templateOnly`), the files a new project must have (`requiredFiles`), the README
  stub, and the skill groups, required skills, dependencies and the `minimal`
  preset. It replaces the copies of the template-only list that lived in
  `new-claude-project.sh`, `NewProjectCore.psm1`, the generator test and the
  `init-project` prose. The template-only list grows from 6 paths, plus the
  README the creators already replaced with a stub, to 16: `GUIDE.md`, `LICENSE`,
  the README and diagram assets and scripts, and `docs/research`, `docs/specs` and
  `docs/superpowers` no longer ship into new projects.
- `bootstrap/tests/check-template-manifest.mjs` and its tests, run in CI: every
  file in the template sits under exactly one `projectPaths` or `templateOnly`
  entry, every entry matches a file, required files exist and ship, every skill
  folder is in exactly one group, and every skill named in the rules exists. It
  lives in `bootstrap/`, so new projects neither get it nor fail on it.
- `bootstrap/tests/smoke-new-claude-project.sh`, run in CI on Linux: creates a
  project with `new-claude-project.sh` from a local copy of the commit with `gh`
  blocked, then checks it against the manifest. `HARNESS_TEMPLATE_URL` sets the
  clone source of the script's fallback, for mirrors and tests.
- `merge-ready` skill: the review loop that gets an open PR ready to merge. Round
  one runs `codex-fullreview` and `codex-review` in parallel on the PR's branch diff;
  confirmed 🔴 and 🟡 findings are fixed, committed and pushed, then `codex-review`
  reruns on the full diff at the new head until a round confirms none, with at most
  3 reruns before it stops and asks. It never merges and grants no merge authority,
  so a personal `/merge` skill can call it as its review gate without bringing
  auto-merge back into the template. User-invoke only: it runs when the user types
  `/merge-ready`, or when `/merge` reads the skill file; the model never starts it
  on its own. Claude Code only.
- `opus-fullreview` skill, the Claude counterpart of `codex-fullreview`. From a
  Codex session, Claude CLI runs the repository's Claude `impartial-review` as
  Manager with fresh Opus sub-reviewers, then Codex verifies every finding, so the
  review is cross-vendor. It stops unless Claude CLI shows a claude.ai login on a
  Max plan with no API key or provider variables set, and points to `claude-review`
  when the repository has no Claude `impartial-review`. Claude runs in read-only
  plan mode with skills turned off, and the skill confirms the skill read, the
  sub-reviewers, their models and which one received the author brief from
  Claude's saved transcripts. It never retries on its own. Registered `native` in
  `.agents/skill-modes.json`. Codex only.
- `long-horizon` ships `scripts/manifest.mjs`, a Node helper with no dependencies
  that builds the round Baseline, which each run used to script for itself. It
  hashes every dirty tracked file, every untracked file and every file under the
  extra paths given, records deleted paths, HEAD and a `git stash create` snapshot
  pinned with `git update-ref`, and `--diff` lists what was added, modified or
  deleted since. It handles cases an earlier hand-written script got wrong: a dirty
  file the executor reverts or commits unchanged, executor commits, and staged
  renames. Links and junctions are recorded by target, never followed.
  `long-horizon`, `long-horizon-workflows` and the Codex `long-horizon` port point to
  it, and the Codex port carries its own copy. Its tests,
  `.claude/scripts/test-long-horizon-manifest.mjs`, run in CI.

### Changed

- Project creators read the template manifest from the tree they are about to
  strip and have no built-in list to fall back on. `new-claude-project.sh` now
  needs `node` and stops with a clear message without it. Both creators also
  remove parent folders the strip leaves empty, such as `assets/`, and the
  Windows creator's offline copy skips template-only paths by full path rather
  than by name, so a nested file that shares a name with one, such as a future
  skill's own `README.md`, would still be copied.
- `removed-skills.mjs` reads the required skills and dependencies from the
  manifest; its `REQUIRED` and `DEPENDENCIES` exports still work. In a project
  older than the manifest it applies no required or dependency rule.
- `test-codex-contract.mjs` passes in a new project: it checks the `bootstrap/`
  creators only where `bootstrap/` exists, and the template-only path checks moved
  to the manifest check.
- `init-project` and `adopt-repo` read the template-only paths and the `minimal`
  preset from the manifest, and `sync-starter` never pulls a `templateOnly` path
  into a project. Links from shipped files into template-only files
  (`PROVENANCE.md`, `docs/codex-skills.md`) now point at the template on GitHub,
  and `GUIDE.md` says the README build scripts apply to the template only.
- `long-horizon` and `long-horizon-workflows` take over the useful parts of the
  retired `long-horizon-swarm`. A round whose execution or done-check costs hours
  gets one fresh read-only draft review of its step and done-check, preferably
  from another model family, before they freeze; the reviewer answers whether the
  check can pass on wrong work, fail on right work, or not run as written. A round
  that builds a verification tool later rounds rely on gets one cross-vendor code
  review of that tool first. Each phase ends with `codex-fullreview` (or
  `codex-review` for a small diff), with surviving findings fixed in an audited
  round before merge. Before resuming a run another session may still manage, the
  Manager asks the user whether to take over. The Codex `long-horizon` port uses
  `claude-review` and `opus-fullreview` for the same reviews.
- `long-horizon`, `long-horizon-workflows` and the Codex `long-horizon` port cover
  cases the first real `long-horizon-swarm` workload ran into. The round records the
  workspace it writes and any it only reads, and a new Method notes section holds
  rules later rounds must follow, unconfirmed until a later done-check covers them.
  The state file and briefs are written with the file-edit tool, since shell and
  script strings drop backslashes and backticks, and each brief is re-read before
  dispatch. Workers log long-lived processes to `processes.log`, and a resumed run
  stops those whose worker is gone. Executors of hours-long jobs check between
  batches that their workspaces are whole and stop on a mismatch. Evidence taken on
  another revision names that revision, and executors find cited code by anchor
  text, not line number. Integrate copies cited result files from outside the task
  directory into `evidence/round-<N>/`. With one PR per phase, the state records
  `Waiting: merge of <PR>` and the next phase starts in a fresh workspace from the
  merged default branch. In `long-horizon` and its Codex port, an auditor brief
  dispatched by path counts as unchanged when the agent checks it against the
  sha256 recorded at Plan.
- The README skill list comes from the skill folders. `scripts/readme/items.json`
  only adds labels, groups and order: a folder without an entry now joins the
  specialist group under its folder name instead of being left out, and an entry
  without a folder is still left out.
- Codex has two accepted routes: a ChatGPT login, or a `model_provider` gateway set in
  `config.toml` in `$CODEX_HOME` (default `~/.codex`), for example a CLIProxyAPI gateway
  over subscription accounts. `codex-review` and `codex-fullreview` accept either without
  a caveat, record which one ran, and stop only when neither holds. The agent never adds,
  changes or switches a provider or key itself. When a gateway is set it carries the
  requests, whatever `codex login status` says. `arena`, `long-horizon-swarm`,
  `long-horizon` and `long-horizon-workflows` use the same two routes to decide whether
  Codex joins.
- `perf-loop` starts with a triage pass when the request names no target. It measures
  every applicable dimension (loading, delivery size, rendering, input response, memory,
  service latency, CPU and disk), compares each with a budget or labeled reference,
  names the top contributor, and presents a ranked table. The skill then stops until the
  user picks the focus. A request that names a target skips triage. Triage numbers never
  serve as the acceptance baseline. The method lives in `references/triage.md`. The
  skill body and its triage, rendering, loading and services references are rewritten
  in compressed Caveman style, about 15% smaller, with every rule kept.
  `evidence-report.md` is unchanged because it must match the `wow-loop` copy.
- The kernel asks for independent work to run in parallel (`CLAUDE.md` under
  Subagents, `AGENTS.md` under Capabilities): when parts neither depend on each
  other's results nor edit the same files, start their subagents in one message.
  Dependent or overlapping work stays sequential, and parallel writers get separate
  files or worktrees.
- The kernel tells agents not to write unit tests or type tests unless the user
  asks (`CLAUDE.md` under Core principles, `AGENTS.md` under Defaults).
- Eleven skills run only when the user calls them, through
  `disable-model-invocation: true`: `why`, `lab`, `dare`, `adopt-repo`,
  `claude-review`, `astra-review`, `astra-fullreview`, `long-horizon-workflows`,
  `compact-review`, `forge-repo-ui-skill` and `optimize-context`. Each one bills a
  subscription run, acts outside the repository, or already said it runs only on
  request, and no other skill needs the model to start it. The eight with Codex
  ports get `allow_implicit_invocation: false` in `agents/openai.yaml`.
  `codex-fullreview`, which has no Codex port, got `disable-model-invocation: true`
  too and then lost it, so the model can still start a full Codex review.
- Several skills name an established term beside the prose that explains it
  (pre-registration, bottom line up front, atomic write, walking skeleton, issue
  tree, last known-good state, coordinated omission, elegant variation, hypophora),
  in both runtimes where the passage exists. The explanations stay. A 19-line table
  and closing section that repeated earlier content are removed from the retired
  `writing-skills/testing-skills-with-subagents.md`.
- Codex reviews pin `gpt-6.1-sol` in place of `gpt-6-sol`, which OpenAI no longer
  lists: `codex-review` in both runtimes, `codex-fullreview` and its sub-reviewers,
  and the example command in `impartial-review`.
- `codex-fullreview`, `astra-fullreview` and `opus-fullreview` no longer tell the
  agent to announce, before launch, that a full review uses more than the
  single-reviewer version.
- `wow-loop` accepts a target score ("get it to 8/10") and sets of like items, and
  still never produces a score of its own. A named score is settled once with the
  user: the items it covers, that it applies to each item rather than the average,
  and the benchmark. At 90% of the top of the user's scale or higher it means
  standard acceptance; lower makes checks the user confirms advisory, through a
  contract amendment with a neutral ID. Critics and judges never see the target.
  Items mode applies one shared rubric of three to six checks to each item and
  reviews each item on its own, while the files one writer owns stay the unit of
  work. Target, before/after and items runs start with a review-only baseline pass.
  Critic briefs carry fixed severity anchors, and a disputed judged verdict gets one
  second blind critic whose stricter verdict stands unless a measurement refutes it.
  At acceptance the skill offers to move the `check.sh` checks into the project's
  tests and to commit a scorecard. Reports give checks passed and findings by
  severity per item, before and after. The Codex port matches. Adapted from MengTo's
  workflow-score-to-target skill, without its 0-10 scoring.

### Removed

- The skill capability manifest `.agents/skill-capabilities.json`, its checker
  `check-skill-capabilities.mjs`, its tests, its CI step and the generated catalog
  in `docs/codex-skills.md`. Copies of the template kept failing when the manifest
  drifted from the skill folders. `.agents/skill-modes.json` is now the only record
  of which Codex copies are native or disabled. The removal policy (required skills
  and dependencies) moved into `removed-skills.mjs`, and the list of retired skills
  moved into `sync-codex-skills.mjs`, which still warns when one reappears.
- The `long-horizon-swarm` skill is retired, with its `done-check` lens and
  `references/codex-peer.md`. On an 11-round study-engine run its draft reviews
  caught dozens of flawed done-checks before costly rounds ran, but it cost 21
  Codex runs and about 12 extra Opus passes, and its rule of continuing while any
  pass found something produced review chains that mostly polished wording. A
  review of the finished branch then found 3 real defects in a verification tool
  that eleven rounds of peer review had never looked at. The parts that paid off
  moved into `long-horizon` and `long-horizon-workflows` (see Changed).
  `sync-codex-skills.mjs` warns if a copy reappears from an old sync.

### Fixed

- `removed-skills.mjs` warns when a present skill needs one that
  `.claude/settings.json` turns `"off"` in `skillOverrides`. The check looked only
  for skill files, so a project that turned off `impartial-review` got no warning
  while the Codex sync shipped no copy of it and `/codex-fullreview` stopped at
  preflight. A skill that is itself turned off is not checked.

## [1.6.6] - 2026-09-27

### Changed

- `impartial-review` adds an open-lens reviewer to every review except a tiny
  diff. It gets the diff and the names of the lenses already assigned, never their
  findings or the author brief, picks the one or two lenses most likely to find a
  real problem nobody else covers (such as frame budget, reduced motion or
  cross-platform shell behavior), and ties each choice to specific lines. Every
  report lists each standard review area that had no reviewer, with a one-line
  reason, and the lenses the open-lens reviewer chose. `codex-fullreview` carries
  both into its attribution. The Codex copy of `impartial-review` gets the same
  reviewer and report lines.

## [1.6.5] - 2026-09-27

### Changed

- `impartial-review` takes an optional author brief of facts: the goal, the files
  or behaviors most likely to break, related work in flight and the checks already
  run. Only a new intent reviewer sees it; it checks whether the change achieves
  its goal on every path, which required cases are unhandled, and whether the
  risky areas are actually safe. The five existing reviewers never see the brief,
  so every review keeps a layer free of the author's framing, and without a brief
  the review runs as before. The Manager tags each finding blind, intent or both.
  The Claude and Codex copies both change. `codex-fullreview` and
  `astra-fullreview` write a brief by default unless the user asks for a fully
  blind review, and `codex-fullreview` checks the Codex session files to confirm
  exactly one sub-reviewer received it.

## [1.6.4] - 2026-09-27

### Changed

- `.claude/reference/pitfalls.md` ships empty, like the other reference files. Its
  entries were the template's own accumulated gotchas: its tooling and README panels, its
  maintainer's machine, and general lessons such as escaping JSON inside `<script>`, stale
  preview servers and background server ports. Each one was copied into every repository
  created from the template. The kernel's browser rule no longer points at it for detail.

## [1.6.1] - 2026-09-26

### Added

- `long-horizon-swarm` skill: the `long-horizon` contract with Opus, Sol and Astra
  as peers who contribute ideas, critique and code throughout a run. It attaches to
  an existing run's state file, logs contributions and Codex spend in `swarm.md`, and
  reports disagreements to the user instead of blocking on them. The per-round
  auditor stays fresh and never sees swarm output. Each peer works through a lens,
  either a swarm lens in `lenses/` (starting with `done-check`) or an existing skill's
  criteria. Authors reply to critique before the host acts, any peer can execute a
  round, and `references/codex-peer.md` holds the tested Windows copy and launch
  recipe. Revised from a live dogfood run of the skill on itself. Claude Code only.
- A removal record, `.agents/removed-skills.json`, for skills a project deletes on
  purpose. A missing skill listed there produces no warning. The new `removal` block
  in `.agents/skill-capabilities.json` names the skills the template expects every
  project to keep (`init-project`, `external-review`) and which skills need others.
- `external-review`, a Codex-only leaf review: one reviewer, one fresh context, one
  exact diff scope, no agents or edits. `codex-review` and `astra-review` in both
  runtimes now launch it through a custom prompt when the reviewed repository has it,
  and fall back to the `--base`/`--commit`/`--uncommitted` selector with Codex's
  built-in rubric when it does not. New Claude skills `codex-fullreview` (Sol, high)
  and `astra-fullreview` (Astra, medium) run a full multi-agent review instead: plain
  `codex exec` runs `impartial-review` as Manager with fresh-context sub-reviewers,
  and the launcher counts the spawns from the Codex session file and reports a
  zero-spawn run as "no sub-reviewers ran". They use more Codex usage than the
  single-context launchers.
- `long-horizon-workflows` skill: the `long-horizon` contract with each round's
  baseline, executor, inspector and judges run as one Workflow script, so audit
  agents cannot inherit Manager context, verdicts are schema enums, and the run
  journal records every agent's input and output. Judge count is chosen per round.
  Claude Code only; Codex keeps `long-horizon`.

### Changed

- A skill folder that `scripts/readme/items.json` does not list no longer produces a
  README warning. The README still leaves it out until it is listed.
- Adding or removing a skill no longer fails a check. Codex sync, the capability and
  contract checks, the doctor, and the README verify step and tests now warn and exit 0
  for a missing or unregistered skill, a missing dependency, a retired skill that
  reappears (the warning names its replacement), adapter drift, a stale capability
  catalog, and a README that differs from a fresh build, including hand edits. CI shows
  the warnings as annotations. A check still fails when a file cannot be read: invalid
  JSON in a manifest, the removal record, or settings, or a `SKILL.md` without
  frontmatter or a description. `verify.mjs` builds into a scratch directory and no
  longer rewrites the committed README. README tests check a fresh build instead of the
  committed files and no longer pin the template's skill counts.
- README counts read naturally at one ("1 workflow", "browse the only skill") and leave
  out empty groups; group counts and the narrow memory map follow the skills installed.
  After a rebuild, the quickstart, the "what the firmware adds" table, and the feedback
  loop text name only installed skills. The template's own README is unchanged.
- Check failures caused by unreadable JSON print one line naming the file instead of a
  stack trace. Codex sync generates no adapter for a retired skill, and each warning
  appears once in CI.
- General Writing now checks evidence and reader understanding before style, scopes
  clarity and style verdicts, and allows explanations to follow reader needs. Claude
  and Codex each ship a complete standalone package with local references and licenses.
- Every Codex skill is now a maintained native skill. The 14 that were generated
  adapters (`adopt-repo`, `advocate`, `arena`, `astra-review`, `automate-me`,
  `babysit-ci`, `claude-review`, `codex-review`, `dare`, `forge-repo-ui-skill`, `lab`,
  `optimize-context`, `session-hub`, `sync-starter`) no longer tell Codex to read the
  Claude workflow. Each is written for Codex: exposed agents with fresh context that
  fail closed, `update_plan` and direct questions instead of Claude-only tools,
  `~/.codex/sessions/` for `automate-me`, and the same-vendor disclosure when
  `codex-review` or `astra-review` runs from Codex. Supporting files for
  `forge-repo-ui-skill` and `session-hub` now sit beside their Codex skill. The Claude
  skills are unchanged, and a new skill without a native version still gets a generated
  adapter.

### Removed

- The `merge` skill leaves the template. Session-wide auto-merge is a personal
  authorization policy, not a repository one, so it now lives as a global skill in
  `~/.claude/skills/merge`. The kernel's squash-by-default and one-PR-per-unit rules
  are unchanged.

## [1.6.0] - 2026-09-19

### Changed

- `refine` gates edits on three checks before changing anything: the failure is
  attributable to an instruction, tool, or configuration; the causal link is stated from
  evidence; and the rule being changed was active in the failure. It also checks what the
  agent saw and remembered before blaming instructions. Informed by ModularRSI's
  failure-mode checklist, in original wording.
- Evidence workflows package compact reports and comparable before/after presentation.
  Design, planning and review workflows add selective shared-code refactoring guidance
  for Claude and Codex, with standalone resources and existing authorization preserved.

## [1.5.0] - 2026-09-14

### Changed

- Skill authoring now starts with `addskill`; `writing-skills` discovery is retired
  with authoring resources and licenses preserved. Caveman includes Unslop, with
  explicit prose and code cleanup retained after standalone Unslop retirement.
- Claude and Codex workflows align evidence, independent review, authorization,
  runtime discovery and selective native propagation. Claude gains `perf-loop`.
- Capability coverage, resources, ownership and retirement now have a manifest
  and regression checks. Older disabled retirement entries remain compatible;
  startup and contributor guidance follow the consolidated routes.
- Existing projects receive explicit retirement migration steps, a native Codex
  drift reminder, and optional-settings compatibility in copy and README tooling.

## [1.4.0] - 2026-09-07

### Changed

- `writing` skill: pattern 31 carries the Latinate-dress-up trap table
  from Corewise.Academy `plain-words` (prohibition → ban, verbatim →
  word-for-word, and so on) plus the what-never-changes list; the
  plain-words rule in SKILL.md names the swaps. Pattern 5 labels its
  After text as citing a source the writer already had, so the example
  no longer reads as permission to invent one.
- Codex planning, review, authorization, and recovery workflows have clearer scope and
  verification rules. `addskill` and `fable-mode` now have native bodies registered in
  `.agents/skill-modes.json`. Claude workflows and existing disabled choices are preserved.
- A read-only copy checker detects drift in explicitly selected personal skill roots;
  maintenance documentation covers backup, reconciliation, and discovery checks.

## [1.3.0] - 2026-09-04

### Added

- `writing` skill: one skill for text that leaves the session (docs,
  READMEs, site and UI copy, emails) and for editing or auditing a draft
  for AI tells. Adds the rhetoric patterns from petergyang/no-ai-slop
  (throat-clearing openers, faux-insight setups, colon reveals, kickers)
  and its edit-mode restraint (minimum effective edit, keep real hedges).

### Changed

- `CLAUDE.md`, `caveman`, `session-start.sh`: the always-on core-tells
  digest now points at `writing/patterns.md` instead of the removed
  `unslop` skill.

### Removed

- `humanizer`, `purposeful-writing`, `unslop` skills and the
  `bootstrap/machine/home-claude/skills/writing` copy, folded into
  `writing`. The always-on digest in `CLAUDE.md` and `caveman` is
  unchanged.

## [1.2.1] - 2026-08-29

### Added

- `scripts/lib/launch-chrome.mjs`: headed Chrome launcher that puts the
  window on a display the operator is not using and hands the keyboard
  back, so the real-GPU browser rule stops interrupting them.
- `refine` skill: post-task pass that mines the session for friction and
  commits the smallest edit that prevents a repeat (concept port of
  prime-agent's Continual Harness).
- `long-horizon` skill: Manager/Executor/Auditor rounds with audit-gated
  durable state for tasks bigger than one context window (concept port of
  AMAP-ML's LongHorizon-Harness).

### Changed

- `README.md`: the safety model section became "what's different here", the
  template's differentiators; the safety rules moved to `CONTRIBUTING.md`
  beside the PR checklist that enforces them.

## [1.2.0] - 2026-07-25

### Changed

- Renamed the project to **Harness Firmware**. The name describes what the
  layer configures: the agent harness (Claude Code, Codex), not a model. The
  repository URL is unchanged. Machine identifiers (plugin `name`, skill
  namespaces) are unchanged so existing installs keep working.
- Restructured `README.md` around what the layer is, how to install it, and
  what it costs to keep loaded.
- `/init-project` now asks which prose mode a project wants instead of assuming
  silently. `caveman ultra` remains the inherited default; `lite`, `full`, and
  `normal` are one answer away, and `README.md` documents changing it later.
  The skill also offers a minimal skill preset for projects that want a small
  always-loaded surface.

### Added

- POSIX bootstrap script, so setup works from a plain shell without PowerShell.
- `doctor.mjs`, a preflight check for a checkout: the SessionStart hook is
  wired, skill frontmatter parses, generated Codex adapters are in sync, the
  reference library is complete, plugin manifests parse, no `FILL IN` markers
  survived, and the always-loaded context weight is reported.
- Community files: `CHANGELOG.md`, `CONTRIBUTING.md`, and GitHub issue
  templates for bug reports and skill proposals.

### Fixed

- Frontmatter parsers in `sync-codex-skills.mjs` and `test-codex-contract.mjs`
  did not recognize `>-` block scalars, which made the `perf` skill
  undiscoverable in Codex and hid its description-length violation from CI.
  Both parsers are fixed and the `perf` description now fits the 240-char
  contract limit.

## [1.1.3]

### Fixed

- `/sync-starter` guards the spawn-critical surface (`bootstrap/`,
  `.claude/hooks/`, `settings.json`) from direct-to-main commits and ships the
  post-squash branch re-sync fix to plugin installs.

## [1.1.2]

### Added

- `perf` skill: a measurement rig for web performance work, so changes to
  bundling, preload hints, and lazy loading get measured instead of assumed.
- Steering levers adopted from `mattpocock/skills` across the core skills.
- PASS/FAIL verdict step in the `writing` skill.
- The global `writing` skill is now tracked by the home-claude bootstrap.

### Fixed

- The `merge` skill re-syncs the session branch after each squash merge, so a
  commit pushed after a merge is no longer stranded off `main`.
- The bootstrap `writing` skill is ASCII-only, which unbreaks validation on
  `main`.
- Restored the squash-merge default and the one-open-PR reuse rule in the
  `merge` skill.

### Changed

- `CLAUDE.md` allows plan-mode popups (`ExitPlanMode`, `AskUserQuestion`).

## [1.1.0]

### Added

- Unified project generator for spawning a configured repo.
- Visual project creator UI (`new-claude-project-ui`).
- Codex hardening for spawned projects: `AGENTS.md` owns Codex runtime safety
  and tool translation, and generated adapters live in `.agents/skills/`.
- Pitfall entry: verify local preview servers before trusting them.

### Changed

- Trimmed the `CLAUDE.md` kernel down to cross-cutting rules; topical detail
  moved to `.claude/reference/`.
- Pointed template references at the renamed repository.

## [1.0.0]

### Added

- `fable-mode` skill for layered work with dependent steps and
  verification-sensitive handoff.
- `purposeful-writing` skill, folding in the best of `humanizer`.

### Fixed

- `addskill` lands a new skill on `main` via the merge flow instead of leaving
  it on a branch.

## [0.x]

Earlier history condensed: the initial kernel, the on-demand skill system,
committed project memory under `.claude/reference/`, session hooks, the Codex
skill sync scripts, and the first pass at context-weight accounting.
