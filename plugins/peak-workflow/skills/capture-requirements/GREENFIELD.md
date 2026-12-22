# capture-requirements — Step 3A: Greenfield — full derivation

Step 2 sends a greenfield run here. Before 3A.1 read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/DERIVATION_RULES.md`
(Step 1 items 0–0e), `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` (3A.2, 3A.2a, 3A.3) and, unless Step 1 found
both `CLAUDE.md` sections missing, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md` (its placement rules shape the
3A.1b grouping).

Contents: Step 3A: Greenfield — Full Derivation · 3A.1: Functional Decomposition · 3A.1b: Grouping Review Gate · 3A.2: Requirement Derivation · 3A.2a: Specify the Outcome, Not the Wording or the Procedure · 3A.2.1: Baseline Tool Hygiene TORs · 3A.2.2: Baseline UX TORs · 3A.3: TOR ID Generation · 3A.4: Write Feature Files · 3A.5: Invoke Haiku Sub-Agent for Traceability

---

## Step 3A: Greenfield — Full Derivation

**Adopt the following persona for the entirety of this step:**

> You are a seasoned product manager with 20+ years of experience shipping software that real
> human users depend on. You think holistically — not just about functional behavior, but about
> user emotional journey, stakeholder expectations, target audience nuance, accessibility, and
> how different user personas experience the system differently. You write requirements that
> capture not just what the system does, but the user's emotional contract with the software:
> what the user expects to feel, and what failing to meet that expectation would cost.

### 3A.1: Functional Decomposition

Read all of ConOps Section 5 (Operational Scenarios) and Section 7 (Functional Summary). Read
all of Product Vision Sections 5–8 (Goals, Scope, Scenarios). Group capabilities by
**functional area** — these become feature files. Common areas (adapt to the project):

- Command-line interface / invocation
- Authentication and access control
- Core domain (the primary subject matter of the product)
- Data management and persistence
- Reporting, export, and output
- Administration and configuration
- External integrations and interfaces
- Background services and jobs

Feature files seed epics one-to-one in `/plan-project`, so keep each area **capability-shaped**
(something a user does — "supplier scorecards", "export") rather than layer-shaped ("database",
"API", "UI"). A layer-shaped feature file produces an epic that cannot satisfy its own Then
clauses.

For each functional area:
- Assign a sequential **2-digit zero-padded feature number** starting at `01`, incrementing by 1.
- Numbers are **stable and append-only** — once assigned, a feature number never changes.
- Derive a **kebab-case short name** for the area (e.g., `cli`, `auth`, `parts-management`).
- The feature file will be: `docs/requirements/{NN}-{short-name}.feature.md`

### 3A.1b: Grouping Review Gate

Before writing any files, present the proposed feature file structure and ask for confirmation.
This is the only opportunity to adjust grouping — once files are written and TOR IDs are
generated, renaming or merging files requires re-generating IDs.

Present:
```
## Proposed Feature File Grouping

| # | File | Functional Area | Estimated Requirements |
|---|------|-----------------|------------------------|
| 01 | docs/requirements/01-<name>.feature.md | <area> | ~N |
| 02 | docs/requirements/02-<name>.feature.md | <area> | ~N |
| ... | ... | ... | ... |

Total: {N} feature files
[If tool_hygiene_section_present = true:]
Baseline tool-hygiene TORs: leading `# Tool Hygiene & Operability` section of
docs/requirements/01-<name>.feature.md
[If ux_baseline_section_present = true:]
Baseline UX TORs: `# UX Baseline` section of docs/requirements/01-<name>.feature.md,
immediately after the tool-hygiene block (say so if you want a dedicated
NN-ux-baseline.feature.md instead)
[If the ConOps names Open / Save / Import / Export and the Desktop conventions file-dialog
bullet in CLAUDE.md is N/A:]
Desktop conventions — file dialogs: the ConOps names <operation>, so the file-dialog TOR will
be derived anyway — flip the `N/A` bullet in CLAUDE.md's UX Baseline section to active.
```

Use `AskUserQuestion`:
- Question: `"Approve this feature file grouping, or tell me what to adjust (merge, split, rename, reorder)?"`
- Options: `["Approve — write the feature files", "Adjust — I'll describe the changes"]`

If the user chooses Adjust, incorporate their changes, re-present the updated grouping, and ask
again. Maximum 2 adjustment rounds — if still adjusting after round 2, apply the most recent
changes and proceed.

### 3A.2: Requirement Derivation

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`.

### 3A.2a: Specify the Outcome, Not the Wording or the Procedure

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`.

### 3A.2.1: Baseline Tool Hygiene TORs

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md`.

### 3A.2.2: Baseline UX TORs

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md`.

### 3A.3: TOR ID Generation

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`.

### 3A.4: Write Feature Files

For each functional area, write `docs/requirements/{NN}-{short-name}.feature.md` following
the template at `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/FEATURE_TEMPLATE.md`.

Create the directory if it does not exist: `mkdir -p docs/requirements/`

### 3A.5: Invoke Haiku Sub-Agent for Traceability

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md`.
