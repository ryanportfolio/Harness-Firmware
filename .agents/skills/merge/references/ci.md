# CI (Step 5), full rules

Inspect **all PR checks**: `gh pr checks <number> --json name,bucket,state,workflow,link`. Pending → bounded wait. Failed → diagnose, fix in scope; CI fix moves head → back through a rerun round, same budget. Verify expected workflows actually ran; don't trust branch protection or `MERGEABLE` alone. Absent/skipped/unavailable required check ≠ pass: explain, hold merge unless repo's established verification contract allows. No-CI repo → local verification contract, report that limit. Never admin-bypass checks.
