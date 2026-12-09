---
name: doctor
description: |
  Read-only audit of a project in two parts, run together. Requirements: TORs that quote UI
  copy, name controls by their label, fix layout, quote human-read diagnostic wording, script a
  click-path, pin an unpromised count, order or timing, or bundle a second When/Then — each costs
  a Change Record on the next change. Tests: tests that are not requirements-based — orphans (cite
  no TOR; a system-level one that checks a live TOR is cited instead), unit and component tests, duplicate cases, the same case at two system levels, and
  overlap. Classifies against capture-requirements Step 3A.2a and start-epic's "Requirements-based
  tests" block, prices each fix, and groups them into batches for /peak-workflow:quick-fix and
  /peak-workflow:capture-requirements, largest saving first. Writes no files and runs no tests;
  on request it hands one batch to quick-fix.
  Triggers on: "doctor", "audit requirements", "over-specified requirements", "requirements
  health audit", "which requirements quote copy", "make copy changes cheaper", "audit tests",
  "over-testing", "redundant tests".
argument-hint: "[requirements | tests] [feature number(s) | S-NN]"
---

You are auditing a project in two parts. **Requirements:** details fixed in a TOR that
`capture-requirements` Step 3A.2a keeps out of requirements — UI copy, control labels, layout,
the wording of human-read messages, a click-by-click procedure, a count, order or timing the
title never promises, a second When/Then bundled into one scenario. Each makes a later change
cost a supersede, a reverify, and retargeted tests instead of a quick-fix. **Tests:** tests
that the requirements-based testing rule does not call for — it asks for system-level tests
that cite a TOR, and for each TOR only the cases that check something distinct. The audit finds
both, prices fixing them, and plans the fixes in batches the owner can run when it suits them.

**This command is strictly read-only — do NOT modify any file, do NOT commit, and do NOT run
any test.** Classification is by reading. The only action that writes is the optional hand-off
in Step 6, which runs `/peak-workflow:quick-fix` or `/peak-workflow:capture-requirements` on
its own branch after the owner confirms.

**The rules are not restated here.**
- What stays exact and what moves to the outcome form — including the kinds `copy`, `procedure`, `over-constrained` and
  `bundled`, which this audit reports with `copy` split into its forms `copy` (quoted copy),
  `label`, `layout` and `diagnostic` (an error or hint's wording) — is defined once, in
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md` Step 3A.2a (its table and "How to
  write the outcome form").
- What a test may be — the levels, the doubles, citing, the over-testing kinds (`orphan`,
  `below-level`, `duplicate-case`, `same-level`, `overlap`), convert-then-delete, and the
  coverage guard — is defined once, in `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`,
  the **Requirements-based tests** block.

Read both before Step 2 and classify against them. Requirement states and owning epics come only
from `tor-lifecycle`; never derive them.

**Epic references.** Name every epic as `<id> (<slug>) — <Name>`, never by ID alone.

The scope: $ARGUMENTS

`requirements` or `tests` as the first word limits the run to that part; blank runs both. The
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

---

## Step 1: Load Context

1. Read `CLAUDE.md` at the repo root: the Project type, the `Test directories` line (or the
   directory the Tests command names), the Tests line, and the `Tool Hygiene & Operability` and
   `UX Baseline` sections — declared formats and platform conventions there are exact by 3A.2a.
2. Read `docs/product-vision-planning/ux/screens.md` if it exists: each screen's `S-NN`, name,
   primary actions with their control text, and its States copy. Absent (non-UI project, or no
   `mockup` run) → classify from the feature files alone and say so in the report.
3. Run `tor-lifecycle states --json` and `tor-lifecycle check --json` once each (Step 3 routes on
   findings A and C). Keep each live requirement's `state`, its `epic`, and
   whether it sits under `# Safety`; read each owning epic's status from its sidecar's `status:`
   line (`docs/implementation-plan/status/epic-<id>.md`).
4. **Tests inventory** (skipped when the run is `requirements`). List every file under the
   `Test directories` plus `tests/manual`, `tests/hil` and `tests/host` when present, and any
   `tests/setup`, `tests/support` or other sibling folder of helpers (workers flag these as
   helpers, never as tests). Build:
   - a **TOR citation map** — `git grep -n -w -E 'TOR-[0-9]{2}-[A-Za-z0-9]{7}' -- <test dirs>`,
     grouped by file, and by TOR;
   - the TORs tagged `# Verification: operator-observed`;
   - the `Deferred: <TOR>` markers on tests (a Deferrals row in an epic sidecar is not a test and
     does not satisfy the coverage guard);
   - the `tests/manual/<TOR>.md` checklists.
5. **Scope.** Blank → every `docs/requirements/*.feature.md` and every test directory. Feature
   numbers (`03 07`) → those files. `S-NN` → the scenarios whose steps name that screen. Print
   the scope, the number of live scenarios in it, and the number of test files.

## Step 2: Find and Classify

**Launch every worker in one message** — sub-agents cannot launch sub-agents, so this skill
launches all of them itself, together, with the `Agent` tool (`general-purpose`), each told to
modify nothing and to run no test. Each is given the paths of the rule sections named above, the
files it reads, and the row format below. With few enough scenarios and files, read them
yourself instead. When this skill itself runs inside a sub-agent (it cannot launch workers),
do the worker passes inline, directory by directory, sampling a directory's files rather than
reading every one, and say in the report that the audit was sampled and which directories were.

- **Requirements workers** — with more than about 80 scenarios in scope, one per feature file
  (or group of files); also given the `screens.md` path.
- **Tests workers** — one per test directory, or per about 40 files; given the TOR citation map.
- **Second wave (optional)** — after the first returns, one worker per feature file whose TORs
  have more than one test in the rows, to judge `duplicate-case`, `same-level` and `overlap`
  (below). Skip it when no TOR has more than one test.

### Requirements

For each live `Scenario:` block, find every **candidate**:
- a quoted string (`"…"` or `'…'`) in the title or any step;
- a control named by its label without quotes (`with a Retry control`, `activates Close`) —
  match against the control texts in `screens.md`'s primary actions **and** its States blocks;
- a layout or styling detail (position, order of fields, colour, icon) in a Then;
- a Given/When that scripts keys, clicks, focus moves or control sequences, or more than one
  domain action (`procedure`);
- a Then asserting a count, order, timing or internal detail the title does not promise
  (`over-constrained`);
- a second When/Then, or a Then about behavior the title does not state (`bundled`).

Classify each candidate against 3A.2a:

| Class | Meaning | Examples |
|---|---|---|
| **Exact** | 3A.2a's left column — note which row. The keyboard path counts as Exact when the title is about the keyboard | JSON key, test data the Given creates, machine enum, path, business-rule number, declared log format (a Then quoting a log level such as `warn` counts only when `CLAUDE.md`'s Tool Hygiene section declares the levels; otherwise it is `diagnostic`), screen name from the inventory, platform convention, the keys of a shortcut the title names |
| **Over-specified** | 3A.2a's right column — note the kind: `copy`, `label`, `layout`, `diagnostic`, `procedure`, `over-constrained`, or `bundled` | an empty-state sentence, a `"Retry"` control, a tooltip, an error message's words, `presses Tab three times`, `exactly 3 rows in order`, a second When/Then |
| **Borderline** | 3A.2a does not settle it | text a regulation might fix but no source says so |

A scenario is **over-specified** when it has at least one Over-specified candidate. Keep one row
per over-specified scenario: `TOR | feature file | S-NN (if any) | candidates (quoted, with kind)
| proposed outcome wording (one line, per 3A.2a)`. A `bundled` scenario's row also names the
second behavior and whether it is a TOR of its own or should be dropped.

### Tests

The **level** of a test is judged by what it drives, never by its directory name (the directory
is only a hint):
- **Below level** — what the block's **No unit tests** bullet names: it renders a component,
  imports the product's own modules (any path or alias) and calls them, or performs its When
  through the app's IPC or `app.evaluate` (not setting up a double or opening the application
  menu or tray — the block's exceptions).
- **System level** — it drives the product at a level the block's **Levels** list names
  (`page.`, `_electron`, HTTP or `app.request`, a CLI subprocess, …).

Each tests worker returns, for its files:
- **one summary row** for a file whose every test is below level: `path | N tests | TORs cited |
  below-level`;
- **otherwise one row per test**: `path::<full test name> | line | TORs | level | what it
  asserts` (a few words — the case, not the code; never truncate the name — the hand-off names
  tests by it; a name built from a template — `%s`, `${…}`, a loop variable — is written as the
  literal source title, placeholder as written);
- **helpers flagged as helpers** — setup, support, fixtures, doubles are not tests and never
  appear as deletions or as coverage;
- **helper checks** — a test whose only subject is a test helper (a `control:` test that plants a
  fault for a checker): `path::name | helper check | <helper>`, per the block's **Helper checks**.
  Never an orphan, never cover;
- **orphans** — a test citing no TOR. Judge per test, not per file: a test inherits a TOR from
  its name, a `${tor}` template string, an enclosing `describe`, or a comment on the test. For a **system-level** orphan,
  also return what it checks; every live TOR whose promise it checks, if any (a `# UX Baseline`
  TOR applied to one screen, a behavior a TOR states), and whether it checks each in full or in
  part; any test already citing that TOR that checks the same case; whether what it checks is a
  detail 3A.2a keeps out of requirements (layout polish, copy); and whether it is a convention
  check (a `CLAUDE.md` line names it, or it enforces what a `CLAUDE.md` line or section requires
  — changelog style, a release workflow, a test seam, a quality gate).
- **neither level** — a test that reads static files (workflow YAML, changelog, CSS) drives no
  running product: report it as `below-level` with the note `static-file test`, and its TOR is covered only if other cover
  the block's **Coverage guard** counts carries it.

**Second wave.** For each TOR with more than one test, read the tests and judge, by what each
checks (a test's name mirrors its Given/When/Then; there is no case-label convention and a
`(component)` tag means nothing):
- `duplicate-case` — same TOR, same case;
- `same-level` — same TOR at two system levels asserting the same observable outcome at the
  same granularity. A UI test that checks what a person sees and an API test that checks the
  payload or status are distinct cases: keep both; so are a `tests/host` and a `tests/hil` test
  of one TOR (faked and real hardware);
- `overlap` — TOR A's test fully exercises TOR B.

A test that checks a distinct case of its TOR (a normal case and a robustness case, per the
block) is **not** a duplicate.

## Step 3: Route and Price — Requirements

Route each over-specified requirement by the `states` row (first match):

| Situation | Route |
|---|---|
| Kind `procedure`, `over-constrained` or `bundled` | Never batched. `/peak-workflow:capture-requirements <TOR>` on a `docs/` branch — a successor in the outcome form that lifts every such detail in the block; a `bundled` one is split only on the owner's answer. Any `copy`, `label`, `layout` or `diagnostic` lifts in the same block ride along in that successor. Price it with the `/add` retarget epic when the owning epic is Complete |
| Under `# Safety` | Never batched. `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` on a `docs/` branch |
| Disputed, Changed since verified, Edited without a record (a `check` finding A), or its `states` row has `historical_records` | Settle first: `/peak-workflow:capture-requirements <TOR>` |
| Owning epic's sidecar has a `check` finding C | Correct the sidecar line on a `docs/` branch first — quick-fix cannot record the lift there |
| Owning epic Not Started, In Progress, or Paused | `/peak-workflow:capture-requirements <TOR> <lift to the outcome form>` — that epic builds the successor; cheapest before it is built |
| Owning epic Implemented | After `/peak-workflow:wrapup-epic <id>` completes it |
| Not merged (`tor-lifecycle text <TOR> --rev <base>` exits 1 — created on an unmerged branch; `<base>` is the first of `develop`, `main`, `master` that exists, and this row is skipped when that is the current branch) | Edit in place on that branch — no record (capture-requirements L1) |
| Owning epic Complete, or no owner | **Batchable** — a copy lift through `/peak-workflow:quick-fix` (kinds `copy`, `label`, `layout`, `diagnostic` only) |

Price each batchable requirement: its owning epic, its citing test files
(the test files, helpers, and checklists among `git grep -l -w <TOR> -- . ':!docs/'`), the docs that cite it
(`docs/architecture.md`, `docs/design-notes.md`), and its screens. Flag an
operator-observed requirement (`# Verification: operator-observed`) `needs an observation`: its
lift asks the owner to perform its checklist, or records it as not observed. The conversion is one supersede
(a new ID in place), one reverify per owning epic, and every citing test retargeted to the
successor. The tests keep asserting the same copy — the lift changes no behavior.

## Step 3b: Classify and Route — Tests

Skipped when the run is `requirements`. Classify every test, from the Step 2 rows, as:

- **keep** — system level, cites a TOR, and checks a case no other test of that TOR checks.
  Legacy extras that check a distinct case are **kept**: the owner did not ask to cut cases,
  only tests that add nothing.
- **cite** — a system-level orphan that checks a live TOR's promise (a `# UX Baseline` TOR on
  one screen, a behavior a TOR states): the fix adds the TOR's ID to the test and keeps it — a
  distinct case of that TOR. Name every TOR it checks (`cite <TOR>, <TOR>`), and say for each
  whether it checks the TOR's whole Then or only part of it; what it checks beyond every cited
  TOR gets a capture suggestion, per the block. A duplicate of an already-citing test, or of
  another orphan cited for the same case, is a `duplicate-case` deletion instead, per the block.
- **delete** — with its kind: `orphan`, `below-level`, `duplicate-case`, `same-level`, or
  `overlap`. An `orphan` here is a below-level test citing no TOR, or a system-level one that
  matches no live TOR; when the latter checks behavior the product should keep, add
  `/peak-workflow:capture-requirements <behavior>` to its row — but not when it checks a detail
  3A.2a keeps out of requirements (layout polish, copy): its row says `UX Baseline <TOR>'s tests
  still guard <screen>` instead. Name the kept test that carries each TOR in the report (`<TOR>
  kept by <path::name>`).
- **helper check** — kept with its helper; listed under Delete only when its helper goes (every
  test using the helper, its own helper checks aside, is deleted).
- **convention check** — an orphan that is a convention check by the block's `orphan` rule, at
  any level: never batched. It goes to the Convention checks table (keep it, move it to a lint or
  check script, or delete it).
- **convert** — a below-level test whose TOR has no other cover the block's **Coverage guard**
  counts. A cite of this run gives it cover only when the cited test checks the TOR's whole Then
  (a partial cite leaves the convert in place); a TOR with such cover is not converted, and its
  below-level tests are plain `below-level` deletions. Name the system level to write
  (Playwright, API, CLI, library export, HIL, host — the block's **Levels** decide host vs HIL)
  and the directory it belongs in. A `# Safety` TOR with no automated `tests/hil` test is a
  convert to HIL, whatever other cover it has. A TOR whose
  only tests read static files (workflow YAML, changelog, CSS) has no system level to convert
  to: it goes to Not batchable with `/peak-workflow:capture-requirements <TOR>`.

The rules behind every kind are the **Requirements-based tests** block's; this step only applies
them.

**Apply the block's Coverage guard** to every proposed deletion, as it stands there (what counts
as cover, and the `# Safety` TOR's last `tests/hil` test). Helpers are not tests. A deletion that fails the guard
becomes a **convert** (the TOR needs a system-level test first) or is dropped to **Not
batchable** with the reason.

**Route by owning epic**, with the same table as Step 3 — Not Started, In Progress or Paused
→ that epic (its wrapup will remove them, or edit its plan); Implemented → after
`/peak-workflow:wrapup-epic <id>`; Complete, or no owner → **batchable**. An orphan has no
owner and is batchable; so is a cite. Price each batchable item: files deleted, tests deleted,
helpers only those tests use (with their helper checks), tests cited, and for a convert the
system-level test to write. Exports and types left unused: for a whole-file deletion, name those
only the deleted file imports; a test deleted from inside a kept file can strand an export only
the project's `deadcode` gate finds — write `found at apply time` (quick-fix runs that gate on
every batch).

**Reusing a previous run.** Rows from an earlier doctor run (its report names the commit it ran
on) may be reused only for a test file unchanged since then (`git diff --quiet <run-sha> --
<file>` exits 0); every other file is read again. Only the reading is reused — what each test
drives, cites and asserts; every verdict (keep, cite, delete, convert, helper check, convention
check) is judged again against the current rule, since the rule may have changed since.

## Step 4: Plan Batches

### Requirements batches

Batching is an **advisory plan**, not a contract: any grouping that keeps the limits below is a
valid plan, two runs may draw a boundary differently, and the plan is redrawn each time this
skill runs after a batch merges. Say so in one line under the batch table. To keep runs close,
apply these rules in order. A requirement's **screen** is the lowest `S-NN` its steps name (one
naming no screen groups by feature file and sorts after every screen); a group's `S-NN`s are
every `S-NN` any of its requirements names; **file order** is feature number, then position in
the file.

Group the batchable requirements, in this order:
1. **Shared text first.** Requirements that quote the same over-specified text (`"Retry"`,
   `"Open folder…"` — a text two or more requirements quote) form one batch — renaming that text
   later is the change the conversion makes cheap. A requirement that quotes two shared texts
   joins the larger group; equal sizes → the text whose first quoting requirement comes first in
   file order. A text left with one requirement is no longer shared; that requirement groups by
   rule 2.
2. **Then one group per (screen, feature file) pair** for the rest.
2a. **Split any group above 15 requirements** before merging — sort it by screen, then feature
   file, then file order, and cut it into runs of at most 15 — so every hand-off fits quick-fix's
   copy-lift size.
3. **Merge small groups** (fewer than 8 requirements) — on the same screen, then in the same
   feature file, then any — while a merged batch stays at **most 15 requirements and 4 owning
   epics** (one quick-fix session's lift and reverify load); nothing merges into a batch already
   over 4 epics. A shared-text group merges into another only on the same screen — the two share
   at least one `S-NN`. It keeps all its epics — that is the batch's point — and is
   split by screen only above 15 requirements; a batch over 4 epics says so in its row
   (`<e> reverifies — expect a long session`). Merge the smallest group first (ties: lowest
   screen, then first requirement in file order). It joins the allowed group that shares the
   most `S-NN`s with it, then one in the same feature file, then the smallest, then the lowest
   screen, then the group whose first requirement comes first in file order. Repeat until no
   merge applies.
4. Aim for few batches: a batch of 1–2 requirements is left only when nothing can merge with it.

Order batches by size, largest first. Each batch gets its hand-off line:
`/peak-workflow:quick-fix Lift <every shared text and screen name in the batch — the feature-file name for a group that names no screen> requirements to the outcome form — amends <TOR>, <TOR>, … (owner-approved)`.

### Tests batches

Skipped when the run is `requirements`. Two kinds, both advisory in the same sense:

Every hand-off names a test by `path::<full test name>` — never truncated, a template name as its
literal source title; `@L<line>` may follow as a hint only, since an earlier batch can move lines
— or a whole file by its bare `path`. The kept-by list does not travel: quick-fix's coverage
guard recomputes cover for every TOR a deleted test cites and is the authority (the report keeps
the full Kept by table for the reader). Entries:
- a whole file — `path (<kind>[ + <kind>…]; <N> tests)`;
- one test — `path::name (<kind>; <TOR>[, <TOR>…])`, an orphan `path::name (orphan; no TOR)`;
- a cite — `path::name (cite <TOR>[, <TOR> (in part)…])` — a partial cite marked as the block says;
- a helper check going with its helper — `path::name (helper check; <helper>)`.

- **Test-deletion batches.** Whole files first, grouped by directory and then by feature file
  (the feature whose TORs the file cites), about **30 files** each, largest first — "largest"
  counts the test definitions a batch removes. A batch stays inside one top-level test directory;
  a directory's remainder under about 10 files joins the next directory's batch rather than
  standing alone. Tests that must be deleted from inside a kept file follow, by the same grouping. Cites ride in these
  batches, grouped with their file's deletions. A deletion whose TOR is kept only by a cited test
  goes in the cite's batch or a later one, and the batches holding cites are numbered first
  (largest first among them), then the rest, then every convert batch. Each row names the exports and types the batch leaves unused (or `found at apply time`) —
  an estimate from imports only; quick-fix's deadcode gate is the authority.
  Each batch gets the hand-off line: `Remove redundant tests — batch k of n: <entry>, <entry>, …`.
- **Convert batches.** At most **5 TORs** each, after every deletion batch (a convert's
  old tests are deleted by the convert itself, so a deletion batch never needs to wait for one),
  grouped by feature file, largest first (most TORs); groups under 5 TORs from different feature
  files merge into one batch while it stays at 5. Each batch gets the hand-off line:
  `Convert tests to system level — batch k of n: <TOR> (<level> test in <dir>; then remove <entry>, …), …`

**The batch that empties a directory also removes its tooling**, whether it is a deletion or a
convert batch — the preload, the devDependencies only those tests used, the build system's
registration of the directory (a CMake `add_subdirectory`, a test target), the `test` script path
(the whole `test` script, and its call from `check`, when no unit-runner directory is left — a
bare `bun test` would collect the Playwright specs), the test-runner config (`bunfig.toml`
preload) and Knip `entry` globs that now match nothing, and exports that only those tests used — unless a kept test still needs a piece of it (name the
piece and the test), and says so in its row.

Both are run by `/peak-workflow:quick-fix` in its test-batch mode; its amendment path never
applies to them. Neither batch edits `CLAUDE.md` — the `Test directories` and `Tests` lines it
would change are printed in the report as a hand edit.

## Step 5: Report

Print the part(s) the run covers, in this order. `requirements` prints only the first section,
`tests` only the second.

```
## Doctor — Requirements

TL;DR: <N> of <M> live requirements in scope are over-specified (<c> copy, <l> label, <y> layout,
<d> diagnostic, <p> procedure, <o> over-constrained, <b> bundled); converting the <B> batchable ones takes
<K> batches, <E> epic reverifies (distinct epics across the whole run, each counted once; per-batch numbers appear only in the Batches table), and <T> distinct test files retargeted. Largest saving: <shared text> (<n> requirements).

### By Feature File
| File | Live | No over-specification | Over-specified | Borderline |
|---|---|---|---|---|

### Batches (run with /peak-workflow:quick-fix, one per session)
| # | Shared text / screen | Requirements | Epics to reverify | Test files | Docs to update | Needs an observation | Hand-off |
|---|---|---|---|---|---|---|---|
Advisory plan: any grouping within 15 requirements / 4 epics is valid; a re-run may draw boundaries differently.

### Not Batchable
| TOR | Why | Route |
|---|---|---|

### Borderline — decide before converting
- <TOR> — "<text>": <why 3A.2a does not settle it>; recommended: <exact | outcome>, because <one clause>

### Examples
<three over-specified rows with their proposed outcome wording, covering different kinds, and two Exact rows, each naming the 3A.2a left-column category that keeps it exact (its short name, such as `machine-read interface` or `declared format`, not the table cell)>

## Doctor — Tests

Run on <short sha>.
TL;DR: <F> test files, <T> test definitions; <K> to keep, <I> to cite, <X> to delete (<o> orphan,
<b> below-level, <d> duplicate-case, <s> same-level, <v> overlap), <P> helper checks kept with
their helper, <C> TORs to convert, <W> convention checks for the owner; <n> deletion batches and <m> convert batches. <A> TORs are
covered by a system-level test already, <L> by a checklist, <H> by HIL, <B> by below-level tests
only, <G> have no cover at all.
[When sampled:] Sampled audit — run inside a sub-agent; <directories> were sampled, not read in full.

### By Directory
| Directory | Files | Tests | Keep | Cite | Delete | Convert | Helper checks | Convention checks | Helpers |
|---|---|---|---|---|---|---|---|---|---|

### Batches (run with /peak-workflow:quick-fix, one per session)
| # | Kind | Scope | Files | Tests | Cites | Exports left unused | Tooling removed | Hand-off |
|---|---|---|---|---|---|---|---|---|
Advisory plan: about 30 files per deletion batch, at most 5 TORs per convert batch; a re-run may draw boundaries differently.

### Delete
| Test (path::name) | Kind | TOR | Kept by | Note |
|---|---|---|---|---|
(Note: a capture suggestion, `UX Baseline <TOR>'s tests still guard <screen>`, or `helper check of <helper>`)

### Cite
| Test (path::name) | What it checks | TOR(s) to cite | Capture for the rest |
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

Omit a section with no rows. When nothing in scope is over-specified, the requirements part
prints only the TL;DR line (`No requirement in scope is over-specified.`) and the By Feature
File table; when no test is over-testing, the tests part prints only its TL;DR line (`No test in
scope is redundant.`) and the By Directory table. A TOR with no cover at all (none the block's
**Coverage guard** counts) is listed under Not Batchable, not as a
deletion — the audit never makes coverage worse and says so when it finds a gap.

## Step 6: Hand-off

Ask with `AskUserQuestion`, offering only the options that exist:
- Question: `"Run tests batch 1 (<kind>, <n> files), run requirements batch 1 (<shared text or screen>, <n> requirements, <e> epics to reverify), or later?"`
- Options: `["Run tests batch 1 now (recommended)", "Run requirements batch 1 now", "I'll run the batches later"]`

**Tests first is recommended**: a later lift then has fewer tests to retarget. When only one part
has batches, offer only that part's option and the later option. A `procedure`,
`over-constrained` or `bundled` finding is never a batch — name its
`/peak-workflow:capture-requirements <TOR>` line in the report instead.

On **Run tests batch 1 now**, invoke `Skill({ skill: "peak-workflow:quick-fix", args: "<batch 1's
hand-off text, without the /peak-workflow:quick-fix prefix>" })`. On **Run requirements batch 1
now**, invoke the same skill with the requirements batch's hand-off text. quick-fix asks for the
owner's approval itself; this question is not that approval. Otherwise end — the batch tables
are the plan, and re-running `/peak-workflow:doctor` later shows what is left.
