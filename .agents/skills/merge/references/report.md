# Report (end of each PR)

Per PR:

- Lead (Codex or Neon).
- Self-review: usable areas (N of 3; uncovered area + why, or "skipped: no agent tools"); Codex lead's `Gemini:` line (ran / backup account / skipped + error / failed + reason); kept packet path if any.
- Each Codex review: head it saw, observed model; same-vendor note if Codex lead, cross-vendor if Neon lead.
- Each Opus round: source attribution as review skill presents it (Claude reviewed <Codex|Gemini>-written code), which skill ran.
- Every step: confirmed findings (severity + 1 line), fix commit SHA or "0 confirmed", unproven count, waivers + reasons. CI result.
- Last line: `merged <PR URL> at <head SHA>`, or `blocked` + open items.

After merges land (each time no PR in flight is still pending), close w/ **ELI5 recap**: super-short bullets, plain words a 5-year-old gets, no jargon/SHAs/skill names, not caveman. One bullet per merged PR = what it's for; one bullet = what session did overall.
