---
name: pause
description: |
  Pauses current epic implementation and saves progress to a handoff file.
  Use when stopping mid-epic before the session ends.
  Triggers on: "pause epic", "stop epic", "save progress",
  "I need to stop for today", "save my progress", "I'm done for now",
  "let's pick this up later".
  Note: If the user says "I'm done with epic N", check whether they mean pause (stopping mid-work) or wrapup (finished implementation). If every TOR in the epic's Requirements Anchors already shows PASS or CANNOT VERIFY in its implemented handoff, suggest /peak-workflow:wrapup-epic instead.
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/pause/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are pausing the current epic implementation session. This preserves context so the next session can resume exactly where you left off.

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

---

Follow these steps exactly:

## Step 1: Identify Current Epic

Run `git branch --show-current`. The epic you are pausing is the one this branch implements:
the branch must be `feature/epic-<id>-<short-name>` and that epic's sidecar
(`docs/implementation-plan/status/epic-<id>.md`, the working-tree copy: start-epic's In Progress edit stays uncommitted until the epic's commit) must say
`status: In Progress`. Otherwise stop and write nothing: *"Nothing to pause — no epic is in
progress on this branch (<branch>). /peak-workflow:pause runs on the epic's feature branch."* The epic ID is the filename stem after stripping `epic-` and `.md` (e.g., `status/epic-a3f2K7p.md` → ID `a3f2K7p`).

Open the epic spec file (`docs/implementation-plan/phase-*/epic-<id>-*.md`) and parse its header for a `**Source:** Issue #<N>` line. If present, capture the integer `<N>` as the **source issue number** for the Step 5 commit trailer. If no `Source:` line exists, the source issue number is unknown — skip the trailer later.

### Disambiguation Check

Before proceeding with the pause, read the epic spec file and check its **Requirements Anchors**
table. Check the implementation handoff file (`session-handoffs/epic-<id>-implemented.md`) if
it exists — look at its "TOR Coverage" section. If ALL TOR IDs (TOR: Tool Operational Requirement, a term from RTCA DO-330) in the Requirements Anchors
table show PASS or CANNOT VERIFY in the TOR Coverage section, the epic may be ready for wrapup:

> All TOR requirements for Epic <id> appear to be implemented (all show PASS or CANNOT VERIFY
> in the implemented handoff). This looks like it might be ready for independent verification
> rather than a pause.
> Would you like to run `/peak-workflow:wrapup-epic <id>` instead, or do you still want to pause?

If no implemented handoff exists yet, use test-file presence for the TOR IDs as a heuristic.
When in doubt, defer to the user.

A **removal epic** (its sidecar has a `retires:` line, its spec a `## Removal` section) may have
no anchors at all. Its removal part is done only when
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep <the Removal section's retired IDs>`
reports nothing (exit 0) — check that as well, and never read an empty anchors table as "all
done".

A **task epic** (its sidecar has `kind: task`, its spec a `## Done When` section) has no anchors
either: it is done only when every Done When item is met, and a **platform check** (also
`platform:` and `checks:` lines) only when every requirement `tor-lifecycle checks <id>` lists has
been run on its system. Never read its empty anchors table as "all done".

If the user confirms they want to pause anyway, proceed with Step 2.

## Step 2: Capture Progress

List the plan's steps, each done, in progress or not started, from what this session did, the
branch's commits (`git log --oneline <base-branch>..HEAD`, `<base-branch>` being `develop` if it
exists, else `main`, else `master`) and its uncommitted changes (`git status --short`). When the
plan's text is no longer in this conversation (it was compacted), read it from the newest file in
`~/.claude/plans/` that names the branch (`ls -t ~/.claude/plans/*.md | xargs grep -l
'feature/epic-<id>' 2>/dev/null | head -1`). Each middle step names the TORs it implements: sort
those TORs into the snapshot's Completed / In Progress / Not Started lists (a TOR named by several
steps is Completed only when all of them are done, In Progress when any has started). This is the progress
snapshot. Use no task tool and edit no plan file.

## Step 3: Write Handoff File

Create a handoff file at `docs/implementation-plan/session-handoffs/epic-<id>-paused.md` with this structure:

```markdown
# Epic <id>: [Name] — Session Handoff (Paused)

**Paused:** [today's date]
**Reason:** [user-provided or "end of session"]

## Progress Snapshot

### TOR IDs Completed
- [List TOR IDs whose Given/When/Then is fully implemented and tested]

### TOR IDs In Progress
- [List TOR IDs partially implemented — describe what's done and what remains]

### TOR IDs Not Started
- [List TOR IDs not yet touched]

[Removal epic only:]
### Removal
- [N] citations of the retired IDs remain (`tor-lifecycle sweep <retired IDs>`); code paths still to delete: [list]

[Task epic only:]
### Done When
- [Each Done When item: met (with its evidence) / not yet — what remains]

[Platform check only:]
### Platform check on <platform>
- [Each checked requirement: run here and passing / fixed here / still differs — what differs / not run yet]

## Files Created/Modified So Far

[List files with brief description of their state]

## Key Decisions Made So Far

[Any design choices made during this partial session]

## Resume Instructions

When resuming this epic, start by:
1. Reading this handoff file
2. Reading the epic spec: `docs/implementation-plan/phase-*/epic-<id>-*.md`
3. The next plan step to work on is: **[its title and TOR IDs, not its number — the resumed plan is numbered anew — and what remains of it]**
4. [Any specific context needed to pick up where you left off]

## Open Questions / Blockers

[Any unresolved issues that may need attention before resuming]
```

## Step 4: Update Status Sidecar

Update `docs/implementation-plan/status/epic-<id>.md`:
1. Change `status: In Progress` to `status: Paused`
2. Change `handoff: —` to `handoff: session-handoffs/epic-<id>-paused.md`

Then locate the epic spec file (`docs/implementation-plan/phase-*/epic-<id>-*.md` — already
opened in Step 1) and rewrite its `**Status:**` header line to `**Status:** Paused` (no date),
so the spec stays in sync with the sidecar.

## Step 5: Commit

**Ask the user if they'd like to commit** all changes made during this session (implementation work + handoff file + sidecar and spec Status line). If the user confirms:

1. Stage all files created or modified during this epic session, including the updated status sidecar and the updated epic spec file (use specific file paths, not `git add -A`)
2. Use the commit message format: `wip(epic-<id>): pause — <brief summary of progress so far>`
3. When a **source issue number** was captured in Step 1, append a blank line then `Refs #<N>` as a trailer to the commit body. `Refs` links the commit to the issue **without closing it** — appropriate for work-in-progress:
   ```
   wip(epic-<id>): pause — <brief summary of progress so far>

   Refs #<N>
   ```
   If no source issue is known, omit the trailer.

Do NOT push to the remote — leave that for the user to decide.

## Step 6: Confirm to User

Tell the user:
> Epic <id> has been paused and committed [the user declined the commit: "paused; its changes are not committed yet"]. To resume, start a new session and run:
> `/peak-workflow:start-epic <id>`
> 
> The start command will automatically read the pause handoff and pick up where you left off.
