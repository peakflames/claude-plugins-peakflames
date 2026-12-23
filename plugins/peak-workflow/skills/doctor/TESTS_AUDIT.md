# doctor — the tests part: Step 2's Tests, Step 3b, Step 4's Tests batches

Read when the run audits tests (blank arguments, or `tests` first); give its path to each tests worker and second-wave worker. Sections it cites by number are in files beside it: the Format Guard, Step 1, Step 2's worker launch, Step 4's batch size and answers, Step 5 and Step 6 in `SKILL.md`; Continue Mode and `continue --all` in `CONTINUE_MODE.md`; Step 2's Requirements, Step 3 and Step 4's Requirements batches in `REQUIREMENTS_AUDIT.md`; Step 2's Tests, Step 3b and Step 4's Tests batches in `TESTS_AUDIT.md`. "The template" is `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`; "the block" is the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; 3A.2 and 3A.2a are in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`; `tor-lifecycle` is the helper as the Format Guard calls it.

Contents: Step 2: Tests (row format, second wave) · Step 3b: Classify and Route — Tests (Reusing a previous run) · Step 4: Tests batches (the step that empties a directory)

---

## Step 2: Tests

The **level** of a test is judged by what it drives, never by its directory name (the directory
is only a hint):
- **Below level** — what the block's **No unit tests** bullet names: it renders a component,
  imports the product's own modules (any path or alias) and calls them, or performs its When
  through the app's IPC or `app.evaluate` — except where the block allows it: setting up a
  double, a native surface (the application menu, the tray, a window action through Electron's
  window API), and the foreign caller of a boundary TOR (**Requirements about a boundary**).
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
- **wrong cites** — a test that cites a TOR whose promise it does not check: name the one live
  TOR it does check (read the candidates and decide — never `likely X / Y`), in full or in part,
  or `none`;
- **what is missing** — for a system-level test citing a TOR in part, and for a TOR whose Then
  covers several cases (`in any of its states`, `for every step`, `each`), which cases the citing
  tests check and, in a few words, what no test checks yet (`the loading state`; `six lines
  exactly and consecutively, nothing added`);
- **wrong place** — a test at a level its directory does not hold (an API test under
  `tests/unit`), or one that takes its expected value from the product's own code (imports the
  constant it checks): where it belongs and what its oracle should be;
- **needs** — a test that skips, or cannot show its Then, on this computer: the operating system
  and tooling it needs (`Windows 11 with PowerShell 7 and Git Bash`, two Linux distributions, the
  board);
- **template titles** — one source test written with a template title (`%s`, `${…}`, a loop
  variable) stands for every case it generates: one row, its literal source title;
- **level rulings** — each place the block needed reading to place a test (`closing a window
  through app.evaluate`), as one line: the case and the level decided. Doctor puts them in the
  plan, so later sessions read the same answer.

**Second wave.** For each TOR with more than one test, read the tests and judge, by what each
checks (a test's name mirrors its Given/When/Then; there is no case-label convention and a
`(component)` tag means nothing):
- `duplicate-case` — same TOR, same case;
- `same-level` — same TOR at two system levels asserting the same observable outcome at the
  same granularity. A UI test that checks what a person sees and an API test that checks the
  payload or status are distinct cases: keep both. A test with checks the other lacks that fall
  inside the Then is not `same-level` either: those checks are part of the requirement; so are a `tests/host` and a `tests/hil` test
  of one TOR (faked and real hardware);
- `overlap` — TOR A's test fully exercises TOR B.

A test that checks a distinct case of its TOR (a normal case and a robustness case, per the
block) is **not** a duplicate. A deletion needs its survivor to check what the TOR's Then asks,
not everything the deleted test did: the deleted test's checks beyond the TOR's Then (a payload
key name, an extra field) are listed in its row as `Not carried over: <check>`, for the owner.

## Step 3b: Classify and Route — Tests

Skipped when the run is `requirements`. Classify every test, from the Step 2 rows, as:

- **keep** — system level, cites a TOR, and checks a case no other test of that TOR checks.
  Legacy extras that check a distinct case are **kept**: the owner did not ask to cut cases,
  only tests that add nothing. An API test that checks the payload or status of a TOR whose Then
  is about what a person sees is such a distinct case (Step 2's `same-level`): keep it with its
  cite as it is — never a recite to the same TOR.
- **cite** — a system-level orphan that checks a live TOR's promise (a `# UX Baseline` TOR on
  one screen, a behavior a TOR states): the fix adds the TOR's ID to the test and keeps it — a
  distinct case of that TOR. Name every TOR it checks (`cite <TOR>, <TOR>`), and say for each
  whether it checks the TOR's whole Then or only part of it; what it checks beyond every cited
  TOR gets a capture suggestion, per the block. A duplicate of an already-citing test, or of
  another orphan cited for the same case, is a `duplicate-case` deletion instead, per the block.
- **Never for a requirement being settled**: a test citing a Disputed or Changed-since-verified
  requirement is not deleted, converted or recited by any step — it stays until that requirement
  is settled (its `Settle first` step, `/peak-workflow:capture-requirements <TOR>` — Step 3's table in
  `REQUIREMENTS_AUDIT.md`); list it with that route.
- **delete** — with its kind: `orphan`, `below-level`, `duplicate-case`, `same-level`, or
  `overlap`. An `orphan` here is a below-level test citing no TOR, or a system-level one that
  matches no live TOR; when the latter checks behavior the product should keep, the plan holds a decision
  `Must the product keep <behavior>?` — answers `Promise it` (a new requirement, below) or `Delete the
  test` (an `orphan` deletion entry). `Promise it` is a plan step `/peak-workflow:capture-requirements Add requirements — <what> (plan …,
  step …)` whose entries follow capture-requirements Step 3E's form (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md`; the `TOR-NN-NEWk` placeholder, behavior, feature file, test, TOR it cited before, **owning epic**); the epic is found in
  this order: the epic that owns the TOR the test cited before; else the epic whose merge added
  the test (git history); else `no owning epic`. The new requirement joins that epic and a fresh
  agent verifies it (capture-requirements Step 3E). Its cost line says so: "one check of it by
  that epic" — or, with no owning epic, "one epic written by the adopt step" (Step 3E adds an
  `Adopt requirements` step for it). When the test cited a TOR that a retire record withdrew, the decision names that
  record (`<CR-ID>`), so the owner knows "Promise it" reintroduces it. Never for a detail 3A.2a keeps out of requirements (layout polish, copy): its row says `UX Baseline <TOR>'s tests
  still guard <screen>` instead. Name the kept test that carries each TOR in the report (`<TOR>
  kept by <path::name>`).
- **helper check** — kept with its helper; listed under Delete only when its helper goes (every
  test using the helper, its own helper checks aside, is deleted).
- **convention check** — an orphan that is a convention check by the block's `orphan` rule, at
  any level: never batched without the owner's answer. It goes to the Convention checks table (keep it, move it to a lint or
  check script, or delete it). Each answer rides a **Remove redundant tests** step as an entry:
  keep is `(convention; keep — label <CLAUDE.md section>)`, move is `(convention; move —
  <script>)`, delete is `(convention; owner decided)` — the decision rides the next unticked
  Remove step (or a letter-ID one). One labelled `// Convention check:` (any text after the prefix) on the
  line above it was decided already (kept): count it in the TL;DR and list it nowhere else.
- **convert** — a below-level test whose TOR has no other cover the block's **Coverage guard**
  counts. A cite of this run gives it cover only when the cited test checks the TOR's whole Then
  (a partial cite leaves the convert in place); a TOR with such cover is not converted, and its
  below-level tests are plain `below-level` deletions. Name the system level to write
  (Playwright, API, CLI, library export, HIL, host — the block's **Levels** decide host vs HIL)
  and the directory it belongs in. A `# Safety` TOR with no automated `tests/hil` test is a
  convert to HIL, whatever other cover it has. A TOR with no system level (the block's
  **Requirements with no system level**: its subject is the project's tooling, or its only tests
  read static files) is never converted. One whose subject is the project's tooling is `not about
  the product` and takes the `not about the product` row's retire route (Step 3's table,
  `REQUIREMENTS_AUDIT.md`: a capture-requirements retire, then a quick-fix `Clear the citations of …` step, the pair placed first among
  the requirements steps as Step 4's Requirements batches end by saying); one that only lacks a system-level test goes to
  Not batchable with `/peak-workflow:capture-requirements <TOR>` (restate it as product behavior,
  or retire it).
- **recite** — a test that cites a TOR whose promise it does not check, but checks another live
  TOR's: the fix swaps the old ID for the new one (`recite <old> → <new>`, `(in part)` after the
  new one when it checks part). Name exactly one new TOR, from Step 2's wrong-cite row. One that
  checks no live TOR's promise is an `orphan` deletion. The old TOR must keep the cover the guard
  counts without it, since the wrong cite may have been counted as that cover.
- **move** — a test whose level is right but whose place is wrong (an API test under
  `tests/unit`): the fix moves the file to the right test directory.
- **expect** — a test that imports from the product the value it checks (the constant, the
  default): the fix writes the expected value into the test, which stays where it is.
- **tighten** — a TOR whose system-level tests check only part of its Then, with no below-level
  test of it to convert (a gap, not a redundancy): the fix extends an existing system-level test's
  assertions — no new test — and drops its `(in part)` mark. Name the test and what it must also
  assert, from Step 2's what-is-missing row. A reverify of the TOR follows in a fresh context (a
  reverify only checks; it never adds the missing assertion), so plan both.

The rules behind every kind are the **Requirements-based tests** block's; this step only applies
them.

**Apply the block's Coverage guard** to every proposed deletion, as it stands there (what counts
as cover, and the `# Safety` TOR's last `tests/hil` test). Helpers are not tests. A deletion that fails the guard
becomes a **convert** (the TOR needs a system-level test first) or is dropped to **Not
batchable** with the reason.

**Route by owning epic**, with the same table as Step 3 (`REQUIREMENTS_AUDIT.md`) — Not Started, In Progress or Paused
→ that epic (its wrapup will remove them, or edit its plan); Implemented → after
`/peak-workflow:wrapup-epic <id>`; Complete, or no owner → **batchable**. An orphan has no
owner and is batchable; so are a cite, a recite, a move and a tighten. **Converts never become an
epic of their own when a Complete epic owns their TORs**: `/peak-workflow:add` never edits a
Complete epic and drops a requirement another epic owns, and `start-epic` and `wrapup-epic` stop
on an epic with no requirements unless it is a task epic, and a convert's coverage guard lives in
`quick-fix` — so they stay quick-fix convert batches, and the plan says why
in one line. **Converts of unassigned TORs** (no owning epic) are convert batches too, as many as
the batch size needs, followed by one `Adopt requirements — <what>` step for all their TORs:
`/peak-workflow:add adopt <TOR>, <TOR>… — <what> (plan <path>, step <id>)`, costed "one epic
written, one check of it". It writes a Complete epic for them, verified by a fresh agent, and runs
under `continue --all`; they never become `/add`, `start-epic` or `wrapup-epic` steps.
Price each batchable item: files deleted, tests deleted, helpers only those tests use (with their helper checks), tests cited, and for a convert the
system-level test to write. Exports and types left unused: for a whole-file deletion, name those
only the deleted file imports; a test deleted from inside a kept file can strand an export only
the project's `deadcode` gate finds — write `found at apply time` (quick-fix runs that gate on
every batch).

**Reusing a previous run.** Rows from an earlier doctor run — its `rows-<stamp>.tsv` (Step 1
item 0), whose header names the commit it ran on — may be reused only for a test file unchanged
since then (`git diff --quiet <run-sha> -- <file>` exits 0) whose rows the rows file keeps enough
of: every row's verdict is `keep`, `helper-check`, or `delete:` `below-level`, `duplicate-case`,
`same-level` or `overlap`, and every TOR they cite is live in Step 1's `states`. Use those rows
instead of reading the file (Step 2's launch says where they go); every other file is read again —
an orphan's matching TORs, a convention-check flag, a wrong cite's right TOR, a move's place or an
expect's values, what is missing, and what a test needs are not in the rows. Only the reading is reused — what each test
drives, cites and asserts; every verdict (keep, cite, delete, convert, helper check, convention
check) is judged again against the current rule, since the rule may have changed since. The rows
file's layout is the template's **The rows file**; pass only its `file` and `test` rows.

## Step 4: Tests batches

Skipped when the run is `requirements`. Each batch is a plan step whose command is one short line
naming the plan and step — `/peak-workflow:quick-fix <hand-off> — batch k of n (plan <plan path>,
step <id>)` — and whose entries go in the step's own fenced block, one per line (quick-fix reads
them there). Advisory: any grouping within the batch size is valid, and a re-run may draw boundaries
differently (Step 5's report).

Every entry names a test by `path::<full test name>` — never truncated; `@L<line>` may follow as a
hint only, since an earlier batch can move lines — or a whole file by its bare `path`. A test
written with a template title (`%s`, `${…}`, a loop variable) is named by its literal source
title, placeholder as written, and that one entry stands for every case it generates. Kept-by
lists do not travel in entries: quick-fix's coverage guard is the authority, and looks each TOR
up in the rows file's `cover` rows. Entries:
- a whole file — `path (<kind>[ + <kind>…]; <N> tests)`;
- one test — `path::name (<kind>; <TOR>[, <TOR>…])`, an orphan `path::name (orphan; no TOR)`;
- a convention check the owner answered — `path::name (convention; keep — label <CLAUDE.md
  section>)`, `path::name (convention; move — <script>)` or `path::name (convention; owner
  decided)` (delete); recorded by the decision's answer, never written before it;
- a cite — `path::name (cite <TOR>[, <TOR> (in part)…])` — a partial cite marked as the block says;
- a recite — `path::name (recite <old TOR> → <new TOR>[ (in part)])`;
- a move — `move <path> → <other dir>[ (expect <values>)]` — only when the directory changes; never
  a bare path, which means delete;
- an expect — `expect <path>[::<name>] (<the literal values it asserts instead of importing>)`;
- a tighten — `path::name (tighten <TOR>: <what it must also assert>)`;
- a helper check going with its helper — `path::name (helper check; <helper>)`;
- a convert — `<TOR> (<level> test in <file>[; needs <computer>]; then remove <entry>, …)`, then,
  for each other TOR a removed file cites, `also cited: <TOR> kept by <path::name>`.

When a batch's single-test entries would remove every test left in a file, the entry is the whole
file and the step says `empties <path>`; a step that empties no file says `no whole file`. Each step's `Already without cover` line comes from the rows' `cover`
verdicts (the template defines it).

- **Cite steps first.** Cites and recites, grouped with their file's deletions; a deletion whose
  TOR is kept only by a cited test goes in the cite's step or a later one. Moves ride here too.
- **Delete steps.** Whole files first, grouped by directory and then by feature file (the
  feature whose TORs the file cites), up to the batch size's files, largest first — "largest"
  counts the test definitions a step removes. A step stays inside one top-level test directory;
  a directory's remainder under about a third of the size joins the next directory's step rather
  than standing alone. Tests that must be deleted from inside a kept file follow, by the same
  grouping. Several delete steps may run in one sitting: say so (`May follow step N in the same
  session`). Each names the exports and types it leaves unused (or `found at apply time`) — an
  estimate from imports only; quick-fix's deadcode gate is the authority.
- **Convert steps**, after every delete step (a convert deletes its own old tests). Group by the
  old file they empty: every TOR whose below-level tests live in one file is converted in the
  same step, which then removes that file — so each step ends with a deletion and no requirement
  has old and new tests side by side between steps. Fill a step with whole files' TORs, up to the
  batch size's requirements; a file whose TORs exceed it is split across steps that run in one
  sitting, the file removed by the last. A TOR whose old tests span two files ties those files
  into one step (or into steps of one sitting); the step removes each file it empties. A TOR that can only be shown on another computer (its
  Then has a Windows branch; its test needs a shell this computer lacks) goes in a step of its
  own with that `Needs:` line, run on that computer, so the rest is not held up; when only one
  branch of a TOR needs the other computer, the branch of the computer the audit ran on is
  converted in the ordinary step — whose `Needs:` line then names that computer (`Needs: macOS`)
  — with its old tests of the other branch kept, and the other branch goes in the platform step.
- **Tighten step, then reverify step.** One quick-fix step tightens every partial test
  (`Tighten partly testing tests (plan …, step <id>)`); after it, one step lists one
  `/peak-workflow:wrapup-epic <owning epic> reverify <TOR> (plan <plan path>, step <id>)` sub-box
  per TOR, each in a fresh context, one after another (each merges into the base in the same
  checkout). Continue Mode runs the first unticked sub-box.
- **Hand-off names.** `Remove redundant tests` for cite and delete steps (recites, moves and
  helper checks ride in them), `Convert tests to system level` for converts, `Tighten partly
  testing tests` for the tighten step.

**The step that empties a directory also removes its tooling**, whether it is a deletion or a
convert step — the preload, the devDependencies only those tests used, the build system's
registration of the directory (a CMake `add_subdirectory`, a test target), the `test` script path
(the whole `test` script, and its call from `check`, when no unit-runner directory is left — a
bare `bun test` would collect the Playwright specs), the test-runner config (`bunfig.toml`
preload) and Knip `entry` globs that now match nothing, and exports that only those tests used.
Before listing a piece, `git grep` the kept tests and fixtures for it (a fixture of a live
requirement's test may load the same preload or testing library): a piece they still use stays,
and the step names it, the test and its requirement.

All are run by `/peak-workflow:quick-fix` in its test-batch mode; its amendment path never
applies to them. No step edits `CLAUDE.md` — the `Test directories` and `Tests` lines it
would change go in the plan's last step, Hand edits to `CLAUDE.md`.
