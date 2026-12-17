# Current records

Use UTF-8 under the absolute run directory. The lead alone writes the two current files. Reserve space for recovery even when the run grows.

- `OWNER.md` (4 KiB maximum). First line is `active RUN LEAD UUID` with space-free identifiers. Other statuses are `paused`, `stopped`, `revoked`, `done`. Use the creation UUID or `-` without a timer. Keep environment, project, saved task ID, mode, cadence, scope, grants, exclusions, reserved actions, budget, expiry and exact stop/resume conditions. Preserve the original grant and effective amendments. Cite dated user words and source IDs, including the latest amendment. Change only on authority, binding or status changes. Keep one effective value per rule.
- `STATE.md` (8 KiB including generated header, aim for 4). Replace the snapshot. Lead with goal, acceptance, latest verified outcome and remaining gap. Give next decision, why it beats the alternative and what evidence would change or end it. Include UTC time, last user message checked, cycle, phase, revision, paths, limitations, evidence pointers, checks and timer verification. Include active worker links/IDs, owners, integrator, jobs, reservations, shared resource conflicts, blockers, dependencies and wake paths. Finish with exact working directory, commands, completion signal, safe restart point, next direction and fallback. Use explicit "none" for absent jobs or blockers.

## Every wake and compaction

1. Check latest user instructions and stops first. Compare the running thread, run and creation UUID independently. For an independently confirmed [earlier five-file run](#earlier-five-file-runs), follow its original recovery protocol instead of the two-file read. Use the [helper](../scripts/checkpoint.py) from this skill's scripts directory. On Windows use `py -3 -X utf8` for Python 3.10+.

   ```text
   python checkpoint.py read DIR RUN LEAD UUID
   ```

2. Require success before work. Compare user messages since the saved source, checking scope, stops and cadence. Verify any [timer by saved ID](t3.md), expiry, budget and ownership. A newer user decision supersedes conflicting older terms only. Apply restrictions immediately. For changed terms update OWNER first, then reconcile STATE. Never infer resume from silence or a timer. On a halt follow shutdown even if STATE is unreadable. Never mutate another lead's records or timer.
3. Check phase against current revision, artifact completion markers, live writers, reservations and pending dispatch IDs. Verify apparent stalls. A stale timestamp alone proves nothing. Resolve ambiguous launches before retrying. If resuming after reassessment, use a verified boundary with compatible inputs. Preserve partial results separately if inputs changed.
4. Fetch only missing evidence for the next decision. Follow an exact path, changed worker section or search by round, decision ID or revision. Start with a few hits and a small line range, e.g. `rg -n -F -m 2 --max-columns 240 "round-33" DIR/archive | Select-Object -First 5`. Skip whole histories, transcripts, unchanged runbooks and journals. History supplies evidence only. Local rotation cannot clear host conversation history.
5. [Reassess direction](../SKILL.md#choose-the-next-action) before continuing. Preserve verified work, explicit commitments and meaningful in-flight progress. On unchanged waits, keep the wake path and yield quietly.

## Checkpoint and clean up

At each checkpoint, fold changed facts into the current snapshot. Record intended dispatch and recovery ID before launch, then reconcile actual IDs and results. Move completed detail out of the read path. Keep a dated decision file for consequential choices with question, grant, alternatives, objections, rationale, downside, rollback and follow-up. Link detailed procedures, team assignments and topic notes only where needed. Prefer new dated files over growing logs.

For legacy or oversized records, reconcile effective instructions from dated user sources and live evidence first. Extract still-open work and references before rotating. Leave append-only records intact as searchable history and start a fresh segment. Rotate replaceable runbooks, priorities and journals to short pointers or current sections. Respect other writers and retention rules.

```text
python checkpoint.py save DIR NAME OLD_SHA OWNER_SHA DRAFT
```

Use a separate private UTF-8 draft without the generated STATE header. NAME is a top-level Markdown filename. Use hashes from the reviewed read or `Get-FileHash` (SHA-256), `-` for absent files. For OWNER supply its old hash twice. Use its new hash for STATE. The helper binds STATE to those exact authority bytes.

The helper stages exclusively, copies the complete original to a dated, hashed Markdown file under `archive/`, verifies bytes, checks for concurrent edits, replaces atomically and reads back. Verify the pair again and check that open work and evidence links survived. An inactive OWNER deliberately stops `read` before STATE. Confirm its status and the saved file hashes separately. For other paths use equivalent verified rotation. Never truncate, prune history or overwrite a failed backup.

## Earlier five-file runs

Never convert a live run on a scheduled wake. For a confirmed legacy run, honor its original saved prompt, ownership and stops. If identity, format or authority is uncertain, hold. Never treat a failed current read as evidence of a legacy run.

Only the confirmed lead may migrate during an authorized interactive handoff with no live writers or pending dispatch. If the saved prompt requires the old layout, defer migration until the prompt is retired or separately updated with authorization. Verify dated grants, amendments, stop state, timer binding and original records first. Preserve the five originals with verified hashes. Map authority and binding to OWNER, current BUILD goals and TEAM assignments to STATE, and link DECISIONS and supporting evidence only as needed. Preserve status, unresolved work and required approvals. Use the helper to save OWNER then STATE. Verify both hashes and the active pair, or confirm inactive status separately. Never change an existing schedule or prompt as part of conversion.

## Hold and repair

Missing, oversized, inconsistent, interrupted or stale records block dispatch. Report the specific gap. Only the confirmed lead may repair. Check for a live writer before touching `.checkpoint`. Preserve any abandoned stage separately after comparing it with the current files, dated sources and verified archives. Treat a pending stop as binding. Verify archived bytes against the filename hash before recovery. Rebuild from the latest corroborated evidence, check newer user decisions again and validate the pair. Never restore permission from an old copy. If authority, ownership or the saved ID remains uncertain, stay idle and report it. The helper checks files only. It cannot verify live grants, external jobs or scheduler state.
