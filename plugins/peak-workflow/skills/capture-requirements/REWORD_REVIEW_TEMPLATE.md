# Rewording Review Template — `/peak-workflow:capture-requirements` Step 3D

One file per batch, written by the Draft phase and read back by the Apply phase:
`docs/doctor/doctor-cleanup/rewording-review-<stamp>.md` when a doctor plan step runs it,
`docs/requirements/rewording-review-<stamp>.md` otherwise. Nothing in a requirement file changes
until the owner has reviewed this list.

````markdown
# Rewording review — <what these requirements have in common> (<date>)

<Step <id> of [plan-<stamp>.md](plan-<stamp>.md). | Asked for directly.> Nothing here is applied
yet: the requirement files are unchanged.

**What this is.** <N> requirements say more than they need to: they spell out keys or clicks,
fix a count, order or timing their title does not promise, quote on-screen wording, or make a
second promise beyond their title. The goal for each: correct the **text**, keep the **ID**,
change **no test**. That is safe when the new text only *removes* detail: the tests that checked
the old text still check everything the new text asks.

**Words used below:**
- *Kinds* — why it was flagged: **procedure** (spells out keys, clicks or focus moves),
  **over-constrained** (fixes a count, order, timing or internal detail the title does not
  promise), **bundled** (makes a second promise beyond its title), **copy / label / layout**
  (quotes on-screen wording, a control's name, or where something sits).
- *Narrowing* — the new text only removes or loosens detail and adds nothing, and every test
  that names the requirement passes unchanged: same ID, same tests, no re-check.
- *Generalised When* — a spelled-out procedure replaced by the action it performs ("presses
  Escape" → "closes the palette"). This project treats it as <narrowing | a change that needs a
  new ID> (`docs/.peak-workflow.toml` `[lifecycle] generalised_when = "<narrowing | supersede>"`;
  change that one line to switch).
- *Second promise* — for a bundled one: it **repeats** another requirement (removed here), is
  **dropped** (not worth a requirement), or moves to a **new requirement** (shown in full with a
  placeholder ID such as `TOR-15-NEW1`, which gets a real ID when applied; only the tests of that
  part are pointed at it).

**How to review.** Answer the Decisions first. Then, for each entry, tick *approve*, tick *skip*,
or write what to change on its owner line. **An entry with nothing ticked is applied as proposed.**

## Summary

- <N> requirements: <counts per feature group>.
- <n> only remove detail. <g> generalise a When (decision 1). <b> move a second promise.
- <d> need a yes/no from you (Decisions); the rest have a recommendation.
- Not in this list: <requirements left out, each with why and its route — Safety, disputed,
  changed since verified, no tests name it>.

## Decisions

### 1. <question> (<affected IDs>)
<What each answer changes, in which file, and what it costs.>
- **Owner:** [ ] <answer A>  [ ] <answer B>

## All <N> at a glance

| Requirement | Kinds | Narrowing | Second promise | Tests naming it |
|---|---|---|---|---|

## Entries

### <Group — feature files>

#### <TOR> — <title>

- **Kinds:** <kinds>
- **Current:**
  ```gherkin
  <the block as it reads now>
  ```
- **Proposed:**
  ```gherkin
  <the new block, same ID>
  ```
- **Removed:** <each clause removed or generalised, quoted, with "→ removed" or "→ <new words>">
- **Narrowing:** <yes | no — <why>> <generalised When: "<old>" → "<new>", when there is one>
- **Second promise:** <none | repeats <TOR> — removed | dropped — <why> | new requirement:>
  ```gherkin
  <only for a new requirement: its whole block, placeholder ID>
  ```
  Tests of that part: <path::name, … — they get a `// Cites` comment for the new ID>
- **Tests:** <each test naming it, `path:line`, and whether it still checks every clause>
- **Recommendation:** <Reword as proposed | …>
- **Owner:** [ ] approve  [ ] skip  [ ] change:
````

**Rules:**
- One entry per requirement, grouped by feature file; the `Current` block is
  `tor-lifecycle text <TOR>` verbatim.
- *Narrowing* is L3 step 4's verdict, re-checked by an independent sub-agent (Step 3D item 4);
  a generalised When is always named, whatever the project's setting.
- The Apply phase reads only the `Proposed` block, the second-promise block, the owner line and
  the Decisions; everything else is for the owner.
