# Codex + Opus review runs (Steps 3-4), full rules

## Step 3: Codex review

Runs on the head Step 2 left, then on every head move before an Opus rerun (Step 4 **Reruns**). Follow `$codex-review` in full, scope = PR branch diff from `git merge-base origin/<target> <head>` to head (target = the PR's base, also when it isn't the default branch). Pass those resolved base and head SHAs into its prompt and `--expect-diff`, overriding its default-branch scope, and count the run only if its verified scope matches them. Skip its present-to-user step: lead triages per Review rules. Fixed head goes to the next Opus round. Codex runs don't count toward the Opus rerun cap. Counts only with verified scope identity (per its evidence step); check before any Opus run. Unverified, fails after its retry, or can't start → stop before merging, report (no Codex = no merge).

## Step 4: Opus rounds

Each round: `git fetch origin <target>`, scope = full PR branch diff from `git merge-base origin/<target> <head>` to current head SHA; state that base in each review's scope. Opus review skills have no automatic retry: failed, empty, or incomplete run → keep verified findings, stop loop, report whether inference started, ask.

**Round 1: `$opus-fullreview`.** 1 run, full PR diff. Counts only when its evidence verifies the impartial-review skill read, scope identity, and ≥1 sub-reviewer completed (final report delivered, not just started). "Completion/count unverified" does not count. Else keep verified findings, stop, ask.

**Reruns: `$opus-review`** (or `$claude-review` with Opus per Requirements). After any round that pushed a commit, and after any other head move (CI fix, base merge, outside commit) → Step 3 on the new head, then 1 Opus rerun, full PR diff at the head Step 3 left, not just fix delta. Counts only when completed with verified scope identity; fallback without that evidence → doesn't count, stop, ask.
