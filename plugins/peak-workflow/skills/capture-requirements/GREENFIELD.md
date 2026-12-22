# capture-requirements — Step 3A: Greenfield — full derivation

Step 2 sends a greenfield run here. Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/DERIVATION_RULES.md`
(Step 1 items 0–0e) first.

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

For each functional area, derive discrete "The {subject} shall …" requirements. Each
requirement must be:

- **Authored as a single Scenario where the title carries the full shall statement.** The
  Scenario title is the formal requirement; the Given/When/Then is the verification procedure
  that demonstrates it. There is no separate "Requirement:" or "Verification:" field — one
  Scenario, two roles. See `FEATURE_TEMPLATE.md` "Core Principle" for the full rationale.
- **Independently verifiable** — one Given/When/Then per requirement, testable in isolation.
- **About the product** — the subject of the shall statement is the product, and someone who
  uses, operates or installs it would notice if it stopped being true. Not requirements: how the
  tests run, test doubles and fixtures, lint and build output, the CI and release pipeline (what
  runs on a push or a tag), repository layout, the developer workflow — those are conventions and go in `CLAUDE.md` (its Verification & Quality Gates or
  Important Reminders). The boundary: "the installed app ignores test-only settings" is about the
  product and stays; "the tests use an isolated home folder" is not; what the installed package
  does (its installer, its updates) is about the product, how the release is built and published
  is not. When the one who would
  notice is an attacker or a checker, not a user — a Content Security Policy, an audit trail, an
  accessibility rule — ask it of them: an attacker who could now run injected script, an auditor
  who finds an entry missing. Those are about the product.
- **Observable from the outside** — black-box, testable without reading source code.
- **Traceable** — maps to at least one of: a ConOps scenario step, a PV section/goal, or a
  legitimate implicit user expectation surfaced by the PM persona.
- **Faked boundaries and the other Step 1 items** — also write the TORs Step 1 items 0, 0b, 0d
  and 0e require (a sign-in provider's round-trip, a hazard's Safety TOR, each faked boundary's
  real-thing TOR, a static SPA's backup round-trip); derivation from the ConOps alone does not reach them.
- **Not an idea already decided against** — run the re-litigation check (L4) once per
  functional area before writing its requirements.
- **At the outcome level** — exact only where the detail is the requirement (3A.2a). UI copy,
  control labels, and layout stay out of the TOR; so do click-by-click procedure, counts, order,
  or timings the title does not promise, and a second When/Then the title does not state.

One ConOps scenario step often yields **multiple requirements**:
- The positive/happy path
- The negative path (invalid input, unauthorized access, unavailable resource)
- Edge cases (boundary values, empty states, maximum limits)
- Error handling and user feedback (what the system communicates when things go wrong)
- Accessibility and usability expectations (where applicable)

When `screens_present = true`, Givens and Whens name screens exactly as the inventory does —
`the Orders List (S-01)` — never a paraphrase, so the wireframe, the ConOps step, and the TOR
agree on one name. Actions are named by what they do, not by their control's text (3A.2a). Each
data-bearing screen's empty and error states (from the inventory's `## States`) are explicit
negative-path requirements, one TOR each, asserting what the state tells the user and that it
offers the call-to-action or retry — the state's visible text stays in `ux/screens.md` — except
the reference screen(s), whose empty and error states are already the 3A.2.2 Screen states TORs.

### 3A.2a: Specify the Outcome, Not the Wording or the Procedure

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/OUTCOME_RULES.md`.

### 3A.2.1: Baseline Tool Hygiene TORs

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md`.

### 3A.2.2: Baseline UX TORs

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BASELINE_TORS.md`.

### 3A.3: TOR ID Generation

For each requirement, generate a TOR ID using:

```bash
LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7
```

Format: `TOR-{NN}-{XXXXXXX}` where `{NN}` is the feature number and `{XXXXXXX}` is the
7-character random alphanumeric suffix.

**Validation rules:**
- If the 7-char string contains only digits, regenerate.
- Ensure uniqueness across all IDs generated in this run AND all existing TOR IDs collected
  in Step 1 item 4. Regenerate on collision.

Example valid IDs: `TOR-01-Afs657G`, `TOR-02-Xyz5678`, `TOR-01-Bcd2345`

### 3A.4: Write Feature Files

For each functional area, write `docs/requirements/{NN}-{short-name}.feature.md` following
the template at `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/FEATURE_TEMPLATE.md`.

Create the directory if it does not exist: `mkdir -p docs/requirements/`

### 3A.5: Invoke Haiku Sub-Agent for Traceability

After all feature files are written, invoke a Haiku sub-agent using the `Agent` tool with
`model: "haiku"`. Brief it with exactly this prompt (substitute actual file paths):

> Read every `.feature.md` file in `docs/requirements/`. For each, produce a corresponding
> `.feature.tracing.json` sidecar following the template at
> `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_TEMPLATE.md`. The sidecar has
> exactly one entry per `Scenario:` in its feature file — trace only those IDs, never read
> `docs/requirements/changes/`, and never write a `title` field or a top-level `generated` key.
> Keep any existing `rationale` value exactly as it is and never write one yourself. For each TOR
> ID's scenario, find the most specific matching section in
> `docs/product-vision-planning/product-vision.md` and the most specific scenario step in
> `docs/product-vision-planning/concept-of-operations.md`. Write paraphrases in your own words
> — do not copy source text. Read the `Tool Hygiene & Operability` and `UX Baseline` sections
> of `CLAUDE.md`. Scenarios under the `# Tool Hygiene & Operability` banner or the
> `# UX Baseline` banner trace to `CLAUDE.md` — record them under `traces_to.claude_md`,
> citing `section` (`Tool Hygiene & Operability` or `UX Baseline`) and copying the bold label
> verbatim into `line` (for Desktop conventions, `Desktop conventions — <bullet>`); never
> record them as `orphan_requirement`. Scenarios under the `# Safety` banner trace to the ConOps
> §8 `What Must Never Happen` table — record them under `traces_to.conops` with `scenario: "§8"`,
> `step: null`, and the hazard row paraphrased; never as `orphan_requirement`. The requirements
> listed below as `<TOR ID> — <boundary name>` are real-thing TORs written for faked boundaries:
> record each under `traces_to.claude_md` with `section: "Faked boundaries"` and `line` the
> boundary name verbatim, in addition to any vision or ConOps trace; never as
> `orphan_requirement`. <list the `<TOR ID> — <boundary name>` pairs from Step 1 item 0d, or "none">
> <static SPA only:> `<TOR ID>` is the backup round-trip TOR (Step 1 item 0e): record it under
> `traces_to.claude_md` with `section: "Tech Stack"` and `line` `bun-static-spa-stack.md — backup`,
> plus any vision or ConOps trace; never as `orphan_requirement`. If no credible
> trace can be found for a requirement, record it under `coverage_gaps` with
> `gap_type: "orphan_requirement"`. Also enumerate ConOps scenario steps and PV goals not
> covered by any TOR ID and record those under `coverage_gaps` with
> `gap_type: "uncovered_source"` in the most relevant feature file's sidecar. Do NOT modify
> any `.feature.md` file: if one holds a `# Note:` block (other than the
> `# Note: reference screen(s)` line under `# UX Baseline`) or an AMENDED / REVISED /
> SUPERSEDED / MODIFIED / CHANGE-CONTROL marker, list it by file and line in your report. Do NOT
> commit. After processing all files, report one line per feature file: filename, TOR count,
> gap count — then any marker lines found.

If the sub-agent reports a note or marker line, move its content into the matching tracing
entry's `rationale` (or drop it if it is change history — that belongs in a Change Record) and
delete the line from the feature file.

Wait for the sub-agent to complete before proceeding to Step 4.
