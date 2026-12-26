# plan-project — Step 3C: removal epics and task epics

Read at Step 3C, when its stub in `SKILL.md` says. Step numbers with no skill name are plan-project's: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md`, except Step 3B (`BROWNFIELD.md`), Step 3C (`REMOVAL_AND_TASK_EPICS.md`), Steps 5.2–5.4 (`PLAN_FILES.md`) and Step 8.2 (`SUMMARY_TEMPLATE.md`), all beside it, and 3A.1's build rules, in `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`. `states` and `check` are the lifecycle reports Step 1 item 4b loads; `screens_present` is Step 1 item 6's flag (true when `docs/product-vision-planning/ux/screens.md` exists).

---

## Step 3C: Removal Epics (Both Modes)

A retire record with `removal = "code"` means the behavior is still in the code. Each such record
needs exactly one **removal epic** — an epic whose sidecar carries `retires: <CR-ID>`. `check`
reports every record that has none as an F finding with `kind: removal-missing`
(`detail.record` is the CR-ID). For each:

1. Read the record (`docs/requirements/changes/*-<7 chars after "CR-">.toml`): its `title`,
   `reason`, retired IDs (`changes[].tor`), and their verbatim `text`.
2. Find the code still doing it: `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep <retired
   IDs>` lists the tests and source citing them (exit 1 means citations were found — expected
   here); add the source paths those tests exercise.
3. Pick its **guard requirements**: live, unassigned requirements that state what must be true
   permanently once the code is gone (for example "The service shall answer a CSV export request
   with HTTP 410 and a message naming the export API"). Zero is fine. **Never** a requirement
   satisfied only by code being absent ("shall be removed", "shall remove X", "X does not exist")
   — it is dead the day it passes. If such a TOR exists,
   leave it out and recommend rewording it as a guard with `/peak-workflow:capture-requirements
   <TOR-ID> reword as a guard: <what must stay true>`; its Step 6 row reads `N/A — deferred: states a removal; reword as a guard (Step 3C)`.
   This skill never writes requirements.
4. Propose the epic: name "Remove <what the record retired>", the retired behavior in the
   Description, a `## Removal` section (Step 5.2), the guard requirements as its anchors, and
   dependencies on not-yet-Complete epics that own the code `sweep` listed, plus any order the
   changelog's Priority Signal asks for (for example "after the tax epic"). Place it in the
   phase whose capability it removes when that phase still has unfinished epics, otherwise in the
   last phase with unfinished epics.

A record whose removal epic already exists (any status) needs nothing here. Retire records with
`removal = "none"` never get an epic.

**Task epics.** Epics are formed from TOR IDs, so work with no requirement of its own — a build
pipeline, a toolchain upgrade, re-running finished epics on another operating system — is planned
here only when the user names it (now, or in Step 4's rounds) or Step 3B.3 sends a change of stack's skeleton here. Plan it as `/peak-workflow:add`
Step 2.0d (`${CLAUDE_PLUGIN_ROOT}/skills/add/TASK_EPICS.md`, items 1–4; the step numbers they continue at are
add's — here a requirement item 1 finds is planned as an ordinary epic, the ID is 3A.3's, and Steps 4–5
present and write the epic) describes: it changes nothing a user or another system can observe (otherwise it needs
a requirement first), its spec gets a `## Done When` checklist, its sidecar `kind: task`, and a
**platform check** adds `platform:` and `checks:` naming epics or TOR IDs that are Complete. A
platform check of epics this plan creates cannot be planned yet: say so, and name
`/peak-workflow:add platform check <system> — <epic IDs>` as the step to run once they are
Complete.

Proceed to Step 4.
