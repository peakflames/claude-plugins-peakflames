---
name: doctor
description: |
  Audit of a project in two parts, run together. Requirements: TORs that fix UI copy, control
  labels, layout, message wording, click-paths, unpromised counts, order or timing, or bundle a
  second When/Then — each costs a Change Record on the next change. Tests: tests that are not
  requirements-based — orphans, unit and component tests, duplicate cases, the same case at two
  system levels, and overlap. Prices each fix and writes a cleanup plan (numbered steps for
  /peak-workflow:quick-fix and /peak-workflow:capture-requirements, sized as the owner chooses)
  to docs/doctor/ on a docs/ branch. Runs no tests and changes no other file. `continue` runs the
  plan's next step; `continue --all` runs every step it can, each in a fresh agent.
  Triggers on: "doctor", "audit requirements", "over-specified requirements", "requirements
  health audit", "which requirements quote copy", "make copy changes cheaper", "audit tests",
  "over-testing", "redundant tests", "continue the doctor cleanup".
argument-hint: "[continue [step | --all] | requirements | tests] [feature number(s) | S-NN] [#issue]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/doctor/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are auditing a project in two parts. **Requirements:** details fixed in a TOR (Tool Operational Requirement, a term from RTCA DO-330) that
`capture-requirements` Step 3A.2a keeps out of requirements — UI copy, control labels, layout,
the wording of human-read messages, a click-by-click procedure, a count, order or timing the
title never promises, a second When/Then bundled into one scenario. Each makes a later change
cost a supersede, a reverify, and retargeted tests instead of a quick-fix. **Tests:** tests
that the requirements-based testing rule does not call for — it asks for system-level tests
that cite a TOR, and for each TOR only the cases that check something distinct. The audit finds
both, prices fixing them, and writes a **cleanup plan**: numbered steps the owner works through
one session at a time, with one repeated prompt.

**This command changes no project file except its own plan, and runs no test.** Classification
is by reading. It writes only the three files `CLEANUP_PLAN_TEMPLATE.md` (beside this file)
defines — the plan, the full report and the workers' rows — to `docs/doctor/doctor-cleanup/`, on
a `docs/` branch (Step 5). Every fix runs later, one plan step at a time, through the skill the
step names; each such skill follows that template's **Plan-step protocol** (it ticks its box in
the same commit as its work and closes with the orientation block).

**The rules are not restated here.**
- What stays exact and what moves to the outcome form — including the kinds `copy`, `procedure`, `over-constrained` and
  `bundled`, which this audit reports with `copy` split into its forms `copy` (quoted copy),
  `label`, `layout` and `diagnostic` (an error or hint's wording) — is defined once, in
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md` Step 3A.2a (its table and "How to
  write the outcome form"). The lifecycle rules it cites (L1, L3, L5) are in
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`.
- What a test may be — the levels, the doubles, citing, the over-testing kinds (`orphan`,
  `below-level`, `duplicate-case`, `same-level`, `overlap`), convert-then-delete, and the
  coverage guard — is defined once, in `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`,
  the **Requirements-based tests** block.

Read both before Step 2 and classify against them. Requirement states and owning epics come only
from `tor-lifecycle`; never derive them.

**Epic references.** Name every epic as `<id> (<slug>) — <Name>`, never by ID alone.

**Plain words.** The report, the plan, the chat output and every question follow
`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: each step, route and decision says what
changes in which file and what it costs ("reword the requirement so it no longer names the
button — same ID, no test's checks change"), never a bare term ("lift when touched"). Verdict words,
table headings and hand-off names count as output. The plan's "Words used" section is required
and defines every plugin term the plan uses, inside its fenced blocks too; the report opens with a
link to it; each decision also defines its own terms, since it may be read alone.

The scope: $ARGUMENTS

`continue` as the first word runs **Continue Mode** (`CONTINUE_MODE.md`) and nothing else — after the Format
Guard, which every mode runs first. `requirements` or
`tests` as the first word limits the run to that part; blank runs both. A `#N` (or `issue N`)
anywhere in the arguments names the **source issue** the audit is run for: the plan records it,
every step's commit carries `Refs #N` and the last one `Closes #N`. An issue of another
repository is written `owner/repo#N` — in the arguments, the plan and every commit — since a bare
`#N` links this project's own issue N. The
rest of the arguments (feature numbers, `S-NN`) scope the requirements part; the tests part
audits every test directory unless the arguments name feature numbers, which then narrow it to
the tests citing those features' TORs.

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`), continue. On `verdict: new`, say there is no requirements
baseline to audit and stop. On any other exit, print its output and stop — it names the fix
(`/peak-workflow:upgrade`, a plugin update, or a Python install).

The helper is always called as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>`
(written `tor-lifecycle` below); exit 2 or 3 from it is a data or install problem — print its
output and stop.

## Files in this skill

`SKILL.md` holds the guards, the mode chooser (the paragraph above the Format Guard), Step 1, Step 2's
worker launch, Step 4's batch size and answers, and Steps 5–6. The rest is in files beside it, each
read as `${CLAUDE_PLUGIN_ROOT}/skills/doctor/<FILE>`. A step that cites a section by number (Step 3b, Continue
Mode item 3) means: read it in the file this table names.

| File | Holds | Read by |
|---|---|---|
| `CONTINUE_MODE.md` | Continue Mode (items 1–5) and `continue --all` (items 1–6) | `continue` as the first word; Step 1 item 0's question and its Continue; Step 6 in Solo (whether step 1 may run, and the run-now answers); add's adopt form, for item 5's no-command tick |
| `REQUIREMENTS_AUDIT.md` | Step 2's Requirements (candidates, classes, row format), Step 3, Step 4's Requirements batches | a run that audits requirements, and its workers; Step 3b of a `tests` run, for Step 3's route table |
| `TESTS_AUDIT.md` | Step 2's Tests (row format, second wave), Step 3b, Step 4's Tests batches | a run that audits tests, and its workers; quick-fix's `TEST_BATCHES.md` and wrapup-epic's `TEST_CLEANUP.md`, for its tooling paragraph (by grep) |
| `CLEANUP_PLAN_TEMPLATE.md` | the plan, report and rows files, the Plan-step protocol and its Delegated mode, the orientation block | Step 2's launch, when reusing an earlier run's rows (**The rows file**, as Step 3b's "Reusing a previous run" says); Step 4 (delegation Yes: the default Standard; the Tests batches' `Already without cover` line), Step 5, Step 6, Continue Mode and `continue --all`, and every plan step's skill |

---

## Continue Mode (`continue [<step> | --all]`)

Runs the next step of the open cleanup plan, so the owner types the same prompt every time.
In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CONTINUE_MODE.md`.

### Running every step: `continue --all`
In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CONTINUE_MODE.md`.


---

## Step 1: Load Context

0. **An open plan already?** When a `docs/doctor/doctor-cleanup/plan-*.md` has an unticked box
   under `## Steps`, read `CONTINUE_MODE.md` and find the step its items 2–4 would pick (the
   `<id>` below; only the pick — their print-and-stop lines do not apply here; run `tor-lifecycle
   states --json` first when an `Adopt requirements` step is unticked). When none can run here, the
   question says `next: none on this computer — <why>` and still offers both answers. Then ask `"An open cleanup plan exists (plan-<stamp>.md, <done> of <total> steps done; next: step
   <id> — <what>). Continue it, or audit again?"` with `["Continue the plan (recommended)", "Audit
   again — a new plan replaces it"]`, each option's description saying what it does in plain
   words (Continue — `runs step <id> now: <what>; no new audit`). Counts are of numbered steps
   only: a step with sub-boxes is one step, done when its own box is ticked. Continue → run Continue Mode (`CONTINUE_MODE.md`). Audit again → go on; the new
   plan's header names the one it replaces, and Continue Mode reads only the newest. A review
   list (`rewording-review-*.md`) that was a step of the replaced plan and has no `Applied in`
   line is closed by the replacement: the new plan's header names it, and its requirements are
   audited again like any other.
   **Rows of an earlier run.** The newest `rows-*.tsv` beside a plan, with the commit its header
   names, is the earlier run Step 3b's "Reusing a previous run" (`TESTS_AUDIT.md`) may draw on.
1. Read `CLAUDE.md` at the repo root: the Project type, the `Test directories` line (or the
   directory the Tests command names), the Tests line, and the `Tool Hygiene & Operability` and
   `UX Baseline` sections — declared formats and platform conventions there are exact by 3A.2a.
2. Read `docs/product-vision-planning/ux/screens.md` if it exists: each screen's `S-NN`, name,
   primary actions with their control text, and its States copy. Absent (non-UI project, or no
   `mockup` run) → classify from the feature files alone and say so in the report.
3. Run `tor-lifecycle states --json` and `tor-lifecycle check --json` once each (Step 3 routes on
   findings A and C). Keep each live requirement's `state`, its `epic`, its `reword_records`
   (a `Verified (reworded)` one: the records that reworded it — cite them; never guess from plan
   steps or review lists which run did), and whether it sits under `# Safety`; read each owning epic's status from its sidecar's `status:`
   line (`docs/implementation-plan/status/epic-<id>.md`).
4. **Tests inventory** (skipped when the run is `requirements`). List every file under the
   `Test directories` plus `tests/manual`, `tests/hil` and `tests/host` when present, and any
   `tests/setup`, `tests/support` or other sibling folder of helpers (workers flag these as
   helpers, never as tests). Build:
   - a **TOR citation map** — `git grep -n -w -E 'TOR-[0-9]{2}-[A-Za-z0-9]{7}' -- <test dirs>`,
     grouped by file, and by TOR;
   - the TORs tagged `# Verification: operator-observed` — from `tor-lifecycle cover --tor <the
     live TORs> --json` (`operator_observed`) or `tor-lifecycle text <TOR>`: the tag is a line
     under the Scenario title, so a `grep -B` window over the lines before a title misses it;
   - the `Deferred: <TOR>` markers on tests (a Deferrals row in an epic sidecar is not a test and
     does not satisfy the coverage guard);
   - the `tests/manual/<TOR>.md` checklists.
5. **Scope.** Blank → every `docs/requirements/*.feature.md` and every test directory. Feature
   numbers (`03 07`) → those files. `S-NN` → the scenarios whose steps name that screen. Print
   the scope, the number of live scenarios in it, and the number of test files.

## Step 2: Find and Classify

First read, in full, each part's file the run covers — `${CLAUDE_PLUGIN_ROOT}/skills/doctor/REQUIREMENTS_AUDIT.md` and
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`: they hold each part's Step 2 row format, its Step 3 or 3b and its
Step 4 batches.

**Launch every worker in one message** — sub-agents cannot launch sub-agents, so this skill
launches all of them itself, together, with the `Agent` tool (`general-purpose`), each told to
modify nothing and to run no test, and told they are trusted agents working for the owner in
the owner's own repository — read whatever they need, without stopping to ask; this audit
changes nothing. They read independent files and write nothing, so a cheaper
model does them well: `model: "sonnet"` with no effort set, unless `docs/.peak-workflow.toml`'s
`[agents]` table sets `audit_model` or `audit_effort` (`inherit` and `default` mean "set
nothing"). The second wave's workers are launched the same way. Each is given the paths of the rule sections named above, the
files it reads, and its part's file's path,
told to read only that file's opening paragraph and its `## Step 2: …` section (the row format;
a first-wave tests worker skips its two second-wave paragraphs); first-wave tests workers return rows,
not verdicts (Step 3b judges them), requirements workers return their classified rows, and
second-wave workers return what those two paragraphs ask. Before the launch, decide which
test files reuse an earlier run's rows, as Step 3b's "Reusing a previous run" says: those go to no
worker, and their `file` and `test` rows, without the verdict column, go straight to Step 3b and
the second wave; every other file goes to a worker. With few enough scenarios and files, read the
scenarios and test files yourself instead. When this skill itself runs inside a sub-agent (it cannot launch workers),
do the worker passes inline, directory by directory, sampling a directory's files rather than
reading every one, and say in the report that the audit was sampled and which directories were.

- **Requirements workers** — with more than about 80 scenarios in scope, one per feature file
  (or group of files); also given the `screens.md` path.
- **Tests workers** — one per test directory, or per about 40 files; given the TOR citation map.
- **Second wave (optional)** — after the first returns, one worker per feature file whose TORs
  have more than one test in the rows, to judge `duplicate-case`, `same-level` and `overlap`
  (Step 2's Tests, `TESTS_AUDIT.md`). Skip it only when no TOR has more than one test in the rows. First-wave workers do not
  judge duplicates, so their finding none is no reason to skip it.

### Requirements
Skipped when the run is `tests`. In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/REQUIREMENTS_AUDIT.md`.

### Tests
Skipped when the run is `requirements`. In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`.

## Step 3: Route and Price — Requirements
Skipped when the run is `tests`, except that Step 3b reads its route table. In
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/REQUIREMENTS_AUDIT.md`.

## Step 3b: Classify and Route — Tests
Skipped when the run is `requirements`. In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`.

## Step 4: Plan Batches

### Batch size and the answers for every step

The owner knows how much a session can take on (the model, the effort setting, the time); the
skill does not. Before grouping, ask once with `AskUserQuestion`, all questions in one call (skip
the ship-mode question when `git remote` lists no `origin`: Solo):

- `"How much should one session take on? The audit found <d> test deletions in <f> files, <c>
  requirements to convert and <r> requirements to reword: Small makes <s1> steps, Medium <s2>,
  Large <s3>."` — `["Medium (recommended)", "Small", "Large"]`; count each size's steps by the Step 4
  batches of the part(s) the run covers (their part files, re-read when no longer in context);
- `"Ship mode for every step — solo (local merge, no push) or team (push + PR)?"` — `["Team — push
  and open PR", "Solo — local merge only"]` (neutral, as `quick-fix` Step 2 asks it);
- `"After each batch, run the full test suite too?"` — `["No — the kept and new tests only
  (recommended)", "Yes — after every batch"]`;
- `"When the steps run together (continue --all), may the step agents answer the skills'
  questions for you?"` — `["Yes — agents answer for me", "No — each step asks me"]`, described
  `Step agents answer the skills' questions for you and list every choice; pushes and checklists
  you perform stay with you` and `Each step asks you; with continue --all, every question waits
  for you until the end of the run`. On Yes, the plan's header records it — with the model and
  effort (`[agents]` `step_model` / `step_effort`, else `opus` at `medium`) and the owner's
  standard (ask for it in plain words, offering the default text of the Standard for the agents line in
  `CLEANUP_PLAN_TEMPLATE.md`).

| Batch size | Delete step | Convert step | Reword batch |
|---|---|---|---|
| Small | about 30 files | 5 requirements | about 15 requirements |
| Medium | about 80 files | 10 requirements | about 50 requirements |
| Large | one top-level test directory, any number of files | 15 requirements | all of them |

Deletion is mechanical — quick-fix's coverage guard makes each one safe — so a delete step is
sized by files, not by tests; a convert step writes a new test per requirement, so it is sized by
requirements; quick-fix takes at most 15 of either in one session. The plan records the size,
the answers and the grouping rule, so a later session can regroup the unticked steps when the
owner wants more or less per session.

### Requirements batches
Skipped when the run is `tests`. In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/REQUIREMENTS_AUDIT.md`.

### Tests batches
Skipped when the run is `requirements`. In `${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`.

## Step 5: Report, Plan and Rows

Write the report below to `report-<stamp>.md` — the part(s) the run covers, in this order;
`requirements` writes only the first section, `tests` only the second. In the chat, print only
each part's TL;DR, the plan's Steps table (step, what, counts, needs) and the Not Batchable
items — the file holds every table.

```
## Doctor — Requirements

TL;DR: <N> of <M> live requirements in scope are over-specified (<c> copy, <l> label, <y> layout,
<d> diagnostic, <p> procedure, <o> over-constrained, <b> bundled); <B> can be reworded keeping
their IDs, in <K> reword batches (one review list each; no test's checks change, only a split
part's tests change the ID they name; <T> test files run once), <s> of them splitting off a
second promise. <X> are not about the product (retire).

### By Feature File
| File | Live | No over-specification | Over-specified | Borderline |
|---|---|---|---|---|

### Reword batches (plan steps, run with /peak-workflow:capture-requirements)
| Steps | Feature files | Requirements | By kind | Splits | Test files that name them | Needs an observation |
|---|---|---|---|---|---|---|
Advisory plan: any grouping within the batch size (<size>: about <n> requirements) is valid; a re-run may draw boundaries differently.

### Not about the product (retire)
| TOR | Its subject | Where the rule goes in CLAUDE.md | Tests that cite it |
|---|---|---|---|

### Not Batchable
| TOR | Why | Route |
|---|---|---|

### Borderline — decide before rewording
- <TOR> — <title>: <a plain question about the product, e.g. "Keep the 5-second limit?">
  Keep it: <the text stays as it is; changing it later needs a new ID>. Drop it: <the proposed
  wording; same ID; it joins step <N>>. <Only when the detail is worth promising:> Promise it in
  the title: <the new title> — a new promise, so a new ID (a supersede step of its own, its tests
  pointed at the new ID, and a re-check by its epic), never part of a reword batch.
  Recommended: <keep | drop | promise it>, because <one clause about the product>.

### Examples
<three over-specified rows with their proposed outcome wording, covering different kinds, and two Exact rows, each naming the 3A.2a left-column category that keeps it exact (its short name, such as `machine-read interface` or `declared format`, not the table cell)>

## Doctor — Tests

Run on <short sha>.
TL;DR: <F> test files, <T> test definitions; <K> to keep, <I> to cite, <X> to delete (<o> orphan,
<b> below-level, <d> duplicate-case, <s> same-level, <v> overlap), <P> helper checks kept with
their helper, <C> TORs to convert, <R> to recite, <V> to move, <Z> to tighten, <W> convention checks for the owner; <n> deletion steps and <m> convert steps. <A> TORs are
covered by a system-level test already, <L> by a checklist, <H> by HIL, <B> by below-level tests
only, <G> have no cover at all.
[When sampled:] Sampled audit — run inside a sub-agent; <directories> were sampled, not read in full.

### By Directory
| Directory | Files | Tests | Keep | Cite | Delete | Convert | Helper checks | Convention checks | Helpers |
|---|---|---|---|---|---|---|---|---|---|

### Batches (plan steps, run with /peak-workflow:quick-fix)
| Step | Kind | Scope | Files | Tests | Cites | Empties | Exports left unused | Tooling removed | Needs |
|---|---|---|---|---|---|---|---|---|---|
Advisory plan: <size> — about <n> files per delete step, at most <c> requirements per convert step; a re-run may draw boundaries differently.

### Delete
| Test (path::name) | Kind | TOR | Kept by | Note |
|---|---|---|---|---|
(Note: a capture suggestion, `UX Baseline <TOR>'s tests still guard <screen>`, or `helper check of <helper>`)

### Cite
| Test (path::name) | What it checks | TOR(s) to cite | Capture for the rest |
|---|---|---|---|

### Wrongly cited (recite) and misplaced (move)
| Test (path::name) | Cites today | Checks instead | Fix |
|---|---|---|---|

### Partly tested (tighten, then reverify)
| TOR | Owning epic | Test to tighten | What it must also assert |
|---|---|---|---|

### Helper checks (kept with their helper)
| Test (path::name) | Helper | Kept while used by |
|---|---|---|

### Convention checks (owner decides)
| Test (path::name) | Named by / enforces | Options |
|---|---|---|

### Convert
| TOR | Below-level tests today | System-level test to write | Then remove |
|---|---|---|---|

### What each TOR keeps
| TOR | Kept tests (path::name — case) |
|---|---|
(only TORs that lose at least one test)

### Not Batchable
| Item | Why | Route |
|---|---|---|

### Left to edit by hand
- `CLAUDE.md` `Test directories:` → <the line as it should read once the batches merge>
- `CLAUDE.md` `Tests:` → <the line as it should read, or "unchanged">
```

**The plan.** Each step's command and entries take the forms of the Step 4 batches of the part(s)
the run covers — Requirements batches
(`${CLAUDE_PLUGIN_ROOT}/skills/doctor/REQUIREMENTS_AUDIT.md`) and Tests batches (`${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`); re-read those
sections when they are no longer in context. Write `plan-<stamp>.md` from `CLEANUP_PLAN_TEMPLATE.md`: the run's commit, the
source issue, the batch size and answers (Step 4), the grouping rule, every level ruling the
workers returned, one numbered step per batch in run order (tests first: a later lift then has
fewer tests to retarget; the requirements steps after them), each `/peak-workflow:capture-requirements
<TOR>` route of Not Batchable as a step of its own, a Decisions for the owner entry for every
convention check not yet labelled, every orphan whose behavior the product may keep (`Must the product keep <behavior>?`) and every Borderline item, and the Hand edits step last.

**Writing the plan and report** (`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md` governs every
line):
- **A decision is a plain question about the product** — `Keep the 5-second limit in
  TOR-05-… — <title>?` — with each answer's label defined inside the decision: what it does to
  which files, what it costs, and what stops being checked (a convention check's keep / move /
  delete included — each answer says "the answer rides the next unticked Remove step, or a letter-ID Remove
  step the template adds when none is left", and names that step's number once it exists). The recommendation picks one of those answers and never contradicts it; an
  answer with sub-choices lists each with its cost. **Blocks:** the step whose entries hold the
  decision's TORs (a Borderline TOR blocks its reword batch's Draft step) — `nothing now` only
  when no step holds them.
- **Each step's title says what happens to which files**: `Settle the disputed requirement
  <TOR>` names each outcome (reword it, supersede it, or uphold it as written) and its cost;
  "exports left unused" says they are deleted; work handed to a later step names that step's
  number.
- **Counts** in the plan and the report are computed from the rows file and agree with each
  other; a table keeps one column order throughout.
- **Only the template's sections**: a rule that is no step goes into the Hand edits step (as a
  `CLAUDE.md` line) or a decision. Each step has its session line, and a step with sub-steps has a
  `Run:` line for each.
- **`CLAUDE.md` sections are named by their exact heading** as it reads in `CLAUDE.md`, one
  section per pointer, the same in the plan and the report.
- **What happens to tests**, said the one way: `no test's checks change; only a split part's
  tests change the ID they name` — never the shorter "no test is edited".
- **A decision asks about the product's behavior**, not about a requirement's wording: `Must
  every table keep words whole, or only the three screens checked today?`, not `Keep the list of
  screens in the requirement?`. Its answer labels answer that question. Two requirements that
  conflict get answers naming the outcome (`Inter everywhere`) and the step that changes the
  other requirement. A Drop answer says what the test keeps checking of the dropped clause.
- **Blocks** names a step only when the answer changes that step's entries (a test-only decision
  does not block a reword draft); that step's `Needs:` line names the decision too.
- **Splits are counted**: the distinct new requirements each reword batch creates, and their
  cost — one independent check per owning epic at the Apply, not a session per requirement.
- **Retire** names the step that removes its ID from its tests, and how many tests.
- **The report** lists only kinds with a count above zero, and defines its terms or uses only
  those in the plan's "Words used".
- **A wording-only choice says so**: when both answers keep the same behavior — `Both answers
  keep the same behavior; this only decides whether the requirement names <the detail>` — rather
  than a made-up question about the product.
- **Self-check before the commit.** Re-read the plan and the report once: no answer contradicts
  itself or "Words used"; each decision's answer names the behavior it leads to (or says it is
  wording-only); a word defined in "Words used" is never used with another meaning (`move` for a
  check script); no decision hides inside a step; a deferral says where it is recorded; every count matches the rows (and says so where batches share files); a test that two
  steps or decisions touch says so in both; every term used is defined; no prompt has marker
  lines. When it replaces an open plan (Step 1
item 0), its header says `Replaces plan-<old stamp>.md — its unticked steps are not run; this
plan covers what is still to do`, and names each review list of that plan it closes unapplied
(`Closes <rewording-review-…md>, not applied — the file stays as history`), as the template's
header shows.

**The rows.** Write `rows-<stamp>.tsv` as the template defines it, from the workers' rows, the rows reused
from the earlier run (Step 2's launch), and Step 3b's verdicts, with one `cover` row per live TOR the run read.

**Commit and ship.** Nothing to fix (no step, no decision) → write nothing; say so and stop.
Otherwise:
1. **Branch.** On the base branch (`develop`, `main`, `master`): `git checkout -b
   docs/doctor-<stamp>`. On a `docs/` branch: write there. On any other branch: ask
   `"<branch> is not a docs/ branch. Write the plan on a new docs/doctor-<stamp> branch from
   <base>?"` with `["Yes — branch from <base>", "Stop"]`.
2. **Commit** only the three files, staged by path (other uncommitted changes are left as they
   are): `docs(doctor): cleanup plan <stamp> — <n> steps`, with a body line per part's TL;DR
   and `Refs #N` when there is a source issue.
3. **Ship** the branch the plan was committed on (`<plan branch>`: `docs/doctor-<stamp>`, or the
   `docs/` branch it was written on) by the Step 4 ship-mode answer. Solo → `git checkout
   <base>`, `git merge --no-ff <plan branch> -m "docs: merge <plan branch> — doctor cleanup plan
   <stamp>"`, and `git branch -d <plan branch>` only when this run created it; never push. Team →
   `git push -u origin <plan branch>` and `gh pr create --base <base>`; step 1 waits until it
   merges, and the orientation says so.

Omit a section with no rows. When nothing in scope is over-specified, the requirements part
prints only the TL;DR line (`No requirement in scope is over-specified.`) and the By Feature
File table; when no test is over-testing, the tests part prints only its TL;DR line (`No test in
scope is redundant.`) and the By Directory table. A TOR with no cover at all (none the block's
**Coverage guard** counts) is listed under Not Batchable, not as a
deletion — the audit never makes coverage worse and says so when it finds a gap.

## Step 6: Hand-off

Print the orientation block (`CLEANUP_PLAN_TEMPLATE.md`, read from the plan just written). Then,
when the plan is on the base branch (Solo) and its step 1 may run in this session (its `Needs:` names no open decision or
other computer — Continue Mode item 3, `CONTINUE_MODE.md`; this session has run no plan step, so item
4's `Fresh context` does not stop it), ask with
`AskUserQuestion`:
- Question: `"Run step 1 now (<what>, <counts>)?"`
- Options: `["Run step 1 now (recommended)", "Run every step now, each in a fresh agent
  (continue --all)", "Later — the plan is in the repo"]`

On **Run every step now**, run Continue Mode's `--all` (`CONTINUE_MODE.md`). On **Run step 1 now**, run it as Continue
Mode item 5 does (`CONTINUE_MODE.md`). The step's own skill asks for the
owner's approval where it needs one; this question is not that approval. Otherwise end: the plan
file is the memory, and `/peak-workflow:doctor continue` in any later session runs the next step.
