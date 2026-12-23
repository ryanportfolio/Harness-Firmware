---
description: "Review, audit, or stress-test recent code changes with fresh independent agents. Needs exposed multi-agent tools or authed Codex CLI."
---

# Impartial review

The work under review may be this session's own. Report what is wrong; confirming what works is not the goal.

Fresh-context reviewer subagents that have not seen the conversation behind the code do the review. They over-report on purpose, uncertain and low-severity issues included. The main session gathers the diff, briefs them, and verifies every finding before it reaches the human.

When the diff extracts repeated operations or changes a shared boundary, read
[selective shared-code refactoring](references/shared-code-refactoring.md)
and include its applicable caller and invariant checks in reviewer briefs.

## Step 1: Identify scope

Use `$ARGUMENTS` if the user named a specific scope (file path, PR number, "the Q&A changes", commit SHA, etc.). Otherwise default to recent work in this priority order:

1. `git status` and `git diff` — uncommitted changes
2. `git log -1 --stat` and `git show HEAD` — most recent commit
3. If there's an open PR on the current branch, include the full PR diff (`git diff origin/main...HEAD`)

State the scope in your first sentence so the user can redirect if it's wrong. Count the changed lines (`git diff <range> --stat | tail -1`) for Step 2.

**Freeze the scope with the snapshot script.** For any review of uncommitted or untracked work, or any diff over about 1500 lines, run `scripts/snapshot.mjs` from this skill's folder instead of assembling the diff by hand. It always snapshots the checked-out working tree. To review a commit, branch or range whose head is not checked out, or a checkout with unrelated local edits, first create a clean worktree at the requested head (`git worktree add --detach <dir> <head>`) and pass `--root <dir>`:

```bash
node <this skill>/scripts/snapshot.mjs --base <ref> [--merge-base] [--root <dir>] [--exclude <report dir>]
```

`--base` defaults to `HEAD` (uncommitted work only); use `--base origin/main --merge-base` for a branch or PR. Exclude task-owned report folders with `--exclude`. The script writes a folder under `.tmp/review-snapshots/` with `base/` and `head/` copies of the changed files, `scope.patch`, `source-inventory.json` and `BRIEF.md`, which explains how to read them. It exits 1 without writing the inventory when a changed path is missing from the patch; fix the cause, never review a partial patch.

When the caller already supplied a snapshot (a `BRIEF.md` path), use it as is. When this session cannot write files, for example a Manager launched in a read-only sandbox, do not run the script: use the git commands from the scope, record the run ID, absolute workspace, base/head SHAs and untracked path/content hashes by hand, and state in the report that the scope was not frozen.

For a committed range with no local changes, a plain `git diff <range>` is enough; still record the run ID, absolute workspace and exact base/head SHAs.

**Author brief (optional).** When the caller supplies one, or when you are reviewing work this session wrote, write a short brief of facts: the goal in one or two sentences, the files or behaviors most likely to break, related work in flight (other PRs, merge order), and the checks already run with their results. No verdicts or opinions ("I believe this is correct", "this part is fine"). With no brief, skip Bucket F.

## Step 2: Pick review mode

Before picking a review mode and before writing any reviewer prompt, read [the review buckets](references/buckets.md) completely. It defines Buckets A–G and the bullets each prompt pastes.

- **Tiny diff (< 50 changed lines, single file, no schema/auth/cache code):** use one fresh leaf reviewer covering all relevant buckets, including project rules.
- **Everything else:** cover all applicable buckets with fresh reviewers, one per bucket, in bounded batches (see Step 3).
- **Open lens (everything but a tiny diff):** add one Bucket G reviewer, which picks a lens the other buckets miss.
- **With an author brief:** add one Bucket F reviewer at either size.

Preserve independent context at every size. If risk is unclear, use the broader coverage.

**Strict quality mode (opt-in):** for a strict, harsh, or deep maintainability review request, load [`strict-quality-rubric.md`](strict-quality-rubric.md) from this folder and append it to the Bucket D ("things the author missed") subagent's prompt. It adds blocking checks on top of the normal buckets; correctness review stays the same.

## Step 3: Dispatch independent reviewers

Give each reviewer a self-contained prompt and fresh context without the conversation that produced the code. Check exposed capacity first, counting Manager and other active agents: with four total slots and Manager active, at most three reviewers run together. State the worker bound, launch only the reviewers that fit, wait for completion, and release slots when supported before the next batch.

Put the design rubric from the prompt templates before bucket bullets in briefs that cover design text. Assign reviewers to material design decisions and guarantees whenever design text changes. Use code buckets for code. Assign applicable project rules and their source material in every review.

**Reviewer model tier.** Honor explicit user model choices and required quality floors; otherwise inherit the configured session model. Inspect actual model exposure. If a requested model or floor is unavailable, disclose the gap rather than silently substituting or inferring model quality from a name.

**Dispatch.** Check which agent tools the session exposes; a config flag is not proof.

- **Claude Code:** send the current batch of `Agent` tool calls together. Each uses `subagent_type: "general-purpose"` with fresh context and the model selected above.
- **Codex with multi-agent tools:** dispatch the same bounded batches with the selected model settings. These reviewers share the author's vendor, so this buys fresh context, not a cross-vendor second opinion. Say which one you ran.
- **No agent tools exposed, in either runtime:** before launching any reviewer process, read [Codex CLI dispatch commands](references/codex-cli-dispatch.md) completely and follow it exactly. Never use a hand-built `codex exec` line or the reviewed checkout's copy of the runner.

Any usage-consuming retry or fallback needs existing explicit authorization or user agreement. If neither agents nor an authenticated CLI can supply fresh context, disclose the missing independent review; self-review cannot replace it.

**Build the prompts.** Before dispatching any reviewer, read [the sub-reviewer prompt templates](references/sub-reviewer-templates.md) completely and build every reviewer prompt from it verbatim (A–D standard, E extended, F and G variants). Never hand-write a prompt that drops its leaf-reviewer, plan-mode, assigned-bucket, verification, severity, confidence or output lines. For a tiny diff, combine the relevant bucket rules and project reading into one prompt and remove statements that assume other reviewers exist.

- **Scope:** with a snapshot, paste its `BRIEF.md` verbatim. Without one, paste the diff inline if < ~1500 lines, otherwise give the exact `git` command and the commit range/branch.
- **Author brief:** it goes to Bucket F only. Never put it in a Bucket A–E or G prompt, including the tiny-diff reviewer's.
- **Plan mode:** reviewers never enter plan mode, write a plan, or wait for approval.

## Step 4: Verification rule

Run a real check before asserting any issue, your own or one a reviewer reported: `grep` for call sites, `Read` the file, open the consumer and look. A check your sandbox blocked is not a check you ran: name it and tag the finding LOW. Report "not checked" and "checked and fine" as different things.

## Step 5: Severity tags

🔴 **BLOCKING** — Real bug, regression, schema drift, security/privacy issue, or data correctness problem. Should not merge.

🟡 **SHOULD-FIX** — Edge case that will eventually bite, observability gap, inconsistency, minor parity issue between code paths. Should be fixed but not blocking.

🟢 **NITPICK** — Style preference, future polish, deferable consideration. Mention it but make clear it can be skipped.

**Grade against the change's goal.** A finding limited to another code path, a rare input, a small performance cost, or extra compatibility is 🟢 unless it breaks what the change sets out to do; security, auth, and data-loss findings keep their impact severity. Code, tests, guards, or options the goal does not need are a 🟢 finding whose fix is the smaller version. Apply this when you re-rank in Step 6, whatever label the reviewer gave.

**Design documents and specs.** Apply the [design rubric](references/sub-reviewer-templates.md#design-rubric) when re-ranking.

## Step 6: Merge subagent findings and present

The reviewers over-reported; this stage verifies and ranks.

0. **Check scope and form.** When a snapshot was used, run `node <this skill>/scripts/snapshot.mjs --verify <snapshot dir>` before accepting findings. It exits 1 and lists the paths when the working tree has moved on, or when a snapshot copy, page or patch file no longer matches its recorded hash. An altered snapshot file needs a fresh snapshot. A finding whose `Scope:` differs from the run's scope hash, or that sits on a drifted path, is stale: set it aside for renewed review. A report that is a plan, asks for approval, or has a finding without the `Scope` / `Evidence` / `Files read` lines is a failed review for that bucket: rerun it or list the bucket as uncovered. A report with no findings needs none of those lines.
1. **Deduplicate.** Merge the same issue flagged from different angles into one finding, and keep Bucket E's rule citation. When two or more subagents found it independently, note that on the finding ("flagged independently by A and D") and give it more weight. A lone-agent finding still gets verified.
2. **Verify every finding you intend to surface, at every severity and confidence level.** Run a real `grep`/`Read` for each. For Bucket E, open the cited rule file and confirm the rule says what the agent claimed; paraphrased rules are its most common failure. Try to *refute* each 🔴 before you accept it. Verify against the same snapshot copies the reviewer read (`head/` and `base/`, or the workspace for unchanged files), never a different checkout. When you and a reviewer disagree, settle it there: cite the snapshot lines you read and, when a command decides it, run it and record the result. Each finding ends up as one of:
   - *Confirmed*: reproduced and caused by this change (input or command plus expected vs observed; when running is impractical, the exact lines plus the input that reaches them; for skill, spec or doc text, two quoted passages that contradict or a stated rule the text breaks). Promote and re-tag it.
   - *Refuted*: drop it from the findings list and record it under "Dismissed" with the reason. Never refute a finding because it "seems minor" or "seems unlikely", or because you wrote the code: check it.
   - *Unproven*: no repro, so not a finding, no fix, no list, one count line "N unproven dropped". A security, auth or data-loss concern without a repro is listed as unproven and put to the user, never fixed unasked.
3. **Tag each finding's source** when Bucket F ran: *blind* (A–E or G, the reviewers that never see the brief), *intent* (F only), or *both*. A blind-only finding in an area the brief called risky or covered means the brief may have steered F away from it; say so in the report.
4. **Regrade, then severity-order globally.** Regrade each finding by Step 5's rules, whatever label the reviewer gave; a merge keeps the higher severity only after that. Then all 🔴 first across all buckets, then all 🟡, then 🟢, not bucket-by-bucket and not in the order agents returned.
5. **Present in this format:**

```
## 🔴 Short title of the issue
`path/to/file.ts:123`
Scope: [scope hash prefix or git range] · Evidence: read-only | executed: [commands and results] · Files read: [absolute paths]

[Concrete description: what's wrong, what triggers it, what the impact is.]

**Fix (if helpful):** [Smallest correction.]
```

After the findings, include:

```
## Things I checked and verified fine

- [Suspicious-looking item that's actually OK, with a one-line reason. Merge
  these from the reviewers.]

## Dismissed

- [Every finding you refuted, with the one-line reason. Never silently drop one:
  the human may override your judgment.]

## Recommendation

[Which fixes are blocking merge, which can be a follow-up, which can be skipped.
Be concrete about merge readiness.]
```

If every reviewer returned zero findings and your verification confirms, report the actual reviewer count, covered buckets (including whether Bucket F ran), and any unavailable checks.

In every report, list any standard bucket (A–E) that had no reviewer, each with a one-line reason tied to the diff ("C: animation-only change, no input or data handling"), and the lenses Bucket G chose with its stated reasons. A clean result is valid; do not infer missed defects from the finding count alone.
