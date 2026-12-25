# add — Step 2.0b: removal epic for a retire record

Read before Step 1 when the request names the record (`removal epic for CR-…`), and at Step 2.0b when a description asks to take out something the product does. Step numbers with no skill name are add's: in `${CLAUDE_PLUGIN_ROOT}/skills/add/SKILL.md`, except Step 2.0b (`REMOVAL_EPICS.md`), Step 2.0c (`ADOPT.md`), Step 2.0d (`TASK_EPICS.md`) and Step 6's template with its conditional lines (`SPEC_TEMPLATE.md`), all beside it. `states` and `check` are the lifecycle reports Step 1 item 4 loads.

---

### 2.0b: Removal epic for a retire record

A request of the form `removal epic for CR-XXXXXXX` (optionally followed by `: <title>` —
`capture-requirements` Step 7.1 dispatches exactly this), or a description asking to plan the
removal of something a retire record names, is a **removal epic**. A retire record with
`removal = "code"` means the code still does what the retired requirements described; the
removal epic takes it out.

0. **No CR-ID given** (a plain-language removal request): find its retire record with
   `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" search <word or "phrase">…` (exit 1 means it found
   some; use only the `retire` rows that are about this behavior), and look through the records of
   `check`'s `removal-missing` findings too, since `search` matches whole words only. One match → use it, and item 1's
   stops apply (it may already have a removal epic); several → ask which. With none, take the first
   that fits:
   - The description asks for new behavior and only sounds like a removal ("remove duplicates on
     import"): a normal epic, continue at 2.1.
   - Live requirements state the behavior: stop with one `<TOR> — <title> still requires this.` line
     each, then `Retire them first: /peak-workflow:capture-requirements <TOR> <TOR>… retire — <why>.
     It then says how the removal is planned.`
   - A live requirement already says what must be true once it is gone: a normal epic over that
     requirement, continue at 2.1 (Step 2.2 handles one another epic owns).
   - A user or another system can observe it: stop with `No requirement
     covers this. First capture what must be true once it is gone (for example "a request for the
     old export is answered with HTTP 410") with /peak-workflow:capture-requirements on a docs/ branch,
     then plan it there with /peak-workflow:add <description> (no plan yet: /peak-workflow:plan-project).`
   - Nobody can observe it (dead code, an unused script): a task epic, Step 2.0d.
1. Read the record (`docs/requirements/changes/*-<7 chars after "CR-">.toml`) and stop, in this
   order, with the matching message (when `$ARGUMENTS` names the ID, do this right after loading
   `states` and `check`, before the rest of Step 1):
   - No such file: `<CR-ID> is not a Change Record in docs/requirements/changes/. Check the ID
     with /peak-workflow:status.`
   - A `supersede` record: `<CR-ID> is a supersede record — nothing to remove. Plan its
     successor(s) <IDs> with /peak-workflow:add <description> (no plan yet: /peak-workflow:plan-project).`
   - Any other kind but `retire`: `<CR-ID> is a <kind> record — only a retire record gets a
     removal epic.`
   - `removal = "none"`: `<CR-ID> retired <TOR-IDs> with nothing left in the code — no removal
     epic is needed.`
   - `removal = "tests"`: `<CR-ID> retired <TOR-IDs>; only tests still cite them. Clear those with
     /peak-workflow:quick-fix Clear the citations of <TOR-IDs> retired by <CR-ID>.`
   - Its `states` row (any retired ID) lists `removal_epics`: `<CR-ID> already has a removal
     epic: <id> (<slug>) — <Name> (<status>). A record gets one removal epic.` (Name and slug from
     the phase index and spec filename, status from the sidecar.) When the request also matches
     a live requirement that states a removal, add: `<TOR> — <title> only states a removal:
     /peak-workflow:capture-requirements <TOR> reword as a guard: <what must stay true>.`
2. Find the code still doing it: `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep <the
   record's retired IDs>` lists the tests and source citing them (exit 1 means citations were
   found — expected here); add the source paths those tests exercise, found in Step 5.
3. **Guard requirements** are its only possible anchors: live, unassigned requirements that state
   what must stay true once the code is gone (for example "The service shall answer a CSV export
   request with HTTP 410 and a message naming the export API"). Find candidates by matching the
   record's `keywords` and `title` against unassigned titles in `states`. Offer them in Step
   2.2's table — zero is a valid answer. **Never** anchor a requirement satisfied only by code
   being absent ("shall be removed", "shall remove X", "X does not exist"): it is dead the day it
   passes. If one exists, leave it out, list it in the Step 8 trace as `N/A — deferred: states a
   removal; reword as a guard` and in the Step 9 summary as **Left out**, and recommend
   `/peak-workflow:capture-requirements <TOR-ID> reword as a guard: <what must stay true>`. This skill never writes requirements.
4. Continue at Step 2.2 with the guard candidates, then Steps 3–9. The Name is "Remove <what the
   record retired>". Its phase is the one whose capability it removes when that phase still has
   unfinished epics, otherwise the last phase with unfinished epics (none: the last phase). The spec gets the
   `## Removal` section and the sidecar the `retires:` line (Steps 6 and 7). Skip the
   whole-capability check; code a guard needs that another epic owns (a server to answer 404), and each not-yet-Complete epic
   that owns code `sweep` listed, is a dependency (Step 3). A removal epic has no `## Screens` section and no Design note — a
   screen its retired requirement named stays with the epic that owns it.
