# codex-fullreview: session-file evidence shapes and counting script

Mandatory read from `../SKILL.md` Step 4. The session file is `rollout-*-<id>.jsonl`, where `<id>` is the runner's `result.json` `threadId` (the same file as `evidence.rollout`). The runner writes no `run.log`; the commands pass the `result.json` path as an argument because Git Bash converts `/c/...` paths only in arguments.

In it:

- **Skill load**: set `MANAGER_SKILL` to the absolute path recorded in the manifest. The script identifies matching call IDs and whether results are present. Confirm the paired result returned that exact file's contents.
- **Spawn calls**: records with `"type":"response_item"` whose payload has `"type":"function_call"` and `"name":"spawn_agent"` (namespace `collaboration`); the `arguments` string holds `fork_turns`, `model`, and `reasoning_effort`. A call can fail, so calls are not sub-reviewers. Arguments that do not parse as JSON leave that call's settings unverified; the script reports them instead of crashing.
- **Spawned children**: other session files whose `session_meta` source carries `"thread_spawn":{"parent_thread_id":"<id>"`. Match that exact prefix: a bare `"parent_thread_id"` match also counts `guardian` sessions (`"subagent":{"other":"guardian"}`), which are not reviewers.
- **Completed reviewers**: corroborate the child's terminal assistant report with that report in the Manager's delivery records or a successful wait result. A spawn or status-only notification is insufficient. When either side is unavailable, report completion as unverified.

This format was confirmed on codex-cli 0.156.0: spawn calls and spawned children matched the shapes above, and the skill load appeared as a `custom_tool_call` exec read, with no injected block. Recheck it when the CLI version changes.

```bash
SID=$(node -p "require(process.argv[1]).threadId" "$RUN/codex/result.json")
MARKER=$(head -n 1 "$RUN/brief.md" 2>/dev/null)
node "$COUNTER" "$SID" "${CODEX_HOME:-$HOME/.codex}/sessions" "${MARKER:---no-brief}" "$MANAGER_SKILL"
```

`$COUNTER` comes from the same trusted source Step 1 chose for `$RUNNER`, never from the reviewed checkout (a reviewed change can edit it, and it runs with your permissions): default branch → `MSYS_NO_PATHCONV=1 git show origin/main:.claude/skills/codex-fullreview/scripts/count-evidence.mjs > "$RUN/count-evidence.mjs"` and use that file (empty or absent there → next source); installed skill outside the checkout → its `scripts/count-evidence.mjs`; user install → `~/.claude/skills/codex-fullreview/scripts/count-evidence.mjs`. Record the source in the metadata. The script takes its four arguments in that order from any shell (PowerShell, Python `subprocess`, Git Bash); with no brief pass `--no-brief`, never `""` (Windows PowerShell 5.1 drops an empty argument). Run it by path; never copy its code into a `node -e` string.
