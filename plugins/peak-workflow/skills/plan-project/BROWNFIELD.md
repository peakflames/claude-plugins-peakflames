# plan-project — Step 3B: Brownfield delta derivation

Read at Step 3B, when Step 2 detects Brownfield. Step numbers with no skill name are plan-project's: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md`, except Step 3B (`BROWNFIELD.md`), Step 3C (`REMOVAL_AND_TASK_EPICS.md`), Steps 5.2–5.4 (`PLAN_FILES.md`) and Step 8.2 (`SUMMARY_TEMPLATE.md`), all beside it, and 3A.1's build rules, in `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`. `states` and `check` are the lifecycle reports Step 1 item 4b loads; `screens_present` is Step 1 item 6's flag (true when `docs/product-vision-planning/ux/screens.md` exists).

---

## Step 3B: Brownfield — Delta Derivation

### 3B.1: Load the Delta

**Primary source — unprocessed discovery changelog:**
```bash
find docs/product-vision-planning/changelogs -name 'discovery-changelog-*.md' 2>/dev/null
```

- **Exactly one unprocessed changelog:** Read it. The "New Capabilities Identified" section is
  the primary input. "Priority Signal" guides epic ordering. Remember this path for Step 5.4.
- **None unprocessed, but this branch archived one.** `capture-requirements` (Step 6) archives
  the changelog it consumed before this skill runs on the same `docs/` branch. List the
  changelogs that are new since the branch started (`<base>`: `develop` > `main` > `master`):
  ```bash
  mb=$(git merge-base <base> HEAD)
  for f in docs/product-vision-planning/changelogs/discovery-changelog-*.md.processed; do
    [ -e "$f" ] && ! git cat-file -e "$mb:$f" 2>/dev/null && echo "$f"
  done
  ```
  Read the newest one listed the same way — its "Priority Signal" orders the epics — and treat
  the unassigned rows of `states` as the delta. It is already archived; Step 5.4 skips it.
- **Two or more unprocessed changelogs:** STOP. Inform the user:
  > Found {N} unprocessed discovery changelogs: {list filenames}
  >
  > Reconcile before continuing — delete superseded ones, or merge their "New Capabilities
  > Identified" sections into a single changelog and delete the others. Then re-run
  > `/peak-workflow:plan-project`.
- **No changelog at all:** the delta is the unassigned rows of `states` (Step 1 item 4b). Note
  in the Step 8 summary that no changelog handoff was found and TOR-delta analysis was used
  instead.

### 3B.2: Map TOR Deltas Against Existing Plan

The unplanned TOR IDs are the unassigned rows of `states` (Step 1 item 4b). Read all existing
epic specs to understand what has already been planned.

**First, each Not Started epic that waits for a decision** (its Requirements Anchors say `None — waiting
for a decision`, or, planned by an older plugin version, are empty while its Description cites the
decision) that `docs/design-notes.md` now records as settled. Collect the TORs that come from the
decision: the unplanned ones, and any that capture-requirements put in another Not Started epic in place
of one it superseded.
- One or more → they go to the waiting epic (out of the other epic's spec and sidecar, when that epic
  keeps at least one TOR; otherwise leave them there). The anchors table and blockquote (5.2) replace the
  waiting text, and its Description and Key Components are rewritten for the decision as made, the
  Description still citing its section of `docs/design-notes.md` (a sign-in provider: with the
  administrator's checklist from `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`, its sign-in bullet).
  Work its dependencies out again (3A.3, 3A.4), in its spec and its phase-index row.
- None for it, and another epic's TORs already state what the decision asks for → propose in Step 4 to
  delete it (its spec, sidecar and phase-index row), naming them.
- No live TOR states what the decision asks for → leave the epic waiting, and say that
  `/peak-workflow:capture-requirements` must run on this branch first, then this skill again.

An epic that still waits takes no other requirement, by any rule below: one would make it look ready to
start.

For each other unplanned TOR ID:
- Does its functional area overlap an existing epic? → Consider adding to that epic if it is
  Not Started and the whole-capability rule still holds. Flag for user confirmation.
- Is it a supersede successor whose predecessor's epic (the epic whose `requirements:` lists the
  old ID) is Complete? → It needs a new epic. When the code may already do what the successor
  says, the epic can be small: verify the successor and retarget the tests that cite the old ID.
- Is it genuinely new capability in a new area? → Add to the new epic list.

Leave two kinds of unassigned row for Step 3C, never for an ordinary epic: a row that guards a
`removal-missing` record (it states what must stay true once that record's code is gone — match
the record's `title` and `keywords`), and a row satisfied only by code being absent.

Also take each live row whose `state` is `Waived`: the epic in `waived_to` was meant to deliver it
but does not list it. If that epic is Not Started and the TOR fits it under the whole-capability
rule, propose adding the TOR to it — its anchors, sidecar `requirements:`, and a Description /
Key Components line for the behavior (Step 6.3 item 1 mechanics). Otherwise, or if the user
declines, plan it like any unassigned row. The Complete epic that waived it
keeps it in its files; its `waived:` line means it is not an owner.

**Never edit an epic that is not Not Started** — no spec, sidecar, or phase-index change to an In
Progress, Paused, Implemented, or Complete epic. A Complete epic keeps the IDs it verified, even
superseded ones.

### 3B.3: Form New Epics

Apply the same epic formation rules as greenfield (vertical slice per capability, the
whole-capability rule from 3A.3, exclusive TOR ownership, ~4–20 TOR IDs as a sanity check — in
brownfield a smaller epic is fine when no Not Started epic can take its requirements). New
epics are added to the phase whose milestone they extend, or to a new phase when they open a new
ConOps scenario. Appending rows to a phase index is always allowed; existing rows stay as they are.

A decision put off in `docs/design-notes.md` (Step 1 item 1b: one somebody still has to make, never a
*Known Issues and Deferred Work* entry) that no epic carries yet gets one, as Step 3A.4's
**Deferred-decision epics** says.

**Assign IDs** using the same generation command as Step 3A.3 — a fresh 7-character random alphanumeric ID per new epic, unique across the batch and the existing plan. Existing epic IDs are opaque strings: never renumber, reuse, or interpret them.

**A change of stack gets its own walking skeleton.** When the delta changes how the project is
built, run or tested (the changelog's Product Shape Change table, for example a web app becoming
a desktop app), the first epic of the new phase is a walking skeleton: it depends on no Not
Started epic, its spec carries `**Walking skeleton:** yes`, its anchors are any unassigned
baseline TORs, else the fewest unassigned TORs of the delta that need every layer (as 3A.1's fallback; with
none unassigned, plan it as a task epic, Step 3C, that keeps the `**Walking skeleton:** yes` line), and it alone updates `CLAUDE.md`'s
Tech Stack, Local Environment, and Verification & Quality Gates sections for the new stack.
Read `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md` for its spec: its **Every project type** sections (with the UI products bullets they
cite: the fault switch and data reset), the **E2E harness self-contained** bullet and **Bench only** apply
(no sheet: see its **Reference stacks**). Its other sections are written for the first skeleton and do
not settle a change of stack's scaffolding, shell or screens: propose them in Step 4, and write what the
user approves into the skeleton spec's Description and Key Components.

Proceed to Step 3C.
