# Rewording Review Template — `/peak-workflow:capture-requirements` Step 3D

One file per batch, written by the Draft phase and read back by the Apply phase:
`docs/doctor/doctor-cleanup/rewording-review-<stamp>.md` when a doctor plan step runs it,
`docs/requirements/rewording-review-<stamp>.md` otherwise. Nothing in a requirement file changes
until the owner has reviewed this list.

````markdown
# Rewording review — <what these requirements have in common> (<date>)

<Step <id> of [plan-<stamp>.md](plan-<stamp>.md). | Asked for directly.> Nothing here is applied
yet: the requirement files are unchanged. No requirement is deleted and no test is removed.

**What this is.** <N> requirements say more than they need to: they spell out keys or clicks,
fix a count, order or timing their title does not promise, quote on-screen wording, or make a
second promise beyond their title. The goal for each: correct the **text**, keep the **ID**,
change **no test**. That is safe when the new text only *removes* detail: the tests that checked
the old text still check everything the new text asks.

**Words used below:**
- *Requirement* — one numbered promise the product makes (`TOR-…`), with the steps that check it.
- *Change Record* — the file under `docs/requirements/changes/` that says what changed in a
  requirement, why, and who approved it. This batch writes one.
- *Supersede* — replace a requirement with a new one under a new ID; the tests that checked the
  old one are pointed at the new one, and its epic checks it again in a fresh session.
- *Kinds* — why it was flagged: **procedure** (spells out keys, clicks or focus moves),
  **over-constrained** (fixes a count, order, timing or internal detail the title does not
  promise), **bundled** (makes a second promise beyond its title), **copy / label / layout**
  (quotes on-screen wording, a control's name, or where something sits).
- *Narrowing* — the new text only removes detail or changes how it is reached, adds nothing, and adds no screen, table, platform, actor, kind of use or kind of value that no citing test already checks, and every test
  that names the requirement passes unchanged: same ID, same tests, no re-check. Below it is
  **provisional**: the tests run when the list is applied, and an entry whose tests fail then is
  left out, not applied.
- *Generalised When* — a spelled-out procedure replaced by the action it performs ("presses
  Escape" → "closes the palette"). This project treats it as <narrowing | a change that needs a
  new ID> (`docs/.peak-workflow.toml` `[lifecycle] generalised_when = "<narrowing | supersede>"`;
  change that one line to switch).
- *Second promise* — for a bundled one, each promise beyond its title: it **repeats** another
  requirement (removed here), is **dropped** (not worth a requirement), or moves to a **new
  requirement** (shown in full with a placeholder ID such as `TOR-15-NEW1`, which gets a real ID
  when applied; only the tests of that part are pointed at it).

**How to review.** Answer the Decisions first. Then, for each entry, tick *approve*, tick *skip*,
or write what to change on its owner line. **An entry with nothing ticked is applied as proposed**
— except one that replaces a procedure when you answer decision 1 with B: it needs *keep the
procedure* ticked, or it is left out. Where two answers are ticked, the first of *skip*,
*change*, then *keep the procedure* or *supersede* wins over *approve*.

## Summary

- <N> requirements: <counts per feature group>.
- <b> move a second promise to a new requirement. <g> generalise a When (decision 1). <n> only
  remove detail (a second promise that repeats another requirement counts here). Each entry is
  counted once, under the first of these that fits.
- <d> need a yes/no from you (Decisions); the rest have a recommendation.
- Not in this list: <requirements left out, each with why and its route — Safety, disputed,
  changed since verified, no tests name it>.

## Decisions

<Each decision reads on its own: it says the terms it uses in plain words, and for each answer
which files change, how many tests change, whether a re-check follows, and what is lost.>

### 1. Count a replaced procedure as "only removing detail"? (<affected IDs>)
<g> entries replace a spelled-out procedure with the action it performs (<one example: "presses
Escape" → "closes the palette">). The tests still do it the one way they do now.
- **A — yes** (recommended): they are reworded with this list, same IDs, no test's checks change. This
  project's setting stays (or becomes) `generalised_when = "narrowing"`.
- **B — no**: add `generalised_when = "supersede"` under `[lifecycle]` in
  `docs/.peak-workflow.toml`, then answer for each affected entry on its own owner line:
  **keep the procedure** (the entry drops only its other details, same ID) or **supersede** (left
  out of this batch; each needs its own `/peak-workflow:capture-requirements <TOR>` run in a fresh
  session, which gives it a new ID, points its tests at it, and has its epic re-check it).
- **Owner:** [ ] A  [ ] B

### 2. <question> (<affected IDs>)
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
- **Removed:** <each clause removed or generalised (a generalised clause also lists what the old one covered and what the new one covers): the old words quoted verbatim (they go into
  the record), then "→ removed" or "→ <new words>">
- **If decision 1 is B, keeping the procedure:** <only when this entry generalises a When>
  ```gherkin
  <the proposed block with the procedure as it reads now, every other removal kept>
  ```
- **Narrowing:** <yes (provisional — confirmed when applied) | no — <why>> <generalised When:
  "<old>" → "<new>", when there is one>
- **Second promise:** <none | one line per promise: "<promise>" repeats <TOR> — removed | dropped —
  <why> | new requirement:>
  ```gherkin
  <only for a new requirement: its whole block, placeholder ID>
  ```
  Tests of that part: <path::name, … — they get a `// Cites` comment for the new ID; a test that
  checks both promises keeps its old cite and adds the new one>
  Decided against before? <no — no earlier record turned this down | yes — <CR-ID> turned down
  <what> on <date>; why this differs>
- **Tests:** <each test naming it, `path:line`, and whether it still checks every clause; for a
  requirement named only by its `tests/manual` checklist: "needs an observation — you perform
  the checklist once when this list is applied">
- **Recommendation:** <Reword as proposed | …>
- **Owner:** [ ] approve  [ ] skip  [ ] change:  <when it generalises a When, also: [ ] keep the
  procedure  [ ] supersede — read only when decision 1 is B>

## Notes

- Independent check: <what the fresh sub-agent found and what was corrected | not run — <why>>
- Health check: <`tor-lifecycle check` findings outside this batch, one line per requirement ID
  | none>
````

**Rules:**
- One entry per requirement, grouped by feature file; the `Current` block is
  `tor-lifecycle text <TOR>` verbatim.
- *Narrowing* is L3 step 4's verdict, re-checked by an independent sub-agent (Step 3D item 4);
  a generalised When is always named, whatever the project's setting.
- The Apply phase reads only the `Proposed` and "keeping the procedure" blocks, the
  second-promise block, the owner line and the Decisions; everything else is for the owner. When it is done it adds `Applied in <CR-ID> on
  <date>; left out: <IDs>.` under the title. A list is closed by that line, by a `Closed unapplied
  — <why>` line the owner adds there, or by a doctor plan whose header says `Closes <this list>,
  not applied`; an open list's requirements are left out of a later Draft.
- Decision 1 appears only when an entry generalises a When and `docs/.peak-workflow.toml` does
  not set `generalised_when` yet (a set value was decided already: the list says which applies);
  otherwise the decisions are numbered from 1.
