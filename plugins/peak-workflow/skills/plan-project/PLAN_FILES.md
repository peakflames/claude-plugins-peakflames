# plan-project — Steps 5.2–5.4: the files the plan writes

Read at Step 5.2, after 5.1, and when Step 6.3 creates an epic. Step numbers with no skill name are plan-project's: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md`, except Step 3B (`BROWNFIELD.md`), Step 3C (`REMOVAL_AND_TASK_EPICS.md`), Steps 5.2–5.4 (`PLAN_FILES.md`) and Step 8.2 (`SUMMARY_TEMPLATE.md`), all beside it, and 3A.1's build rules, in `${CLAUDE_PLUGIN_ROOT}/references/walking-skeleton.md`. `states` and `check` are the lifecycle reports Step 1 item 4b loads; `screens_present` is Step 1 item 6's flag (true when `docs/product-vision-planning/ux/screens.md` exists).

Contents: 5.2: Write Epic Specs (the conditional lines, Populating Requirements Anchors, Quality Checks) · 5.3: Write the Phase Indexes, Sidecars, and Stubs (Greenfield a–d, Brownfield) · 5.4: Brownfield Changelog Archival

---

### 5.2: Write Epic Specs

For each epic, write the spec file following the exact format below (the same format as `/peak-workflow:add`). This format is read by `/peak-workflow:start-epic` and `/peak-workflow:wrapup-epic`.

**File:** `docs/implementation-plan/phase-{N}-{name}/epic-{id}-{kebab-case-name}.md` (where `{id}` is the 7-char alphanumeric ID)

```markdown
# Epic {id}: {Name}

**Phase:** {N} — {Phase Name}
**Status:** Not Started
**Dependencies:** Epic {id1} ({short description}), Epic {id2} ({short description})
**Planned by:** {planner}
**Planned:** {YYYY-MM-DD}
**Plan branch:** {plan-branch}
**Walking skeleton:** yes
**Source:** Issue #{N}

> **Design:** UI epic — `/peak-workflow:start-epic` runs a Design pass with the design skills installed at that time (brand kit, `frontend-design`, shadcn) for {relevant UI elements}.

---

## Description

{2-4 sentences. What is being built and why. Reference the functional areas and user goals this
epic addresses, drawn from the feature files and tracing sidecars.}

## Requirements Anchors

> The TOR requirement IDs listed below are the acceptance criteria and verification baseline for
> this epic. Each ID maps to a Gherkin scenario in the referenced feature file, which is the only
> place its title and text live.
> `/peak-workflow:start-epic` reads each TOR's Given/When/Then to drive implementation and tests.
> `/peak-workflow:wrapup-epic` independently verifies each TOR's Given/When/Then is satisfied.

| TOR ID | Feature File |
|--------|--------------|
| TOR-{NN}-{XXXXXXX} | `docs/requirements/{NN}-{name}.feature.md` |
| TOR-{NN}-{XXXXXXX} | `docs/requirements/{NN}-{name}.feature.md` |

## Done When

**Platform:** {system} — re-checks {target list}; `tor-lifecycle checks {id}` lists the {N} requirements

- [ ] {what must be true} ({command | file | look})

## Removal

**Retires:** {CR-ID} — {record title} ({record date})
**Retired requirements:** {TOR-ID}, {TOR-ID} — no longer requirement(s); their text is in the record
**Code to remove:** {paths from `sweep` and the code those tests exercise}
**Done when:** `tor-lifecycle sweep {retired IDs}` reports nothing, the code above is gone, and
every guard requirement in Requirements Anchors passes. Tests that only proved the old behavior
are deleted, not retargeted.

## Screens

| Screen | Wireframe | States this epic delivers |
|--------|-----------|---------------------------|
| S-NN {Name} | `docs/product-vision-planning/ux/wireframes/S-NN-{kebab}.html` | loading / empty / error / populated |

## Key Components

{List of file paths to create or modify, with brief descriptions. Use the project's actual
directory structure. Separate into ### Backend and ### Frontend subheadings if both are involved.
For a UI epic, list each screen the epic adds or changes and note that it composes from the
skeleton's app shell and design system — no new component library, no new tokens.}
```

**Conditional lines and sections in the template above** — do not carry this guidance into the written spec:

- Include the **Design** note only if the epic involves UI work. Omit it entirely otherwise.
- Always include the three provenance lines, filled at write time — never leave a placeholder: `{planner}` is `git config user.name`, `{YYYY-MM-DD}` is today, and `{plan-branch}` is `git branch --show-current` (the `docs/` branch). `/peak-workflow:status` and `/peak-workflow:start-epic` show them so a teammate can tell who planned an epic.
- Include the `**Walking skeleton:** yes` line only on a walking-skeleton epic: the greenfield Foundation epic (3A.1), or the first epic of a brownfield change of stack (3B.3). Omit it entirely otherwise. `/peak-workflow:start-epic` reads the skeleton's build rules on it, and `/peak-workflow:autopilot` takes that epic for the one that settles `CLAUDE.md`'s undecided values.
- Include the `**Source:** Issue #{N}` line only when the epic was spawned from a specific GitHub issue — rare from `/plan-project`, more common from `/add` after `/triage`. Omit it entirely otherwise.
- Include the `## Removal` section only for a removal epic (Step 3C). Omit it entirely otherwise. A removal epic with no guard requirements keeps the Requirements Anchors heading with the line `None — a removal epic; see Removal.` in place of the table, and leaves out the Requirements Anchors blockquote.
- Include the `## Done When` section only for a task epic (Step 3C, "Task epics"), with the items the user confirmed; its `**Platform:**` line only for a platform check, with {N} filled in from 5.3 b's `checks` run. A task epic keeps the Requirements Anchors heading with the line `None — a task epic; see Done When.` in place of the table, and leaves out the Requirements Anchors blockquote.
- An epic that waits for a decision (3A.4, "Deferred-decision epics") keeps the Requirements Anchors heading with this text in place of the blockquote and table: `None — waiting for a decision: <the decision>. Once it is made, on a docs/ branch, run /peak-workflow:discover <the decision and its answer>, also when the answer is no: it records the decision. When the answer changes something a user or another system can observe, go on there with /peak-workflow:capture-requirements, then /peak-workflow:plan-project, which puts the new requirements in this epic; it can be started once that branch merges and its dependencies are done. Otherwise discover removes this epic.`
- Include the `## Screens` section only for a UI epic when `screens_present = true` (Step 1 item 6). Omit it entirely otherwise. A screen appears in **exactly one** epic's Screens table — the skeleton owns every `S-NN` the `# Note: reference screen` line names (the list screen and, when listed, its form screen), or, with no such line, the reference screen `walking-skeleton.md` picks and any other screen its anchors name, plus, on a sign-in project, the sign-in screens that file gives it; a slice owns the other screens its TORs name, and a slice that extends a skeleton-owned screen does not re-list it as owner. Brownfield: a slice that extends an existing screen may list it with `extends — <what changes>` in the States column (Step 4); that row is not ownership. Copy the name verbatim from `ux/screens.md`, and the wireframe path verbatim from its `Wireframe` column, resolved under `docs/product-vision-planning/ux/`; a screen marked `n/a — not data-bearing` lists `populated` only. The Application menu and Window rows (desktop apps) carry `—` in that column and write `—` here — `mockup` draws no wireframe for them; their contract is the `ux/screens.md` row and the Desktop conventions TORs. `/peak-workflow:start-epic` reads the wireframes as the layout contract and `/peak-workflow:wrapup-epic` checks fidelity against them.

**Populating Requirements Anchors:**

`/plan-project` has a natural advantage — Step 3A.2/3B.2 already groups TOR IDs by
capability slice. For each epic, list every TOR ID assigned to it:
- Copy the TOR ID verbatim from the feature file.
- Set Feature File to the relative path from the repo root (e.g., `docs/requirements/01-cli.feature.md`).
- Write no title: titles live only in the feature file (Step 1 item 4b says where shown titles come from).

If a TOR ID from the feature file cannot be assigned to any epic in the plan, that is a
coverage gap — raise it in the Step 6 self-check, do not silently omit it.

### Quality Checks Before Writing Each Spec

- [ ] Every TOR ID in the Requirements Anchors table exists in the cited feature file with an exact ID match
- [ ] The anchors table has exactly two columns, `TOR ID | Feature File`, and every ID is live (no retired or superseded ID)
- [ ] Feature file paths are correct relative paths from the repo root
- [ ] Key Components reference realistic directories and follow the project's naming conventions
- [ ] The Description explains *why*, not just *what*
- [ ] Dependencies are accurate — no circular references

### 5.3: Write the Phase Indexes, Sidecars, and Stubs

**Greenfield:**

a. **Phase indexes** — for each phase, write `docs/implementation-plan/phase-{N}-{name}/index.md` (a phase kept because it holds a task epic, 3A.4: append this plan's rows at the bottom of its index and change nothing else in it):

```markdown
# Phase {N}: {Phase Name}

| Epic | Name | Dependencies |
|------|------|--------------|
| {id} | [{Epic Name}](epic-{id}-{slug}.md) | {dep1}, {dep2} |
```

   - Dependencies column: comma-separated epic IDs of direct dependencies. Use `—` when there are none.
   - One row per epic in this phase, in the order they appear in the Step 4 breakdown.
   - Epic IDs are verbatim (7-char alphanumeric for new epics).

b. **Status sidecars** — create `docs/implementation-plan/status/` and write `epic-{id}.md` for every epic this plan adds:

```
status: Not Started
owner: —
implemented: —
completed: —
handoff: —
requirements: TOR-{NN}-{XXXXXXX}, TOR-{NN}-{XXXXXXX}
retires: CR-{XXXXXXX}
kind: task
platform: {system}
checks: {epic IDs or TOR IDs}
```

The `retires:` line is written only for a removal epic (Step 3C), naming its record; omit it for
every other epic. `kind: task` is written only for a task epic (with `requirements: —`), and
`platform:` and `checks:` only for a platform check; omit them for every other epic. After writing
a platform check's sidecar, `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" checks <id>` must
exit 0. The `requirements:` field lists every TOR ID covered by this epic (verbatim from the Requirements
Anchors table). This is the mechanism by which `/peak-workflow:status` derives requirements
coverage. For an epic with no TOR IDs (a task epic, a removal epic with no guard requirement, one that waits for a decision), use `requirements: —`.
The `owner:` field stays `—` until `/peak-workflow:start-epic` sets it to the person who starts the
epic.

c. **README.md** — create `docs/implementation-plan/README.md` with the project lifecycle prose:

````markdown
# [Project Name] — Implementation Plan

## Quick Start for New Session

1. Run `/peak-workflow:status` for the live cross-phase dashboard (includes Requirements Coverage)
2. Run `/peak-workflow:start-epic <id>` to begin an epic (use the 7-character alphanumeric ID from the phase index)
3. Claude Code reads the epic spec, loads TOR requirements from feature files, enters plan mode, and plans the work from each TOR's Given/When/Then
4. When implementation is done, open a new session: `/peak-workflow:wrapup-epic <id>`
5. If stopping early: `/peak-workflow:pause`

## Epic Lifecycle

```
Not Started → In Progress → Implemented → Complete
                  ^              ^             ^
    /peak-workflow:start-epic  /peak-workflow:start-epic  /peak-workflow:wrapup-epic
          (begins)           (finishes)      (independent review)
```

Each epic's status sidecar includes a `requirements:` field listing the TOR IDs the epic covers.
`/peak-workflow:status` uses these fields to compute the Requirements Coverage dashboard.
````

d. **Stub index** — create `docs/implementation-plan/index.md` as a thin pointer:

```markdown
# Implementation Plan

This project uses the per-phase index layout. See:

- `README.md` — project overview and lifecycle
- `phase-*/index.md` — per-phase epic registries (epic ID, name, dependencies)
- `status/epic-<id>.md` — per-epic status sidecars (includes requirements: field)
- Run `/peak-workflow:status` for the live cross-phase dashboard (includes Requirements Coverage)
```

Skills do not read or write this stub after initial creation — it is a human-readable pointer only.

**Brownfield:** For each new epic, append a row to the relevant `docs/implementation-plan/phase-{N}-{name}/index.md` at the **bottom** of the file (use insertion order — random IDs have no meaningful sort order); a new phase gets its index as Greenfield a. writes it. Create `docs/implementation-plan/status/epic-{id}.md` for each new epic. Preserve all existing phase index rows and their sidecar files exactly as they are, except a Not Started epic whose requirements 3B.2 or Step 6.3 changes (its spec, sidecar `requirements:` and, for one that waited for a decision, its row's Dependencies), or that 3B.2 deletes.

### 5.4: Brownfield Changelog Archival

If Step 3B.1 consumed a changelog on the "exactly one unprocessed" path, mark it processed by appending a `.processed` suffix to the filename. This prevents the next `/plan-project` run from re-consuming it, while preserving the original discovery timestamp embedded in the filename:

```
docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md
  → docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md.processed
```

Do **not** re-timestamp the file — the original timestamp is the discovery time and carries historical meaning. The `.processed` suffix is the "consumed" marker. If Step 3B.1 read a changelog this branch had already archived, or fell through to delta analysis, skip this step — there is nothing to archive.

Proceed to Step 6.
