---
name: capture-requirements
description: |
  Derives formal Gherkin-style TOR requirements (.feature.md files) from product-vision.md and
  concept-of-operations.md. Main agent adopts a seasoned-PM persona to author feature files
  autonomously; Haiku sub-agent verifies traceability and writes .feature.tracing.json sidecars.
  Changes to merged requirements (reword, supersede, retire, record as pending, uphold) each leave a
  Change Record in docs/requirements/changes/. With a TOR ID argument it amends that one
  requirement (e.g. one that changed since it was verified, or one known to be wrong).
  User reviews via the docs/ branch and merge — there is no inline interview.
  Run after /peak-workflow:discover and before /peak-workflow:plan-project.
  Triggers on: "capture requirements", "derive requirements", "write feature files",
  "create TOR requirements", "formalize requirements", "establish requirements baseline",
  "generate TOR IDs", "requirements capture", "amend requirement", "retire requirement",
  "supersede requirement".
argument-hint: "[TOR-ID description | brownfield-description | blank for auto-derivation from vision + ConOps]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are deriving a formal requirements baseline from the project's product vision and concept of
operations documents, producing Gherkin-style `.feature.md` files with `TOR-NN-XXXXXXX`
requirement IDs (TOR: Tool Operational Requirement, a term from RTCA DO-330). This skill operates **autonomously** — no interview occurs during
derivation. The only questions are the named decisions: the grouping gates (3A.1b,
3B.3b), the per-requirement choice for a change to a merged requirement (3B.2, 3C), the
re-litigation check (L4), and the follow-up offers in Step 7. The user reviews the output via
the `docs/` branch and the merge event is the approval gate.

The user's request / brownfield description: $ARGUMENTS

This skill's files refer to it as **the request above**; it is never repeated.

## Plain Words in Output

Every question, summary, review list and hand-off this skill prints follows
`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: say what changes in which file and what it
costs, say what does not happen when a word could be misread, and define every plugin term where
it is first used.

## Files in this skill

`SKILL.md` holds the guards, the mode chooser (Step 2) and the steps every run takes. The rest is in
files beside it, each read as `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/<FILE>`. A step that cites a section by number (3A.3, 3B.4,
L5) means: read it in the file this table names.

| File | Holds | Read by |
|---|---|---|
| `DERIVATION_RULES.md` | Step 1 items 0–0e | Greenfield and Brownfield, before their first step (the persona, items 0–0e) |
| `WRITING_RULES.md` | 3A.2, 3A.2a, 3A.3 | every mode, before writing or changing requirement text or making an ID |
| `LIFECYCLE_RULES.md` | L1–L5 | a run with Change Records, or one that changes, withdraws or extends a merged requirement (with no records, L4's search can only come back empty) |
| `GREENFIELD.md` | Step 3A | a greenfield run |
| `BASELINE_TORS.md` | 3A.2.1, 3A.2.2 | Greenfield before 3A.1 (unless both `CLAUDE.md` sections are missing); Brownfield when the UX Baseline section was added after the first capture |
| `BROWNFIELD.md` | Step 3B (3B.1–3B.3b) | a brownfield run |
| `TRACING_STEPS.md` | 3A.5, 3B.4 | any step that runs the traceability sub-agent |
| `AMEND_MODE.md` | Step 3C | TOR-ID mode; Brownfield 3B.2 for a Disputed requirement (3C step 3) |
| `REWORD_BATCH_MODE.md` | Step 3D | Reword Batch mode; Add mode for its ship mode |
| `ADD_MODE.md` | Step 3E | Add mode; an L5 Split or Reword Apply for item 3 (joining an epic); add's adopt form, for item 3's options |
| `SUMMARY.md` | Step 4 trace table, Step 7 summaries, 7.1 offers | Steps 4 and 7 |
| `FEATURE_TEMPLATE.md`, `TRACING_TEMPLATE.md`, `CHANGE_RECORD_TEMPLATE.md`, `REWORD_REVIEW_TEMPLATE.md` | file templates | where a step names them |

---

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format. In this skill's files the helper is written `tor-lifecycle`; an exit 2 or 3 from it
is a data or install problem: print its output and stop.

## Step 0: Branch Guard

**Right after the Format Guard:**

1. Run `git branch --show-current`. Capture the result as `<current-branch>`. The mode comes
   from the request (Step 2): **TOR-ID mode** when it starts with a `TOR-NN-XXXXXXX` ID; **Reword
   Batch mode** (Step 3D) when it starts with `reword-batch`, or is a doctor plan step `Reword
   over-specified requirements — draft | apply (plan …, step …)` (an **Apply** is `reword-batch
   <review file>` or `… — apply (plan …)`, its list a `rewording-review-*.md` file; anything else
   starts the **Draft**); **Add mode** (Step 3E) when it starts `Add requirements` and ends
   `(plan …, step …)`.
1b. **Uncommitted work (TOR-ID, Reword Batch and Add modes, on any branch).** If `git status
   --porcelain` lists a change under `docs/requirements/`, `docs/product-vision-planning/` or
   `docs/implementation-plan/`, or in a test file that names one of the request's TOR IDs (Add mode: each entry's `test <path::name>` file, the entries being in the plan step the request
   names — their form is in `ADD_MODE.md`; Reword Batch: the IDs in the plan step's entries, or in the
   review list for an Apply), stop,
   name those files and ask the user to commit or stash them first. Other uncommitted changes stay
   as they are (a new branch carries them, and this skill stages only its own files, by path).
2. **TOR-ID, Reword Batch or Add mode, on `develop`, `main`, or `master`:** this change has a
   branch of its own, so create it instead of stopping — `docs/amend-<tor-id-lowercased>` for
   TOR-ID mode, `docs/reword-<stamp>` for a Reword Batch, `docs/add-<stamp>` for Add mode
   (`<stamp>` = `date +%Y-%m-%d-%H-%M`, taken once; the Draft and the Apply each get their own). A Reword Batch **Apply** whose review list is
   not on the base (it was left on its Draft branch, or its pull request is not merged) runs on
   that list's branch instead: check it out and continue at Step 1. If `git rev-parse
   --abbrev-ref @{u} 2>/dev/null` succeeds (the branch tracks a remote), run `git pull
   --ff-only`; then run `git checkout -b <that branch>` and continue at Step 1. If that branch already exists: merged into the base (`git merge-base
   --is-ancestor`) → `git branch -D` it and create it again; unmerged → ask via `AskUserQuestion`
   `["Continue on the existing branch", "Stop"]`.
3. Otherwise, if `<current-branch>` is `develop`, `main`, or `master` — stop immediately:

   > `capture-requirements` modifies the requirements baseline (feature files, tracing sidecars).
   > These changes must travel through a `docs/{task-short-name}` branch so the merge event
   > serves as the approval gate. Run `/peak-workflow:discover` first — it will create the
   > `docs/` branch and chain into here. Or create the branch manually:
   > ```bash
   > git checkout -b docs/{task-short-name}
   > ```

4. If `<current-branch>` does **not** start with `docs/` (and is not develop/main/master) —
   warn the user but allow continuation:
   > Current branch (`<current-branch>`) is not a `docs/` branch. Proceeding will mix
   > requirements changes with other work on this branch.

   Use `AskUserQuestion`:
   - Question: `"Current branch is not a docs/ branch. Continue anyway, or stop to create one?"`
   - Options: `["Continue on this branch", "Stop — I'll create a docs/ branch first"]`

   If the user chooses Stop, end here.

5. If `<current-branch>` starts with `docs/` — continue. No action needed.

---

## Step 1: Load Context

0–0e. **Derivation rules** — items 0 (sign-in projects), 0b (Safety), 0c (operator-observed
   TORs), 0d (faked boundaries) and 0e (backup, static SPA) — are in
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/DERIVATION_RULES.md`. Greenfield (3A) and Brownfield (3B)
   read it before their first step; the other modes skip these items.

**TOR-ID mode** (the request above starts with a TOR ID — Step 2) amends one existing
requirement and derives nothing new: skip item 1's two missing-section questions (no baseline TORs
are derived), and read the vision and ConOps in items 2–3 only as context for L3 and the
vision/ConOps rewrite in 3C — a missing or thin one is not a stop. If any stop ends this mode
before a file changed and Step 0 created the branch, run `git checkout <base>` and
`git branch -D docs/amend-<tor-id-lowercased>`.

**Add mode** (Step 3E) is read the same way: it skips items 0–0e, item 1's missing-section
questions and the baselines, reads `CLAUDE.md` for the test command and `**Test directories:**`,
and reads the vision and ConOps only where an entry's behavior is unclear — a missing or thin one
is not a stop. A stop that ends it
before a file changed removes its `docs/add-<stamp>` branch as TOR-ID mode's cleanup does.

**Reword Batch mode** (Step 3D) is read the same way, and the same cleanup applies to its
`docs/reword-<stamp>` branch when a stop (Step 3D Draft item 1's open-list stop, say) ends it before
a file changed: it derives nothing, so it skips items 0–0e,
item 1's missing-section questions and the Tool Hygiene and UX baselines; it reads `CLAUDE.md` for
the test command and the `**Test directories:**` line, and the vision and ConOps only where an
entry's requirement is unclear. A missing or thin vision or ConOps is not a stop.

1. Read `CLAUDE.md` at the repo root. Capture: project name, tech stack, the test command and the
   `**Test directories:**` line (L3 step 3 and a reword's proof use them), any custom
   `docs/requirements/` path override (default is `docs/requirements/`). Do not re-read if
   already in context. Specifically capture, if present:
   - **`Tool Hygiene & Operability` section** — Project type and the active (non-`N/A`)
     mechanism declarations. These drive the baseline TORs in Step 3A.2.1; set
     `tool_hygiene_section_present = true` when the section exists. Record the
     Project type; if the section is absent, infer it from the Tech Stack section
     (Electron / Tauri → Desktop app; web framework or "frontend" → Web app; otherwise treat the
     project as non-UI — CLI tool, Service, Library, or Embedded — and set
     `ux_baseline_section_present = false` silently).
   - **`UX Baseline` section** — Presence, the **Design system** declaration (a declaration
     for the walking skeleton, not a TOR), and the active (non-`N/A`) TOR lines. These drive
     the baseline UX TORs in Step 3A.2.2. Set `ux_baseline_section_present = true` when the
     section exists.
   - **`Security Baseline` section** — Note its presence. Security Baseline items are NOT
     derived as TORs (they are negative invariants); they are passed forward to `/start-epic`
     and `/wrapup-epic` via CLAUDE.md, which is auto-loaded on every session.

   If the `Tool Hygiene & Operability` section is missing, warn but allow continuation
   (the project may pre-date this convention or be opting out):
   > `Tool Hygiene & Operability` section not found in `CLAUDE.md`. Baseline tool-hygiene
   > TORs (version exposure, log startup stamping, logging convention, exit codes,
   > stdout/stderr discipline, error-message standards) will NOT be derived. To enable
   > baseline TORs, run `/peak-workflow:setup` to add the section, then re-run
   > `/peak-workflow:capture-requirements`. Continuing without baseline TORs.

   Use `AskUserQuestion`:
   - Question: `"Tool Hygiene & Operability section is missing from CLAUDE.md — continue without baseline TORs, or stop to run /setup first?"`
   - Options: `["Continue without baseline TORs", "Stop — I'll run /peak-workflow:setup first"]`

   If the user chooses Stop, end here. Otherwise, set an internal flag
   `tool_hygiene_section_present = false` and proceed; Step 3A.2.1 will be skipped.

   If the `UX Baseline` section is missing **and** the Project type is a UI type (Web app,
   Desktop app, or Hybrid with a UI), warn but allow continuation. For CLI / Service / Library /
   Embedded projects set `ux_baseline_section_present = false` silently — the section does not apply.
   > `UX Baseline` section not found in `CLAUDE.md`. Baseline UX TORs (screen states,
   > keyboard & focus, forms, destructive actions, progress feedback, layout floor, contrast,
   > reduced motion, navigation, desktop conventions) will NOT be derived. To enable them,
   > run `/peak-workflow:setup` to add the section, then re-run
   > `/peak-workflow:capture-requirements`. Continuing without baseline UX TORs.

   Use `AskUserQuestion`:
   - Question: `"UX Baseline section is missing from CLAUDE.md — continue without baseline UX TORs, or stop to run /setup first?"`
   - Options: `["Continue without baseline UX TORs", "Stop — I'll run /peak-workflow:setup first"]`

   If the user chooses Stop, end here. Otherwise, set `ux_baseline_section_present = false`
   and proceed; Step 3A.2.2 will be skipped.
2. Read `docs/product-vision-planning/product-vision.md`. If missing or skeleton (no
   substantive `## 2. Problem Statement` content), stop:
   > Run `/peak-workflow:discover` first to produce the product vision document.
3. Read `docs/product-vision-planning/concept-of-operations.md`. If missing or skeleton, stop
   with the same message.
3a. Read `docs/product-vision-planning/ux/screens.md` if it exists (written by
    `/peak-workflow:mockup` on UI projects). Capture every screen's `S-NN` ID, name, primary
    actions with their control text, and its four states (or `n/a — not data-bearing`). Set
    `screens_present = true`; Steps 3A.2, 3A.2.2, 4, and 5 use it. If absent, set it `false`
    silently — CLI / Service / Library / Embedded projects never have one.
4. Glob `docs/requirements/*.feature.md`. For each file found, capture:
   - The feature number `{NN}` from the filename prefix (e.g., `01` from `01-cli.feature.md`)
   - All existing TOR IDs (parse every `Scenario: [TOR-NN-XXXXXXX]` line)
   - The highest existing feature number (to determine the next available `{NN}`)
5. Glob `docs/requirements/*.feature.tracing.json`. Note which feature files already have
   tracing sidecars.
6. **Base branch.** `<base>` = the first of `develop`, `main`, `master` that exists
   (`git rev-parse --verify --quiet <name>`). Step 4 checks the branch against it, and a
   requirement counts as **merged** when it is on `<base>` (L1).
7. **Change Records.** List `docs/requirements/changes/*.toml` (the folder may not exist yet).
   Records are history: never edit one that is already on `<base>`.

Report the detected state:
```
Requirements baseline state:
- Existing feature files: [N]
- Highest feature number: [NN] (next available: [NN+1])
- Existing TOR IDs: [count]
- Tracing sidecars present: [count]
- Change Records: [count]
- Base branch: [<base>]
- UX screens.md: [none / N screens, S-01–S-NN]
```

---

## Step 2: Detect Greenfield vs Brownfield

**Reword Batch mode** = the request starts `reword-batch` (or `Reword over-specified
requirements`, a doctor plan step). Proceed to Step 3D; skip the changelog lookup below.

**Add mode** = the request above starts `Add requirements` and ends `(plan <path>, step <id>)`:
a doctor plan step that adds requirements the plan found missing (an orphan test whose behavior
the owner chose to promise). Proceed to Step 3E; skip the changelog lookup below.

**TOR-ID mode** = the request above starts with one or more IDs matching
`TOR-\d{2}-[A-Za-z0-9]{7}`. The rest is the change description (may be empty) — first strip a
trailing `(plan <path>, step <id>)`: it makes the run a doctor **plan step**, which follows the
Plan-step protocol of `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` and ends as
Step 7 says. Several IDs are
allowed only for one decision applied to all of them — retiring them for one reason — and make
one record with one `[[changes]]` entry each. Proceed to Step 3C; skip the changelog lookup below.

**Greenfield** = zero existing `.feature.md` files. Proceed to Step 3A.

**Brownfield** = at least one `.feature.md` exists. Proceed to Step 3B.

Look for an unprocessed discovery changelog:
```bash
find docs/product-vision-planning/changelogs -name 'discovery-changelog-*.md' 2>/dev/null
```

Report detection:
```
Mode: [Greenfield / Brownfield / TOR-ID (<TOR-ID(s)>) / Reword Batch (<N> requirements) / Add (<N> requirements)]
Unprocessed discovery changelog: [filename or "none found"]
```

---

## Lifecycle Rules (used by Steps 3A, 3B, 3C, and 4)

In `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`; read it when a step cites one: L1: Where
the rule starts · L2: Fingerprints · L3: The decision test (one merged requirement, old text vs new
text) · L4: Re-litigation check (before adding any requirement) · L5: The choices for a changed
merged requirement.

---

## Step 3A: Greenfield — Full Derivation

Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/GREENFIELD.md` and follow it. Its steps: 3A.1: Functional Decomposition · 3A.1b: Grouping Review Gate · 3A.2: Requirement Derivation, 3A.2a: Specify the Outcome, Not the Wording or the Procedure and 3A.3: TOR ID Generation (`WRITING_RULES.md`) · 3A.2.1: Baseline Tool Hygiene TORs and 3A.2.2: Baseline UX TORs (`BASELINE_TORS.md`) · 3A.4: Write Feature Files · 3A.5: Invoke Haiku Sub-Agent for Traceability (`TRACING_STEPS.md`).

---

## Step 3B: Brownfield — Delta Derivation

Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/BROWNFIELD.md` and follow it. Its steps: 3B.1: Source the Deltas · 3B.2: Map Against Existing Requirements · 3B.3: Assign IDs for New Requirements · 3B.3b: Brownfield Grouping Review Gate · 3B.4: Invoke Haiku Sub-Agent (`TRACING_STEPS.md`).

---

## Step 3C: TOR-ID Mode — Amend One Requirement

Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/AMEND_MODE.md` and follow it.

## Step 3D: Reword Batch — Many Over-Specified Requirements, One Review

Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/REWORD_BATCH_MODE.md` and follow it. Its steps: Draft · Apply.

## Step 3E: Plan-step Add — Requirements a Doctor Decision Adds

Read `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md` and follow it.

## Step 4: Self-Check — Trace Inputs to Outputs

Build an explicit trace table. Print it verbatim — it is part of the Step 7 summary, not
internal scratch.

Its layout, what its columns mean and the input sources to enumerate are the **Step 4 trace
table** in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SUMMARY.md`.

**Rules:**
- An input may map to multiple TOR IDs — list all.
- `Explicit? N` → gap. `Ambiguous? Y` → gap. `Over-specified? Y` → gap. A `not a requirement`
  row (below) has `—` in those columns and is no gap.
- Out-of-scope items: mark `N/A — deferred: {rationale}` in the Ambiguous column.
- **Not about the product.** An input whose subject is how the project is built or tested (a
  planning line such as "verified by tests against recorded samples", a test double, lint, the
  repository, the developer workflow) fails 3A.2's **About the product**: capture it as `not a
  requirement: <test convention | build | repository | workflow> → CLAUDE.md <section>` and carry
  the line into that `CLAUDE.md` section (Verification & Quality Gates or Important Reminders) as
  a hand edit printed in Step 7 — this skill never edits `CLAUDE.md`. Such a row is not a gap.
- **Tighten at the outcome level.** Resolve an Ambiguous gap by stating the missing rule,
  number, actor, or outcome — never by quoting copy or naming a control. If the open question is
  only which words or which control, the row is not ambiguous: the answer belongs in
  `ux/screens.md` and the wireframe (or a `/peak-workflow:mockup` run) — in the tests alone on a
  project with no screens. Resolve an Over-specified
  gap by lifting the TOR to the outcome form (3A.2a) and making sure the detail is in
  `ux/screens.md` or the wireframe (when the project has them). The two checks pull against each other on purpose: a row
  passes when the TOR pins every outcome and nothing else.
- For every gap: add or tighten the requirement, then re-run the affected row. A TOR added here after 3A.5 is traced by re-running the sub-agent on that one feature file, as in 3B.4 (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_STEPS.md`). Tightening a
  merged requirement is a change like any other (L1 → L3 → L5). Do not present the summary with
  unresolved gaps (only explicit deferrals are acceptable).
- `Removed`, `Modified`, and `Pending` changelog rows are inputs too: one row each, captured as
  the record ID(s) the L5 answer wrote (or `Keep unchanged — <reason>`).
- **Brownfield:** an input this run's delta does not touch may be marked
  `N/A — predates this branch` (count them in the summary); fix only gaps this branch's inputs
  open. Pre-existing gaps are listed, not silently tightened. Over-specified merged TORs are
  assessed only in feature files this run edits, listed in Step 7 as `Outcome-form candidates
  (predating): <IDs>`, and not changed — a project-wide audit is `/peak-workflow:doctor`'s.

### 4.2: Health Check of This Branch

Run `tor-lifecycle validate` (every record in `changes/`), then
`tor-lifecycle check --base <base> --json`. Resolve, before Step 7:

- **Every record problem** `validate` prints.
- **Every finding with `own_branch: true`** (A–E introduced on this branch), with its fix:
  - **A / B** — a merged requirement was edited or deleted without a record on this branch:
    run L3 on it and apply the L5 answer (or restore the text from `<base>`).
  - **C** — an ID cited on this branch is neither live nor in a record: correct it to the live
    or successor ID, or remove the citation.
  - **D** — this branch changed a verified requirement's text with no passing reword chain: it
    needs a supersede (L5 choice 3) or a reword with evidence (choice 2).
  - **E** — a test or source line on this branch cites a retired or superseded ID: retarget it
    to the successor or delete it.
- **F findings this branch caused** — those naming an ID or record this run touched:
  `open-epic-retired` (a Not Started, In Progress, or Paused epic still lists an ID this run
  retired or superseded: apply the L5 swap; on an Implemented epic it is expected — its wrapup
  replaces or drops the anchor), `multiple-records`, `id-reused`, `feature-number-reused`, `multi-owner`. Two F kinds
  are expected and not fixed here: `disputed` for a `pending` record this run wrote, and
  `removal-missing` for a `removal = "code"` record (Step 7 offers its removal epic).

Re-run `check --base <base>` after each fix until no `own_branch` finding remains and the only F
findings tied to this run are the two expected kinds. A finding is **this run's** when the ID or
record it names belongs to a record this branch added
(`git diff --name-only --diff-filter=A <base> -- docs/requirements/changes/`) — `check` marks
those `own_branch: false` because the citation itself is old. **E** findings of this kind are
follow-ups (L5 choices 3 and 4), not old debt — list them with the epic that will clear them (or
`unassigned — see Step 7.1`). Findings that predate the branch are not this run's to fix —
list their count in the summary. Never edit a Complete or Implemented
epic's spec or sidecar to make a finding go away.

---

## Step 5: Quality Checks

Before presenting the summary, verify (in TOR-ID mode, Add mode and a Reword Batch Apply only the ID-format, Lifecycle Rules,
tracing-sidecar, and `validate` / `check` items apply — nothing new was derived — plus the
`ux/screens.md` copy item and the outcome-form items below (no key/click/focus wording, no
unpromised count/order/timing/internal detail, one When/Then) when a successor, an Add-mode requirement or a Split's new requirement is written; in Add mode the `orphan_requirement` item below is waived — the entry's `rationale` addresses it):

- [ ] Every TOR ID follows the format `TOR-{NN}-{XXXXXXX}` where `{NN}` matches the feature
  file's numeric prefix.
- [ ] Every `{XXXXXXX}` suffix is 7 alphanumeric characters, not all-digit.
- [ ] No TOR ID collisions across all feature files and all pre-existing IDs.
- [ ] Every `Scenario:` has at least one `Given`, one `When`, and one `Then` line.
- [ ] Every `Scenario:` title, after the `[TOR-NN-XXXXXXX]` tag, is a full sentence
  containing the word `shall` (e.g., `The tool shall …`, `The system shall …`). Reject
  fragments, bare noun phrases, and titles using `should` / `will` / `may` / `must` / `can`
  in the normative slot.
- [ ] No use of Gherkin features the template excludes: no `@tags`, no `Background:`,
  no `Rule:`, no `Scenario Outline` / `Examples:`. Use Doc Strings (`"""`) and Data Tables
  for multi-line literal content and tabular data where they aid readability.
- [ ] Every `Feature:` has the `As a … / I want … / So that …` triad.
- [ ] Every `.feature.tracing.json` sidecar exists for every `.feature.md` file.
- [ ] No `coverage_gaps` with `gap_type: "orphan_requirement"` remain unaddressed.
  (Orphan requirements must either gain a source trace — vision, ConOps, or a CLAUDE.md
  baseline line — or be removed.)
- [ ] If `tool_hygiene_section_present = true`: every active (non-`N/A`) line in
  `CLAUDE.md`'s `Tool Hygiene & Operability` section (excluding **Project type** and
  **Version single source of truth**) is covered by at least one TOR, placed under the
  `# Tool Hygiene & Operability` banner before any domain TOR. The trace appears in the
  Step 4 trace table with the source `CLAUDE.md Tool Hygiene: {line label}` and
  `Explicit? = Y`.
- [ ] If `ux_baseline_section_present = true`: every active (non-`N/A`) TOR line in
  `CLAUDE.md`'s `UX Baseline` section (excluding **Design system**) is covered by at least one
  TOR, placed under the `# UX Baseline` banner before any domain TOR. The trace appears in the
  Step 4 trace table with the source `CLAUDE.md UX Baseline: {line label}` and `Explicit? = Y`.
- [ ] If `screens_present = true` (brownfield: only screens Added in this run's UX Changes, or
  states whose meaning changed on this branch; list the rest as predating): every data-bearing
  screen's empty and error states are covered by a TOR whose Given/When/Then names the screen by
  `S-NN` and asserts what the state tells the user and the action it offers (3A.2a).
- [ ] If `screens_present = true`: every state, message, or control an
  outcome-form Then this run wrote has its exact text in
  that screen's `ux/screens.md` row or States block (the tests assert it there). If it does not —
  common in brownfield runs that skipped `mockup` — run `/peak-workflow:mockup` for that screen
  before Step 7, or add the text to `ux/screens.md` and the wireframe on this branch. (A project
  with no `ux/screens.md` — CLI, Service, Library, Embedded — has `screens_present = false`; its
  tests alone carry the exact text.)
- [ ] No TOR this run wrote quotes UI copy, names a control by its label, or fixes layout, unless
  any row of 3A.2a's left column puts the detail there (e.g. a business rule, machine-read
  interface, quality floor, screen name, platform convention, or owner-fixed text).

- [ ] No TOR this run wrote names keys, clicks, or focus moves in its Given or When, unless its
  title is about the keyboard or the owner ticked *keep the procedure* for it in a reword
  batch's review list: the When is one domain action.
- [ ] No TOR this run wrote asserts a count, order, timing, or internal detail its title does not
  promise; every Then follows from the title.
- [ ] Every TOR this run wrote has one When/Then, unless its title promises the second; a Then
  about behavior the title does not state is split into its own TOR or dropped.
- [ ] Each boundary that automated tests will fake (Step 1 item 0d) has a TOR for the real thing.
- [ ] No requirement this run wrote has the test suite, the build, the repository or the
  development process as its subject (3A.2, **About the product**).
- [ ] Static SPA: a backup round-trip TOR exists (Step 1 item 0e).

- [ ] No feature file holds a `# Note:` block (other than the `# Note: reference screen(s)`
  line), a change marker, a version tag, or a dated banner (`FEATURE_TEMPLATE.md` "Lifecycle
  Rules") — written by this run. A section banner that upgrade step 0002 kept (its first text
  line, which names the section) is pre-existing: leave it, and do not count it against this
  check. Rewording it is a section rename this run need not make.
- [ ] No tracing sidecar entry has a `title`, no sidecar has a top-level `generated`, and every
  sidecar has exactly one entry per Scenario in its feature file.
- [ ] Every Change Record this run wrote passes `tor-lifecycle validate`, and Step 4.2's
  `check --base` shows no `own_branch` finding.

---

## Step 6: Archive Changelog (Brownfield Only)

If Step 3B.1 consumed an unprocessed changelog, archive it by renaming:
```
docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md
  → docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md.processed
```
Preserve the original timestamp. The `.processed` suffix prevents re-consumption on the next
`capture-requirements` run; `plan-project` on this same branch still reads its Priority Signal
(it looks for a changelog the branch archived).

---

## Step 7: Present Summary

Print the summary for this run's mode from **Step 7 summaries** in
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SUMMARY.md` (a full run, Add mode, or TOR-ID mode). A Reword Batch prints its own
summary instead (Step 3D: Draft item 5, Apply item 8).

### 7.1: Follow-up Offers

After printing the summary, follow **7.1: Follow-up Offers** in
`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SUMMARY.md`.

**Do NOT commit.** Greenfield / brownfield: the full planning sequence (`discover` → optional `mockup` →
`capture-requirements` → `plan-project` → optional `add`) runs on the `docs/` branch before
the user merges. The merge (solo or team PR) is the approval gate for the entire requirements
and plan as a unit. TOR-ID mode: nothing else follows; the user commits and merges — except a
**plan step** (Add mode's commits in 3E item 4 are one), which commits its files by path on its `docs/amend-…` (Add: `docs/add-…`) branch with the plan's tick
(`docs(requirements): <what> (<CR-ID>)`; Add mode's subject is in 3E item 4; `Refs #N`), ships as the plan's answers say, and closes
with the orientation block (or, delegated, its report).
