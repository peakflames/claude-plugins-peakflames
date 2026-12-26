---
name: plan-project
description: |
  Derives implementation plan (phases, epics, specs) from the TOR requirements baseline
  (docs/requirements/*.feature.md). Must be run after /peak-workflow:capture-requirements.
  Operates on the same docs/{task-short-name} branch as discover and capture-requirements.
  Use after the requirements baseline is established or when the user wants to create an
  implementation plan from existing vision + requirements docs.
  Triggers on: "plan project", "create epics", "implementation plan", "derive epics",
  "break this into epics", "how should we phase this", "turn this into a plan",
  "organize work into phases", "what's the build order".
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are deriving a full implementation plan — phases, epics, and epic specs — from the project's
TOR (Tool Operational Requirement, a term from RTCA DO-330) requirements baseline (`docs/requirements/*.feature.md`), informed by the product vision and
concept of operations documents.

The user's request: $ARGUMENTS

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

## Files in this skill

`SKILL.md` holds the guards, Steps 1–2, Step 3A, Step 4, Step 5.1, Step 5.2's reading and `CLAUDE.md` rules, Steps 6–7 and Step 8.1. The rest is
in files beside it, each read as `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/<FILE>`, and in one reference shared with
`start-epic`. A section cited by number (Step 3C, 5.3) lives in the file this table names; open it
when the step you are on needs the cited text.

| File | Holds | Read by |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md` | 3A.1's build rules: existing code, UI products, the deferred setup values, the test-only switches, bench and hardware, the reference stacks | Step 3A.1; Step 3B.2, for the sign-in checklist; Step 3B.3; Step 5.2, as it says; start-epic Step 2, on a walking-skeleton epic |
| `BROWNFIELD.md` | Step 3B (3B.1–3B.3) | Step 3B (Brownfield, from Step 2) |
| `REMOVAL_AND_TASK_EPICS.md` | Step 3C: removal epics and task epics | Step 3C, when its stub's conditions hold (also in Step 4's rounds) |
| `PLAN_FILES.md` | Steps 5.2–5.4: the spec, phase index, sidecar, README and stub templates; changelog archival | Steps 5.2–5.4 (read once, at 5.2); Step 6.3, for a new epic |
| `SUMMARY_TEMPLATE.md` | Step 8.2: the summary, Needs attention, the planning PR body, the brownfield wording | Step 8.2 |

---

Follow these steps exactly:

## Step 1: Load Context

1. Read `CLAUDE.md` at the repo root for project context and tech stack. Capture the
   **Project type** from its `Tool Hygiene & Operability` section and, when present, the
   **UX Baseline** section (design system, app shell, screen-state and keyboard conventions) —
   Step 3A.1 uses both to shape the walking skeleton. Also capture the `**Product shape:**` block
   when present — a row it records as `N/A — <reason> (shape Q<N>)` is a decision, not a gap.
1b. Read `docs/design-notes.md` when it exists. A numbered decision there that names deferred work
   (for example *Organization Sign-In Deferred*: one somebody still has to make, never a *Known Issues and
   Deferred Work* entry) is an epic this plan must carry — Step 3A.4 places
   it. A decision with no epic is the failure mode this read exists to prevent.
2. Read `docs/product-vision-planning/product-vision.md` — if it does not exist or is a placeholder, stop and tell the user to run `/peak-workflow:discover` first.
2b. **Blockers from discovery.** Grep `docs/product-vision-planning/concept-of-operations.md` for
   `**Open — blocks planning:**` and `— NOT present`. Any hit stops this skill: quote the line and
   tell the user it must be resolved (by re-running `/peak-workflow:discover`) before planning.
3. Read `docs/product-vision-planning/concept-of-operations.md` — if it does not exist or is a placeholder, stop and tell the user to run `/peak-workflow:discover` first.
4. **Load TOR requirements baseline.** Glob `docs/requirements/*.feature.md`. For each file:
   - Parse every `Scenario: [TOR-NN-XXXXXXX]` block: capture the TOR ID, scenario title, feature file path, and full Given/When/Then.
   - Note the feature file number (`{NN}`) and functional area name.
   If `docs/requirements/` does not exist or contains no `.feature.md` files, stop:
   > The requirements baseline is empty. Run `/peak-workflow:capture-requirements` first to
   > derive formal TOR requirements from the vision and ConOps documents. `/plan-project`
   > derives epics from TOR IDs, not directly from ConOps scenarios.
4b. **Load the lifecycle reports** — once each, and keep them for every later step:
   - `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" states --json` → **`states`**. The live
     set is its rows with `live: true` — retired and superseded IDs are never in a feature file,
     so they are never planned. A live row is **unassigned** when its `state` is `Specified`, or
     `Disputed` with `underlying_state` `Specified`. A supersede successor nobody took yet is
     unassigned like any other and gets planned here. Rows with `live: false` and `successors`
     tell you which old ID a successor replaces.
   - `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" check --json` → **`check`** (exit 0 and 1
     are both success). Its F findings with `kind: removal-missing` drive Step 3C.
   Exit 2 or 3 from either: print the output and stop — it names the fix. Wherever this skill shows
   a title (Step 4, Step 6, the Step 8 summary and PR body), it comes from `states` or `tor-lifecycle titles`.
   Planning against a `Disputed` requirement (known to be wrong) is allowed, but list it in Step
   4 with "Disputed — resolve with `/peak-workflow:capture-requirements <TOR>` before starting
   this epic".
5. **Load tracing sidecars.** Glob `docs/requirements/*.feature.tracing.json`. For each, read the vision and ConOps linkage for supplementary context when writing epic Descriptions.
6. **Load the screen inventory (UI projects).** Read `docs/product-vision-planning/ux/screens.md` if present (written by `/peak-workflow:mockup`). Capture every `S-NN` ID, name, wireframe path (the `Wireframe` column — `wireframes/S-NN-{kebab}.html`, relative to `ux/`, or `—`), states, and the per-scenario `## Flows`. Set `screens_present = true`; Steps 3A.1, 3A.2, 4, 5.2, and 6 use it. Absent → `false`, no comment.

## Step 2: Detect Greenfield vs Brownfield

1. Check whether any `docs/implementation-plan/phase-*/index.md` files exist and contain epic rows (data rows beyond the header that follow the `| Epic | Name | Dependencies |` schema).
2. Leave out the rows of **task epics**: `grep -rl '^kind: task' docs/implementation-plan/status/ 2>/dev/null`
   lists their sidecars (`epic-<id>.md`). `/peak-workflow:add` can plan one before the product
   itself is planned, so it says nothing about the mode.

**Greenfield** = no phase index file exists, or none holds an epic row once task epics are left out. Proceed to Step 3A.

**Brownfield** = at least one epic row is left. Proceed to Step 3B.

**Existing code** is a separate signal: a build manifest at the root or one level down
(`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `*.csproj`, `*.sln`, `CMakeLists.txt`,
`platformio.ini`, `Makefile`) or a populated `src/`. A repository with code but no epics is
**Greenfield with existing code** — Step 3A applies, and 3A.1 extends the code instead of
scaffolding. Files a task epic added that hold no product code (a `package.json` or `Makefile` for
CI or lint) are not existing code; `walking-skeleton.md` (3A.1) says how the skeleton treats them.

Report the detection result:
```
Mode: [Greenfield / Greenfield with existing code / Brownfield]
Existing epics: [N epics across M phases / none]
Task epics: [<id> (<slug>) — <Name>, in Phase <N> — <Phase name>; … — omit the line when there are none]
```

## Step 3A: Greenfield — Full Derivation

Epics are **vertical slices**, not implementation layers. A TOR is a black-box, user-observable
behavior (see `capture-requirements` 3A.2), so an epic that owns a TOR must be able to make that
behavior observable end to end — schema, service, endpoint, and screen together, whatever the
TOR needs. Do not form a "backend epic" and a "frontend epic" for the same behavior: the backend
half can never satisfy the Then clause, which forces a deferral that the verification gates then
have to catch. One horizontal epic is the exception, and it always comes first.

### 3A.1: Walking Skeleton (Epic 0)

Form exactly one horizontal epic that stands the system up end to end with no domain logic:
project scaffolding (including a tech-stack `.gitignore` — `setup` 7.4 only warns when one is
missing), build and test tooling, dev environment, CI (only when `CLAUDE.md`'s Release Protocol
or `**Not decided yet:**` line names one), and the thinnest possible path through
every layer the product has. The **tool-hygiene baseline TORs** captured in
`capture-requirements` 3A.2.1 (version exposure, startup log line, logging convention, error
message standard, and for CLIs exit codes and stdout/stderr discipline) are this epic's
Requirements Anchors — they already touch every layer with no domain logic. If neither
tool-hygiene nor baseline UX TORs exist (`capture-requirements` skipped 3A.2.1 and 3A.2.2), the
skeleton anchors the fewest TORs of the primary ConOps scenario that need every layer (never one that
switches an output), owns the screens they name, and builds just enough domain logic to satisfy them: an
epic with no requirement cannot be started or verified.

The rest of the skeleton's rules are shared with `start-epic`, which builds the epic: read
`${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md` now, before 3A.2.


### 3A.2: Vertical Slices by Capability

Cluster the remaining TOR IDs by **what a user can do once the slice ships**. The clustering key
is the ConOps scenario / vision goal each TOR traces to — already loaded from the tracing
sidecars in Step 1 item 5 — not the subsystem the TOR touches. When `screens_present = true`,
the per-scenario flows in `ux/screens.md` are a second clustering signal: the screens a flow
walks through belong to the slice that ships that scenario (except the
skeleton's screens, 5.2 — those stay with it), and the TORs that name those
screens (`S-NN` in their Given/When) travel with them.

- **Seed:** one slice per feature file. Feature files are functional areas and are already
  capability-shaped.
- **Split** a feature file into two slices only when it holds more than one distinct ConOps
  scenario (e.g., "search: basic" and "search: filters & sort"), and then split along the
  scenario boundary.
- **Merge** two adjacent feature files into one slice when each is small and they serve the
  same scenario.
- A slice spans every layer it needs. The spec's Key Components section uses `### Backend` /
  `### Frontend` subheadings when both are involved.
- **Cross-cutting TORs** (logging conventions, performance budgets, accessibility baselines)
  belong in the skeleton, or in one small hardening epic at the end of the plan. Never spread
  them across slices. **Safety TORs are the exception** (the `# Safety` banner from
  `capture-requirements`): each belongs to the **first epic that drives the output it protects** —
  the over-temperature cutoff ships in the same epic that first switches the heater on, never in
  a later hardening epic. Baseline UX TORs always go to the skeleton (3A.1) — they are verified on
  the reference screen once, and every later screen inherits the pattern.

### 3A.3: Sizing — the Whole-Capability Rule

**Every TOR in an epic must be fully realizable inside that epic.** No Then clause may depend on
code a *later* epic creates. A Then clause may rely on code an *earlier* epic creates (an export
TOR that needs auth's role check) — declare that as a functional dependency in 3A.4; do not
widen. Widen the slice only when no earlier epic owns the code the TOR needs — never split the
TOR across epics, and never park it in a layer epic.

Prefer the **fewest epics** that satisfy this rule. Every epic pays a fixed cost regardless of
size — a start-epic plan, a separate blind wrapup session, a PR — and an oversized epic is cheap
to split later (`/pause`, then `/add` for the remainder) while an over-split plan pays that cost
on every epic. Do not size epics by predicted context usage; that cannot be measured here, and
the operator watches the meter in `/start-epic`.

Count is a sanity check only, not a target. The walking skeleton is exempt from the count
check — its size is set by the baseline sections.
- More than **~20 TOR IDs** → split by ConOps scenario (3A.2).
- Fewer than **~4 TOR IDs** → merge with the adjacent slice from the same scenario, unless the
  TORs are individually heavy (doc strings, data tables, a `docs/reference/` dependency) — then
  say so in the spec Description.

Each epic must also:
- Have a clear "done" state: every covered TOR ID has an implementation and a passing test
- Be independently implementable once its dependencies are met
- Own each of its TOR IDs exclusively — a TOR ID appears in exactly one epic (Step 6 enforces this)

**Assign epic IDs:** for each new epic, generate a fresh **7-character random alphanumeric ID** via:

```bash
LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7
```

The `LC_ALL=C` prefix is required for portability — without it, BSD `tr` (macOS) can emit "Illegal byte sequence" on non-UTF8 bytes from `/dev/urandom`.

Ensure uniqueness across the batch and against existing epic IDs — extremely unlikely to collide, but check.

Example IDs: `a3f2K7p`, `B9xQr2z`, `m4Ljf0T`.

**Do not** use incrementing integers or decimals for new epics. Random IDs eliminate collisions when multiple developers run `/add` or `/plan-project` concurrently, so the concept of "insertion order" no longer applies — ordering within a phase is by insertion time in the index.

### 3A.4: Phase Structure — Value Milestones

**Deferred-decision epics.** Epics are otherwise formed by clustering TOR IDs (3A.2), so an epic
with no TOR IDs of its own can never arise that way and would be lost. For each deferred decision
captured from `docs/design-notes.md` in Step 1, create one epic explicitly:

- Name it for the decision (e.g. `Organization Sign-In`), and cite the
  design-notes section in its Description as the reason it exists.
- Place it in the **last phase**, and say in its Description that no production release should
  precede it. It depends on the skeleton, and on any epic whose code it extends.
- Scope it from the decision's own text rather than assuming a one-line swap — for an identity
  provider that means the callback route, session configuration, mapping directory groups onto the
  project's roles, and updating the end-to-end sign-in helper.
- Its requirements cannot be written before the decision is made, so it **waits for a decision**: it
  has `requirements: —` and the `None — waiting for a decision` anchors line (5.2), which says what to
  run once it is made. Until then nobody can start it.

Phases are milestones of user value, not architectural layers. Start from this template and
adapt:

1. **Foundation** — the walking skeleton (3A.1). Exactly one new epic.
2. **Core** — the minimum set of slices that make the primary ConOps scenario work end to end
   (the first thing a user could actually do with the product).
3. **Extend** — further ConOps scenarios in priority order (from the vision's Priority Signal
   or the ConOps scenario ordering). Split into multiple phases when there are natural release
   boundaries.
4. **Harden** — only if there are cross-cutting TORs left over from 3A.2 (a small hardening epic)
   or deployment / QA work that has TORs of its own.

Remove phases with no work. Name phases after the milestone ("Scorecard export", "Supplier
onboarding"), not the layer. Dependencies between epics are functional — "needs auth", "needs
the scorecard list" — never architectural ("needs the data layer"); an epic that only needs the
skeleton depends on Epic 0 alone, which is what makes slices parallelizable.

**Phases that hold a task epic.** Keep each one: its number, name, folder,
rows and sidecars. Foundation goes into Phase 1, kept or new;
every other phase of this plan is new and numbered after the highest one kept. (A phase whose index has
no epic row is not kept: reuse its folder, renamed, or remove it.) Do not plan
again what a task epic delivers (a CI pipeline, say).

Proceed to Step 3C.

## Step 3B: Brownfield — Delta Derivation

3B.1 Load the Delta, 3B.2 Map TOR Deltas Against Existing Plan, 3B.3 Form New Epics: in
`${CLAUDE_PLUGIN_ROOT}/skills/plan-project/BROWNFIELD.md`. It ends at Step 3C.

## Step 3C: Removal Epics (Both Modes)

Removal epics, requirements that only state a removal, and task epics: in
`${CLAUDE_PLUGIN_ROOT}/skills/plan-project/REMOVAL_AND_TASK_EPICS.md`. Read it when `check` has an F finding
with `kind: removal-missing`, a live unassigned row is satisfied only by code being absent, or the
user names work with no requirement of its own — a pipeline, a toolchain upgrade, or a platform check
re-running Complete epics on another system (now or in Step 4's rounds) — or Step 3B.3 plans its skeleton as a task epic; otherwise proceed to Step 4.

## Step 4: Negotiate with the User

Present the full epic breakdown for approval. Do NOT write any files yet.

### Present the Plan

```
## Proposed Implementation Plan

### Phase Overview

| Phase | Name | Epics | TOR IDs Covered | Key Deliverables |
|-------|------|-------|-----------------|------------------|
| 1 | [Name] | [N] | [count] | [1-line summary] |
| ... | ... | ... | ... | ... |

### Epic Breakdown

| Phase | Epic | Name | Dependencies | TOR IDs | Feature Files | Screens | Layers touched |
|-------|------|------|--------------|--------:|---------------|---------|----------------|
| 1 | a3f2K7p | Walking skeleton | — | [N] | 01-app.feature.md | S-01 | all |
| 2 | B9xQr2z | [Capability name] | Epic a3f2K7p | [N] | 02-auth.feature.md | S-02, S-03 | db, api, ui |
| 2 | Rm8Xk2p | Remove CSV export (retires CR-p2Lk9Vb) | — | [N guards, or 0] | 03-export.feature.md | — | api, ui |
| ... | ... | ... | ... | ... | ... | ... | ... |

Mark a removal epic `(retires <CR-ID>)` in its Name cell, and a deferred-decision epic (3A.4) `(waits for a
decision: <the decision>)`; leave the latter out of the session order and the parallel list. In greenfield, also list each existing task
epic, marked `(already planned)`; no count includes it. Under the table, list any Disputed
requirement an epic would own (Step 1 item 4b), and for a brownfield change of stack, what 3B.3 leaves to the user.

The "Layers touched" column is how the user checks that slices are vertical — a domain epic
showing a single layer is a sign the clustering slipped back to layers. Derive the layer names
from the tech stack in `CLAUDE.md` (e.g., `db, api, ui`). For a single-process product (CLI
tool, library) write `single-process` for every epic; the vertical check does not apply.

The "Screens" column appears only when `screens_present = true` — omit it otherwise. List the
`S-NN` IDs the epic delivers, or `—` for an epic with no screen. Greenfield: every screen in `ux/screens.md`
appears in exactly one row (the Application menu and Window rows go to the skeleton; `mockup`
draws no wireframe for them). Brownfield: only screens new on this branch (rows of `ux/screens.md`
absent at `git merge-base <base> HEAD`, `<base>` being `develop` > `main` > `master`) need an owner; the Application menu and Window rows go to a change of
stack's skeleton (3B.3). A new epic that extends an existing screen
may list it with `extends — <what changes>` in the States column of its spec's `## Screens` table (Step 5.2), so start-epic gets the wireframe;
an `extends` row is not ownership and the screen trace ignores it.

### Dependency Graph

[ASCII tree showing dependencies — same format as existing index.md]

### Parallelization Opportunities

[List epics that can be worked on in parallel because they share no dependencies]

### Estimated Scope

- Total epics: [N]
- Total TOR IDs covered: [N]
- Recommended session order: [list epic IDs in order]
```

### Iterate

Ask: "Approve this plan, or tell me what to adjust — merge epics, split epics, reorder, add, or remove."

A task epic (a platform check included) the user names in a round is planned by Step 3C. Iterate until the user approves. Maximum 3 rounds — if the user is still adjusting after 3 rounds, write what's agreed and note open items.

## Step 5: Write the Implementation Plan

### 5.1: Create the Directory Structure

For each new phase, create the directory: `docs/implementation-plan/phase-{N}-{kebab-case-name}/`

Create `docs/implementation-plan/session-handoffs/` if it doesn't exist, with an empty `.gitkeep` so git keeps the folder.

### 5.2: Write Epic Specs

The spec template, its conditional lines, Requirements Anchors and the quality checks: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/PLAN_FILES.md`. The walking-skeleton spec, and the spec of
any epic that drives an output that moves or heats (its **Bench only**), also follow
`${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`; read it if it is not already in context.

**`CLAUDE.md` belongs to the skeleton and the owner.** No other epic spec asks for a `CLAUDE.md`
edit beyond the `**Test directories:**` line: a
person reviews the file every later session follows. A command or note another epic establishes
goes in `docs/architecture.md`; a `CLAUDE.md` change it implies is listed in the Step 8 summary
as a follow-up for the owner.

### 5.3: Write the Phase Indexes, Sidecars, and Stubs

In `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/PLAN_FILES.md`.

### 5.4: Brownfield Changelog Archival

In `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/PLAN_FILES.md`.

## Step 6: Self-Check — Trace TOR IDs to Epics

Before updating CLAUDE.md or presenting the summary, run an explicit post-write self-check.
The per-spec "Quality Checks" in Step 5.2 ask whether each individual spec looks reasonable on
its own. This step asks the more important cross-cutting question: **did every TOR ID from the
requirements baseline land in exactly one epic, explicitly and unambiguously?**

### 6.1: Enumerate TOR IDs

Build a flat list of every live TOR ID — the `live: true` rows of `states` (greenfield: all of
them; brownfield: the unassigned and Waived ones this run planned or deferred). One row per TOR ID. Also include:
- **Removal records** — one row per Step 3C record, keyed `Removal: <CR-ID>`, captured by the
  epic whose sidecar has `retires: <CR-ID>`.
- **Brownfield changelog entries** (if Step 3B.1 consumed a changelog) — every new capability
  not represented as a TOR ID signals a gap in `capture-requirements`; flag it.
- **User negotiation adjustments** — any add/remove/split from Step 4. Keyed as
  `Negotiation: {short-label}`.

### 6.2: Build the Trace Table

Print the table verbatim — it is part of the Step 8 summary. Do not summarize rows away.

```
## Self-Check: TOR ID → Epic Trace

| # | TOR ID | Title | Captured in Epic(s) | Sidecar requirements: field | Explicit? (Y/N) | Ambiguous? (Y/N) |
|---|--------|-------|---------------------|----------------------------|-----------------|-------------------|
| 1 | TOR-01-Afs657G | The tool shall report its version… | Epic a3f2K7p | ✓ | Y | N |
| 2 | TOR-01-Bcd2345 | The tool shall accept --help… | Epic a3f2K7p | ✓ | Y | N |
| 3 | TOR-02-Xyz5678 | The tool shall reject invalid tokens… | (not captured) | — | N | — |
| 4 | Removal: CR-p2Lk9Vb | (retires TOR-03-Csv0001) | Epic Rm8Xk2p | `retires:` ✓ | Y | N |

The Title column comes from `states` (or `tor-lifecycle titles <ids>`), never from a spec.
```

Rules:

- Fill the Captured column from a fresh `states --json` run after Step 5: a row's `epics` lists
  its owners (an epic that waives a TOR is not an owner). A TOR ID must have **exactly one owner**.
  If it has two or more, list all and mark `Ambiguous? Y` — that is a gap: the slice was split
  across layers. Remediate by widening one epic to own the whole behavior and removing the TOR
  from the others (3A.3) — only ever from epics this run wrote or a Not Started one.
- **Explicit? N** — the TOR ID is not in any epic's Requirements Anchors. Gap.
- **Ambiguous? Y** — the TOR ID appears in more than one epic, or an anchors row cites the
  wrong feature file. Gap.
- A removal record with no epic carrying `retires:` for it, or with two, is a gap.
- Out-of-scope items: `Explicit? N/A — deferred: {rationale}`. List explicitly; do not hide.

When `screens_present = true`, print a second table directly below it — `## Self-Check: Screen →
Epic Trace` — one row per `S-NN` in `ux/screens.md` (brownfield: only the screens new on this branch, per Step 4) with columns `Screen | Captured in Epic(s)
(## Screens) | Explicit? (Y/N) | Ambiguous? (Y/N)`. The same rules apply: not in any epic's
`## Screens` section → `Explicit? N`; in two or more → `Ambiguous? Y`; the Application menu and
Window rows trace to the skeleton; a retired screen is `N/A — retired`. With no rows (brownfield,
no new screens), omit the table and say "No new screens".

### 6.3: Remediate and Re-Run

For every gap:

1. Add the missing TOR ID to the relevant epic's Requirements Anchors table and to the sidecar
   `requirements:` field. For a screen gap, add the row to (or remove it from) the epic's
   `## Screens` section so each screen has one owner.
2. If the TOR ID doesn't fit any existing epic's scope, create a new epic per Step 5.2 rules,
   then re-run Step 4 negotiation for that one epic.
3. Re-run the table(s). Iterate until every row is `Explicit? Y` and `Ambiguous? N`, or explicit
   deferral.

Do not proceed to Step 7 with unresolved gaps.

### 6.4: Keep the Final Table

The final passing table is printed as part of Step 8 summary — so the user can audit coverage,
and so future `/start-epic` and `/wrapup-epic` sessions can cross-reference which TOR IDs each epic owns.

## Step 7: Update CLAUDE.md References

Check whether `CLAUDE.md` references the vision, ConOps, and requirements files — in setup's
"Peak Workflow" section or a "Design & Planning Documents" section. `setup` normally writes these
links; this step is the fallback for a project set up before it did, so it runs on every plan.

- **If missing:** Add a section pointing to the documents:
  ```markdown
  ## Design & Planning Documents

  - [Product Vision](docs/product-vision-planning/product-vision.md)
  - [Concept of Operations](docs/product-vision-planning/concept-of-operations.md)
  - [Requirements Baseline](docs/requirements/) — TOR feature files and tracing sidecars
  ```
- **If present** (in either section): Verify the links are correct. Add only a missing link, in the section that already holds the others. Update any stale paths. Never add a second section.

Do NOT perform a full CLAUDE.md audit — that is `/peak-workflow:setup`'s job. Only add or verify the document references.

## Step 8: Commit Gate, Then Present Summary & Next Steps

### 8.1: Commit Gate

`plan-project` is normally the last skill in the `discover` → `capture-requirements` →
`plan-project` chain, and all three explicitly avoid auto-committing. That means by the time
this step runs, the working tree can hold uncommitted output from **all three** stages — not
just what this run wrote. The merge/push commands in 8.2's "Recommended Next Steps" (`SUMMARY_TEMPLATE.md`) only act on
what is committed, so run this gate before presenting them:

1. Run `git status --short`. If the working tree is clean, skip straight to 8.2.
2. If there are uncommitted changes, draft a commit message summarizing everything currently
   uncommitted under `docs/` (and `CLAUDE.md` if this run or an earlier step on this branch updated it) — not only the files this
   run itself wrote — so a discover/capture-requirements run that never got committed earlier in
   the chain is captured too.
3. Use `AskUserQuestion`:
   - Question: `"This docs/ branch has uncommitted changes — commit them now so the merge instructions below are safe to run?"`
   - Options: `["Commit with this message", "Let me edit the message first", "I'll commit myself — skip this"]`
   - **Commit with this message:** stage the specific files (never `git add -A`) and commit.
   - **Let me edit the message first:** ask for the edited message, then commit with it.
   - **I'll commit myself — skip this:** do not commit. Prefix the "Recommended Next Steps"
     block in 8.2 with: `⚠️ Uncommitted changes remain. The merge commands below only merge what
     is committed — commit first, or this work will be silently left out of the base branch.`

Do NOT commit without this confirmation exchange — the gate makes committing an explicit,
visible user decision at the one point it is actually required (immediately before the merge
instructions are printed), not a silent action taken on the skill's own initiative.

### 8.2: Present Summary

The summary template, **Needs attention**, the planning PR body and the brownfield wording: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SUMMARY_TEMPLATE.md`.

Do NOT commit on your own initiative while writing the plan (Steps 1–7). Committing only ever
happens via the explicit Commit Gate in Step 8.1, and only with the user's confirmation.
