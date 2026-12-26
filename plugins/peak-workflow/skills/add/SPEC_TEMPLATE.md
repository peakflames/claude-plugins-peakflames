# add — Step 6: the epic spec's required structure

Read at Step 6 for every epic, and by the adopt form at Step 2.0c item 6. Step numbers with no skill name are add's: in `${CLAUDE_PLUGIN_ROOT}/skills/add/SKILL.md`, except Step 2.0b (`REMOVAL_EPICS.md`), Step 2.0c (`ADOPT.md`), Step 2.0d (`TASK_EPICS.md`) and Step 6's template with its conditional lines (`SPEC_TEMPLATE.md`), all beside it.

---

### Required File Structure

```markdown
# Epic {id}: {Name}

**Phase:** {N} — {Phase Name}
**Status:** Not Started
**Dependencies:** Epic {id1} ({short description}), Epic {id2} ({short description})
**Planned by:** {planner}
**Planned:** {YYYY-MM-DD}
**Plan branch:** {plan-branch}
**Source:** Issue #{N}

> **Design:** UI epic — `/peak-workflow:start-epic` runs a Design pass with the design skills installed at that time (brand kit, `frontend-design`, shadcn) for {relevant UI elements}.

---

## Description

{2-4 sentences. What is being built and why. Reference the functional areas and TOR requirements
this epic addresses. Explain the motivation — user request, architectural need, or gap in
coverage.}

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

{List of file paths that will be created or modified, with a brief description of each. Use the
project's actual directory structure. Separate into ### Backend and ### Frontend subheadings if
both are involved.}
```

**Conditional lines and sections in the template above** — do not carry this guidance into the written spec:

- Include the **Design** note only if the epic involves UI work. Omit it entirely otherwise.
- Write `**Dependencies:** —` when there are none.
- Always include the three provenance lines, filled at write time — never leave a placeholder: `{planner}` is `git config user.name`, `{YYYY-MM-DD}` is today, and `{plan-branch}` is `git branch --show-current`. `/peak-workflow:status` and `/peak-workflow:start-epic` show them so a teammate can tell who planned an epic.
- Include the `**Source:** Issue #{N}` line only when a source issue number is known — i.e., `$ARGUMENTS` arrived with an `[issue #<N>]` prefix in Step 2.0. Omit the line entirely otherwise.
- An adoption epic (Step 2.0c) is written `**Status:** Complete`, with its `## Adoption` section
  after Requirements Anchors and no Screens or Design note. Omit that section entirely otherwise.
- Include the `## Removal` section only for a removal epic (Step 2.0b). Omit it entirely otherwise. A removal epic with no guard requirements keeps the Requirements Anchors heading with the line `None — a removal epic; see Removal.` in place of the table, and leaves out the Requirements Anchors blockquote.
- Include the `## Done When` section only for a task epic (Step 2.0d), with the items Step 2.0d
  item 3 confirmed; its boxes stay unticked (the handoff and the wrapup report record each
  result). Its `**Platform:**` line only for a platform check, with {N} filled in from Step 7 item 2's `checks` run. A task epic keeps the Requirements
  Anchors heading with the line `None — a task epic; see Done When.` in place of the table, and
  the Requirements Anchors blockquote is left out.
- Include the `## Screens` section only for a UI epic when `ux/screens.md` exists (Step 1 item 5). Omit it entirely otherwise. Rows are the screens confirmed in Step 2.2, name copied verbatim from `ux/screens.md` and wireframe path copied verbatim from its `Wireframe` column, resolved under `docs/product-vision-planning/ux/`; a screen marked `n/a — not data-bearing` lists `populated` only. The Application menu and Window rows (desktop apps) carry `—` in that column and write `—` here — `mockup` draws no wireframe for them; their contract is the `ux/screens.md` row and the Desktop conventions TORs. A screen is owned by exactly one epic; an `extends — …` row is not ownership.

**Populating Requirements Anchors:**

Use the confirmed TOR ID set from Step 2.2:
- Copy each TOR ID verbatim.
- Set Feature File to the relative path from the repo root (e.g., `docs/requirements/01-cli.feature.md`).
- Write no title: titles live only in the feature file.

Do not paraphrase or summarize TOR IDs — verbatim accuracy is required for downstream skills
(`start` and `wrapup`) to locate the scenario in the feature file.
