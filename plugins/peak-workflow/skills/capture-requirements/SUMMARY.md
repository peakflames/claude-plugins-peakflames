# capture-requirements — Step 4 trace table, Step 7 summaries and 7.1 offers

Step 4 builds and prints the trace table below; Step 7 prints its mode's summary, then makes the 7.1 offers.

Contents: Step 4 trace table · Step 7 summaries · 7.1: Follow-up Offers

---

## Step 4 trace table

```
## Self-Check: Input → TOR Trace

| # | Input (source:reference) | Captured as TOR ID(s) | Feature file | Explicit? (Y/N) | Ambiguous? (Y/N) | Over-specified? (Y/N) |
|---|--------------------------|------------------------|--------------|-----------------|-------------------|-----------------------|
| 1 | ConOps S1.3: "map loads ~3,000 suppliers as clustered pins" | TOR-03-Afs657G, TOR-03-Bcd2345 | 03-supplier-map.feature.md | Y | N | N |
| 2 | PV §6: "supports offline mode" | (not captured) | — | N | Y | — |
| 3 | ConOps S2.1: "user enters invalid credentials" | TOR-02-Xyz5678 | 02-auth.feature.md | Y | N | N |
| 4 | UX screens: S-01 empty | TOR-03-Ghk8812 | 03-supplier-map.feature.md | Y | N | Y — Then quotes "No suppliers yet" |
| 5 | ConOps S3.2: "user jumps to the end of a long stream" | TOR-10-IqaCBmf | 10-conversation.feature.md | Y | N | Y — procedure (When names Tab and Enter), over-constrained (Then counts parts sent), bundled (second When/Then for a short stream) — as found, before the lift; the final table shows its successor with `N` |
| 6 | PV §7: "verified by tests against recorded samples" | not a requirement: test convention → CLAUDE.md Verification & Quality Gates | — | — | — | — |
```

**What the columns mean:**
- **Explicit? Y** — a TOR's title or Then states the input's behavior; nothing is inferred.
- **Ambiguous? Y** — two engineers could build different **user outcomes** from the TOR and
  both pass it: different data, rules, numbers, who may act, what the user learns or can do
  next, or what a machine reads. Different wording, labels, control choice, or layout is **not**
  ambiguity — `ux/screens.md` and the wireframe settle those (3A.2a). A vague quality word with
  no check ("fast", "intuitive", "appropriate", "user-friendly") is ambiguous: replace it with a
  number from `CLAUDE.md` or the vision, or with an observable outcome.
- **Over-specified? Y** — the TOR fixes a detail 3A.2a keeps out and no row of 3A.2a's left
  column makes that detail the requirement (a business rule, machine-read interface, quality
  floor, screen name, platform convention, declared format, display format, command name, test
  data, owner- or regulation-fixed text, a keyboard path when the title is about the keyboard).
  Name the kind: **copy** (quoted copy, a control label, layout, the wording of an error or
  hint), **procedure** (keys, clicks, focus moves, or a control sequence in the Given or When),
  **over-constrained** (a count, order, timing, or internal detail in a Then that the title does
  not promise), or **bundled** (a second When/Then, or a Then about behavior the title does not
  state).

**Input sources to enumerate (be granular — one ConOps step that says "X and Y" is two rows):**
- Every numbered step in every ConOps Section 5 scenario
- Every row of the ConOps §8 `What Must Never Happen` table (a hazard row → its `# Safety` TOR; an
  assumption row marked `— confirmed by the owner` → the Coverage Gaps entry `hardware safeguard — outside the software, confirmed by the owner`)
- Every MVP goal, in-scope feature, and success criterion from PV Sections 5–6
- Every boundary Step 1 item 0d says tests will fake. Cite each as `Faked boundary: <name>`
  (e.g., `Faked boundary: email provider`); it maps to its real-thing TOR, and the sidecar traces it
  under `claude_md` with `section: "Faked boundaries"` (3A.5 lists the pairs for the sub-agent)
- Every item under "New Capabilities Identified" in the brownfield changelog (if consumed)
- User-stated priorities from the request above (if non-empty)
- **Every active (non-`N/A`) line in the `Tool Hygiene & Operability` section of `CLAUDE.md`,
  if `tool_hygiene_section_present = true`.** Cite each as `CLAUDE.md Tool Hygiene: {line label}`
  (e.g., `CLAUDE.md Tool Hygiene: Version exposure`). Each must map to at least one
  baseline TOR generated in Step 3A.2.1. **Project type** and **Version single source of
  truth** are declarations, not rows (3A.2.1).
- **Every active TOR line in the `UX Baseline` section of `CLAUDE.md`, if
  `ux_baseline_section_present = true`** (one row per **Desktop conventions** bullet). Cite
  each as `CLAUDE.md UX Baseline: {line label}` (e.g., `CLAUDE.md UX Baseline: Screen states`,
  `CLAUDE.md UX Baseline: Desktop conventions — single instance`). Each must map to at least
  one baseline UX TOR generated in Step 3A.2.2. **Design system** is not a row.
- **Every data-bearing screen's empty and error states, and every primary action, in
  `ux/screens.md`, if `screens_present = true`.** Cite each as
  `UX screens: S-NN <state|action>` (e.g., `UX screens: S-01 empty`,
  `UX screens: S-02 action — save the order`) — by the action, not the control text, so a label
  change leaves the row valid. A screen's loading and populated rows are not inputs of
  their own — they map to the 3A.2.2 Screen states TOR and to the domain TOR that renders the
  screen. The Application menu and Window rows trace through the Desktop conventions rows
  above, not here.

## Step 7 summaries

```
## Capture Requirements — Complete

### Documents Written
[For each feature file:]
- `docs/requirements/{NN}-{name}.feature.md` — {N} TOR requirements
- `docs/requirements/{NN}-{name}.feature.tracing.json` — traceability sidecar
[For each Change Record written:]
- `docs/requirements/changes/{file}.toml` — {kind} {CR-ID}: {TOR-ID(s)} {→ successor(s)}
[Brownfield only:]
- Discovery changelog archived: {filename}.processed

### By the Numbers
- Functional areas (feature files): {N}
- Total TOR requirements: {K}
- Baseline tool-hygiene TORs: {H} [or "skipped — Tool Hygiene section absent"]
- Baseline UX TORs: {G} [omit row if not a UI project; "skipped — UX Baseline section absent" if a UI project without the section]
- ConOps scenario steps covered: {X} of {Y}
- Product Vision goals/scope items covered: {A} of {B}
- Tool Hygiene lines covered: {T} of {U} [omit row if section absent; Project type and Version single source of truth are declarations and do not count]
- UX Baseline lines covered: {V} of {W} [omit row if not applicable; each non-`N/A` Desktop conventions bullet counts as its own line]
- Tracing gaps resolved: {M}
- Change Records: {R} ({n} reword, {n} supersede, {n} retire, {n} pending, {n} uphold) [omit when 0]
- Not requirements (moved to `CLAUDE.md` as hand edits): {k} [omit when 0]
- Health check (`check --base <base>`): 0 own-branch findings; {k} expected from this run's records (pending, removal epic, citations to retarget); {P} predate this branch

[Brownfield, when any:] Outcome-form candidates (predating): <IDs in feature files this run edited
that quote UI copy> — convert with /peak-workflow:quick-fix or audit all with /peak-workflow:doctor.
A candidate with a `procedure`, `over-constrained`, or `bundled` detail is never a quick-fix:
convert it with `/peak-workflow:capture-requirements <TOR>` (a Supersede), and list it as
`Outcome-form candidates (procedure / over-constrained / bundled): <IDs>`.

### Coverage Gaps (explicitly deferred)
[List any out-of-scope deferrals with rationale, or "None"]

### Self-Check (final passing table)
[Paste the full trace table from Step 4 here — every row must show Explicit=Y, Ambiguous=N, and
Over-specified=N, or have an explicit N/A deferral]

### Next Step
[Greenfield / Brownfield:]
Run `/peak-workflow:plan-project` to derive the implementation plan from these requirements.
Epic specs will reference TOR IDs as their Requirements Anchors — the TOR Given/When/Then
becomes the acceptance criterion and verification procedure.
[Brownfield, when the product is planned (7.1), no Not Started epic waits for a decision (its spec says `None — waiting for a decision`) that `docs/design-notes.md` now records as settled, no code retirement still lacks its removal epic, and this run added no new requirement and no unassigned successor — only Change Records, plus any
`/add` epics from 7.1:]
plan-project has nothing new to plan. Review the diff, commit it on this branch, and merge it into
<base> (solo or team PR) — the merge approves the Change Records.
[TOR-ID mode:]
Review the diff, commit it on this branch (`docs(requirements): <outcome> <TOR-ID> (<CR-ID>)`, `<outcome>`
one of `supersede`, `reword`, `retire`, `record pending`, `renew`, `uphold`; a Restore, which writes no record: `docs(requirements): restore <TOR-ID>`; plan files `/add` wrote go in a separate `docs(plan): add epic <id> (<slug>)` commit), and merge it into <base> (solo or team PR) — the
merge approves the Change Record. Solo: `git checkout <base> && git merge --no-ff <branch> -m
"docs(requirements): merge <branch> — <outcome> <TOR-ID>" && git branch -d <branch>`. Tests or
source still citing a replaced ID (Follow-ups) show as `check` finding E on <base> until the
successor's epic retargets them — expected.
```

In Add mode, replace "Documents Written" and "By the Numbers" with:

```
## Capture Requirements — <N> requirement(s) added

- Added: <each new ID — title — feature file>
- Joined: <each ID → epic <id> (<slug>) — <Verified | Verification failed | added to its spec | step <id> will place it>>
- Health check: 0 own-branch findings; <P> predate this branch
```

The Next Step block is the plan step's orientation block (or, delegated, its report): the merge
of the branch approves the requirements. Coverage Gaps lists only a dropped entry; Self-Check
(Step 4) is omitted; Step 7.1's offers do not apply.

In TOR-ID mode, replace "Documents Written" and "By the Numbers" with:

```
## Capture Requirements — <TOR-ID> amended

- Outcome: <Restored / Superseded by … / Reworded / Retired / Recorded as pending / Renewed / Upheld> — <CR-ID or "no record">
- Files: <feature file, tracing sidecar, record, epic specs and sidecars swapped>
- Vision / ConOps lines rewritten: <list, or none>
- Lifted details: <the copy, procedure, over-constrained or bundled details the successor removed, and any bundled behavior dropped or split off, or none>
- Other requirements on <S-NN> that quote copy: <IDs, or none>
- Follow-ups: <citing tests to retarget and the epic that will (or "unassigned"); code still following an unrecorded edit → quick-fix>
- Health check: 0 own-branch findings; <k> this run's; <P> predate this branch
```

### 7.1: Follow-up Offers

After printing the summary, offer the work the records this run wrote still need, on this same
branch, in one `AskUserQuestion` (one question per item, at most four; list the rest in the
summary). When the product is not planned yet (no phase index holds the row of an epic other than a task
epic), `/add` stops: leave its two questions out and name `/peak-workflow:plan-project`, which plans both kinds
(or, when the plan is on another `docs/` branch not merged yet, merging that branch first).

- **Each unassigned supersede successor** (L5 choice 3 — no open epic took it):
  - Question: `"<successor ID> (<title>) replaces <old ID> and no epic owns it yet. Plan it now with /peak-workflow:add?"`
    When the old ID's epic is Complete and the code may already do what the successor says (the
    TOR-ID mode's Changed since verified and Edited without a record cases), add: `"The code may already satisfy it, so the epic can be
    small — verify and retarget the tests."`
  - Options: `["Run /peak-workflow:add now", "Leave it for /peak-workflow:plan-project", "I'll do it later"]`
- **Each `removal = "code"` retire record**:
  - Question: `"<CR-ID> retires <TOR-ID(s)>, but the code is still there. Plan a removal epic now with /peak-workflow:add?"`
  - Options: `["Run /peak-workflow:add now", "Leave it for /peak-workflow:plan-project", "I'll do it later"]`

- **Each `removal = "tests"` retire record** — no question: print `/peak-workflow:quick-fix Clear
  the citations of <TOR(s)> retired by <CR-ID>` to run after this branch merges, and each
  `CLAUDE.md` line that should now hold the rule (a hand edit).

- **After a Restore whose code or tests still follow the unrecorded edit**:
  - Question: `"<TOR-ID> is back to its verified text, but <files> still do <edited behavior>. Fix the code with /peak-workflow:quick-fix after this branch merges?"`
  - Options: `["Print the quick-fix and reverify commands", "I'll handle it"]` — print
    `/peak-workflow:quick-fix <TOR-ID>: make the code match the restored requirement (<detail>)`,
    then `/peak-workflow:wrapup-epic <epic> reverify <TOR-ID>` to run after it merges (a Restore
    writes no record, so nothing else will remind anyone);
    it runs on `develop` after this branch merges, so never dispatch it from here.

On "Run /peak-workflow:add now", invoke `Skill({ skill: "peak-workflow:add", args: "<args>" })`
with `<args>` = `"<successor ID(s)> — <title>"` for a successor, or `"removal epic for <CR-ID>:
<record title>"` for a removal. Offer "Leave it for /peak-workflow:plan-project" only when
plan-project runs next (greenfield / brownfield); in TOR-ID mode drop it. An answer other than
running `/add` leaves the item visible: `/peak-workflow:status` lists the successor as an
unplanned requirement, and `check` reports a missing removal epic (finding F).
