# Plan Template — `/peak-workflow:start-epic`

This file is the lifecycle template that `start-epic` Step 4 plans must follow. Copy the Opening
and Closing sections verbatim into your plan, substituting placeholders with values derived
in Step 1. The Middle section ("Implementation work") is the only place where epic-specific
steps are authored.

Placeholder reference:

- `<id>` — the epic ID: the first word of `$ARGUMENTS`, verbatim (7-char alphanumeric)
- `<short-name>` — extracted from the spec filename in Step 1
- `<N>` — source issue number from Step 1 (omit announce/trailer if unknown)
- `<base-branch>` — `develop` if it exists, else `main`, else `master`
- `<TOR-list>` — comma-separated list of TOR IDs from the Requirements Anchors table, after
  `start-epic` Step 1 item 6's decisions
- `<anchor-decisions>` — Step 1 item 6's answers, one per line (`Replace TOR-old with TOR-new
  (CR-…)`, `Drop TOR-old (retired in CR-…)`, `Correct the Feature File cell of TOR-…`), or `none`
- `<retired-IDs>` — removal epics only: the retired IDs from the spec's `## Removal` section
- `<done-when-items>` — task epics only: the items of the spec's `## Done When` section, verbatim
- `<platform>` — platform checks only: the sidecar's `platform:` line (e.g. `Windows 11`)
- `<checked-list>` — platform checks only: the requirements `tor-lifecycle checks <id>` lists,
  comma-separated (they belong to other epics; this epic re-checks them on `<platform>`)
- `<test-directories>` — every directory listed under Test directories in CLAUDE.md's
  Verification & Quality Gates section, space-separated (e.g., `tests/api tests/e2e`; if the line is
  absent, the single test directory that section names). If no directory can be derived (a
  legacy Tests row like `pytest` names none), `start-epic` Step 1 item 4b already asked the
  user and resolved this value before plan mode; if the user declined to record it, replace
  the per-directory grep loop with `git grep --untracked -l "<TOR-ID>" -- ':!docs'` (the
  `--untracked` flag matters — new test files are not yet staged at self-assessment time).
- `<deferral-count>` — the `Count:` value from the handoff's Deferrals section (filled at
  execution time, like `<record title>` and the TOR lists in the commit message — not at plan time)
- `<handoff-path>` — `docs/implementation-plan/session-handoffs/epic-<id>-implemented.md`

When copying, drop notes addressed to the plan author ("omit this paragraph when…", "Copy this
paragraph verbatim…"); keep every rule.

---

## Standing rules (always at the top of the plan, above item 1)

**Standing rules (whole run).** If this plan's text was cut short (a compaction note says so),
read the full plan again before the next step: its plan file when a note names one, and
`${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md` for the steps and gates copied from it.
The person watching may not see your tool results: before your first step, say in a line what
you are about to do. As each step ends, say what you found and what's next in the same message
as your next tool call, so the update doesn't end your turn. Close with a short recap that
stands on its own: what was done, what was found, what needs the person, and the next command.

## Opening steps (always the first four plan items)

1. **Create (or verify) feature branch** — run `git branch --show-current` to check the
   current branch. Then check whether the target branch already exists:
   ```bash
   git show-ref --verify --quiet refs/heads/feature/epic-<id>-<short-name>
   ```
   Exit 0 = exists, nonzero = missing. (Do **not** rely on `git branch --list … && echo
   "exists"` — that pipeline always exits 0 and produces false positives.) Then:
   - If already on `feature/epic-<id>-<short-name>`, confirm and continue.
   - If the branch exists but you are not on it, run `git checkout feature/epic-<id>-<short-name>`.
   - If the branch does not exist, detect the base branch (`develop` > `main` > `master`),
     switch to it, run `git pull --ff-only origin <base-branch>` if `origin/<base-branch>` exists
     (stop and show git's message if the pull fails), and run `git checkout -b feature/epic-<id>-<short-name>`.

2. **Update status to "In Progress"** — edit `docs/implementation-plan/status/epic-<id>.md`:
   change `status: Not Started` (or `status: Paused`) to `status: In Progress`, and set
   `owner: <git config user.name>` — replace `owner: —` (insert the line after `status:` if an
   epic skipped by `/peak-workflow:upgrade` has none), and keep it if it already names you (case-insensitive; any name you have committed under with your
   `git config user.email` counts). If it names someone else, the user confirmed taking it over at
   `start-epic` Step 2.5 — replace it and say so in one line. Leave `implemented:`,
   `completed:`, and `requirements:` unchanged except for the anchor decisions below. Capture whether this is a
   **fresh transition** (prior status was Not Started or Paused) or a **resumption**
   (prior status was already In Progress, or was Implemented — rework after a wrapup FAIL).
   Item 3 uses this. On a Paused → In Progress transition, also `git rm` the
   `session-handoffs/epic-<id>-paused.md` handoff (git keeps it) and set `handoff: —`; both land in
   the closing Commit step, so a later interrupted session still trips the Recovery Check.

   Also update the epic spec file's `**Status:**` header line (the spec path was already
   identified in Step 1, at `docs/implementation-plan/phase-*/epic-<id>-*.md`) to
   `**Status:** In Progress` (no date), so the spec stays in sync with the sidecar.

   Then apply these anchor decisions (omit this paragraph when `<anchor-decisions>` is `none`):
   <anchor-decisions, one bullet each>. In the spec's
   Requirements Anchors table, put each successor in its predecessor's row (same position, the
   successor's feature file) or delete the dropped row; in the sidecar's `requirements:` line,
   make the same swap or removal. Touch no other epic's files.

3. **Announce work-started on GitHub** — if Step 1 captured no source issue, replace this plan
   item with: `GitHub announce: SKIP — no source issue`. If this is an autopilot run (the session
   was given rules headed "Autopilot"), replace it with:
   `GitHub announce: SKIP — autopilot run (gh is off limits unattended)`. Otherwise, run only if (a) this is a
   fresh transition (not a resumption) and (b) `gh auth status` succeeds:
   ```bash
   gh issue comment <N> --body "Epic <id> work has started on branch \`feature/epic-<id>-<short-name>\`. I'll follow up here when the PR opens."
   ```
   On `gh` failure, print a warning and continue — this is a courtesy, not a blocker.

4. **Create tasks (user stories)** — create one task per TOR ID in the Requirements Anchors
   table, or one task per small group of closely-related TOR IDs from the same feature file
   (typically 5–10 tasks for a normal epic). Each task is a **user story** whose:
   - **Subject** = the TOR ID + its title from the `tor-lifecycle titles` run (e.g., "TOR-01-Afs657G: tool shall report version to stdout")
   - **Description** = the full Given/When/Then from the feature file, verbatim

   Grouping guidance: TOR IDs that touch the same source file or module can be in one task.
   TOR IDs that address entirely different surfaces (e.g., one CLI flag vs. one API endpoint)
   should be separate tasks.

   A removal epic adds one task, `<record title> (<CR-ID>)`, whose description is the
   spec's `## Removal` section. A task epic has one task per Done When item (subject: the item;
   description: how it is checked); a platform check adds one task per checked requirement, or
   per small group, subject `<TOR> on <platform>`, the Given/When/Then as its description.

   Issue a single batched `TaskCreate` call (one tool use creating all tasks) rather than
   sequential calls — this is faster and keeps the task list atomic.

---

## Middle steps (implementation work)

Authored per-epic. Derive these from the TOR IDs' Given/When/Then and the spec's Key
Components. Each middle step must:

- **Explicitly name the TOR ID(s) it implements** — e.g., "Implement the version-flag handler
  to satisfy **TOR-01-Afs657G** ('the system shall report its part number and version to
  standard output when invoked with `-v`')."
- **Name the specific files to create or modify** — use actual paths from Key Components.
- **Include a requirements-based test for each TOR ID** — see **Requirements-based tests**
  below. The test must mirror the Gherkin structure: arrange the Given preconditions, act on
  the When, assert the Then outcome. Name the test file and test method/function. **The TOR ID
  must appear literally in the test** (name, docstring, or a comment on the test) — wrapup
  locates tests by grepping every directory in `<test-directories>` for the TOR ID and nothing
  else. If the Then names a quantity or boundary (e.g., 10,000 rows), the test's Given must
  construct it; a test that only checks a flag is accepted does not mirror the Then. When the
  Then asserts what a screen's state or control says (an outcome-form TOR — capture-requirements
  3A.2a), the test asserts the exact text from that screen's `ux/screens.md` States block and
  wireframe, and finds controls by role plus that exact name; placeholders in that copy
  (`<folder>`) are filled with the Given's test data. With no `ux/screens.md` (CLI, Service,
  Library, Embedded), the test pins the text itself. A paraphrase, a loose regex, or a
  visibility-only check does not mirror it. Where a TOR itself quotes text, the TOR wins over
  `ux/screens.md` — note the difference in the handoff.

**Requirements-based tests.** This block is the one definition of the project's testing rule;
`quick-fix`, `doctor`, `wrapup-epic`, `capture-requirements`, `setup` and the stack sheets cite
it by this name. A TOR is verified against the running product, black-box, and nothing else is
tested. Copy the rule's short form ("every test traces to a TOR and drives the running product
through an interface a person or another system uses; no unit or component tests") into the plan
next to the middle steps.

- **Levels.** Every test drives the running product through an interface a person or another
  system uses:
  - Playwright UI (browser or Electron);
  - the product's API against a running server and its real data store, if it has one (Hono
    `app.request()` counts: the full in-process pipeline against the real data store);
  - the CLI binary, run as a subprocess (a CLI's `main()` or a `CliRunner`-style call in the test's
    own process is below-level — the in-process exception covers HTTP apps only);
  - a library's public exports (Project type Library only — elsewhere an exported `src` module
    is an internal);
  - a scheduled job (a digest, a cleanup), through its test-only run-now route or CLI (gated like the fault switch: honored only when the E2E run enables it, ignored in
    production) — never by calling the job function from the test;
  - the HIL harness (`tests/hil`);
  - embedded host-side tests in `tests/host`: the whole firmware built for the host and run
    through its own entry point, fed through faked hardware (a sensor reading) or its command
    interface, and observed at faked hardware (a motor output) or the command interface. Calling
    one firmware function from the test is below level.
  - Embedded: a real-thing TOR (capture-requirements Step 1 item 0d), a `# Safety` TOR, and the
    device Tool Hygiene TORs (version, boot banner) are tested in `tests/hil` (a `tests/host` test
    may add cases); every other TOR in `tests/host`, plus `tests/hil` where the epic also wants it
    on the board.
- **No unit tests and no component tests** — nothing that renders a component in isolation
  (`render(`, Testing Library, a DOM shim) or imports the product's own modules (by any path or
  alias, `src/…` or `@core/…`) to call one function. A UI test performs its When through the
  screen: one that does it by calling the app's IPC from the page (`window.api.invoke`) or
  main-process code through `app.evaluate` is below level (setting up a double through
  `app.evaluate` is fine, and so is activating a native surface Playwright cannot reach — the
  application menu, the tray, and a window action through Electron's own window API: closing,
  quitting, resizing, (un)maximizing, focusing or blurring a window). The directory name is only a hint; what the test drives decides its level.
- **Requirements about a boundary.** When a TOR's subject is the boundary itself — the app
  refuses IPC from a window it did not open, an API refuses a caller without a token — the
  caller it guards against *is* the interface: a test that opens that foreign window (however it
  opens it, `app.evaluate` included) or makes that call against the running app, and checks the
  refusal, is system level. When the TOR's Then is the refusal, that test is its cover; the
  actions the boundary lets through belong to other TORs, tested through the screen as usual.
- **Requirements with no system level.** A TOR whose subject is the project's own tooling — how
  the test suite runs, test doubles and fixtures, lint or build output, repository layout, a
  release workflow that only static files describe — drives no running product, so no test of it
  is system level and none can be converted to one. It is not a requirement of the product
  (capture-requirements 3A.2): route it to `/peak-workflow:capture-requirements <TOR>` to retire
  it (the rule moves to `CLAUDE.md`) or to restate it as something the product does.
- **Doubles** are allowed only at boundaries the product does not own: the identity provider,
  payment, email, third-party APIs, OS-native dialogs, and — on host-side runs — hardware. Never
  the product's own code, its API, or its database. **Each faked boundary gets a TOR verified
  against the real thing** (operator-observed, a real tenant, or HIL), so the double is never the
  only evidence (capture-requirements Step 1 item 0d) — one per doubled OS dialog. Emulating a
  media query (`page.emulateMedia` for reduced motion) is not a double. A seam that draws
  another platform's chrome (Windows menus on a Mac run) still runs on the host's framework, which
  keeps the host's defaults (a role's accelerator, a menu bar that is always visible): a test
  that reads such a default excludes it explicitly, with a comment saying it is the host's.
- **Several tests per TOR are allowed** — a normal case plus robustness cases (DO-178C §6.4.2,
  §6.4.4.1). Each extra test must check a distinct case. There is no case-label convention: the
  test's name mirrors its Given/When/Then, and doctor and wrapup judge by reading the tests
  whether an extra test checks a distinct case. A level tag in a name, such as `(component)`,
  means nothing.
- **Citing.** The TOR ID appears literally in the test, as above, on its enclosing `describe`,
  or in a `${tor}` template the test's name is built from. A test that cites no live TOR (none,
  or only retired or superseded ones) is an orphan.
  To cite an existing test, write a comment on the line directly above it that says so
  (`// Cites TOR-…`):
  renaming it breaks anything that finds it by its full name. For a parametrised test
  (`test.each`, `it.each`, a loop) the comment goes above the call that defines it, and cites
  for every case it generates. A TOR named anywhere else in a test file — in a test's body, or in
  a comment that does not say `Cites` (a file header, a note about context, even one that sits
  just above a test) — is a **mention**, not a cite: it makes the test
  neither cover for that TOR nor part of that TOR's coverage guard.
- **Over-testing kinds** (used by `doctor`, `wrapup-epic` Step 1.4c and `quick-fix` test batches):
  - `orphan` — cites no live TOR. A below-level orphan is deleted. A system-level orphan is read
    first: if it checks a live TOR's promise (a `# UX Baseline` TOR applied to one screen, or a
    behavior a TOR states), the fix is to **cite** that TOR in the test (name, docstring or
    comment) and keep it — a distinct case of that TOR. It cites every live TOR it checks; one
    that checks a TOR's promise only in part cites that TOR too, marked `<TOR> (in part)`; whatever it checks beyond every
    TOR it cites gets a `/peak-workflow:capture-requirements <behavior>` suggestion (none when that
    rest is a detail 3A.2a keeps out of requirements). A cite-able orphan that checks the same case
    as a test already citing that TOR, or as another orphan cited for it, is a `duplicate-case`
    instead — unless it checks a distinct case of another TOR, which it then cites. Only a
    system-level orphan that matches no live TOR is deleted; if it checks behavior the product
    should keep, suggest `/peak-workflow:capture-requirements <behavior>`. One that checks a
    detail capture-requirements 3A.2a keeps out of requirements (layout polish, copy) is deleted
    with no suggestion — the `# UX Baseline` TOR's own tests still guard that screen. An orphan
    that a `CLAUDE.md` line names, or that enforces what a `CLAUDE.md` line or section requires
    (changelog style, a release workflow, a test seam, a quality gate), is a **convention check**:
    never deleted silently, it is listed for the owner — even when it also checks a TOR: the
    convention-check rule wins over citing it. Once the owner keeps it, a `// Convention check:
    <CLAUDE.md section>` comment on the line above it records that decision, and audits stop
    listing it.
  - `below-level` — a unit or component test, or a **static-file test** (one that reads files —
    workflow YAML, a changelog, CSS — and drives no running product).
  - `duplicate-case` — the same TOR, the same case, as another test.
  - `same-level` — the same TOR at two system levels checking the same thing. A `tests/host` test
    and a `tests/hil` test of one TOR are never same-level: faked and real hardware are distinct cases.
  - `overlap` — TOR A's test fully exercises TOR B, so B's own test adds nothing; cite B in A's
    test before B's own test is deleted.
- **Convert, then delete.** When a TOR's only tests are below level, write the system-level test
  first, run it, and delete the old tests only once it passes. When an epic changes an anchor
  whose existing test is below level, it replaces that test with a system-level one.
- **Coverage guard.** No deletion may leave a live TOR without at least one of: a system-level
  test citing it that checks its Then, a `tests/manual/<TOR-ID>.md` checklist, a `tests/hil` test, or a
  `Deferred:` test (a system-level test marked skipped with `Deferred: <TOR-ID> — <why>`, the
  Deferral gate's form). A checklist counts only for a TOR tagged `# Verification: operator-observed`.
  A test citing the TOR `(in part)` is not cover — except for a **cross-cutting** TOR, a `# UX
  Baseline` or Tool Hygiene TOR whose Then holds on every screen or command (every control
  reachable by keyboard, no console error): each test checks it on one screen — any view a person
  sees, dialogs and multi-step flows included — and checks its whole Then there; those tests
  together are its cover. A deletion fails the guard for it only when it removes the last test
  checking it on some screen, or its last test of all. Likewise a TOR whose Then **branches**
  (per platform, per window, per table): one test per branch, each checking its branch's whole
  Then, together are its cover — not `(in part)`; a deletion fails the guard when it leaves a
  branch with no test. A `# Safety` TOR must also
  keep an automated `tests/hil` test citing it — a deletion that would remove its last one is
  never made, whatever other cover remains.
  Helpers (setup, support, fixtures, doubles) are not tests: they cite no TOR and are never
  orphans. A helper is a file with no test functions (`conftest.py`, an `__init__.py`,
  `helpers.py`, `tests/setup/…`).
- **Helper checks.** A test whose only subject is a test helper — it plants a fault and proves a
  checker (a layout check, a contrast check, a log scanner) catches it, often named `control:` —
  is a **helper check**: part of its helper, not a test of the product. It is not an orphan,
  cites no TOR, and never counts as cover. It is kept while its helper is used by a kept test and
  deleted with the helper; without it every test using the checker could pass when it cannot fail.

If Step 1 item 13 (E2E audit) surfaced regression specs likely to break, include an explicit
"update regression specs: …" item here, committed alongside the implementation.

For a UI epic (Step 1 item 11a), each middle step that adds or changes a screen must name the
screen, state that it composes from the skeleton's app shell and design system, and list the
loading / empty / error / populated states it renders — the wrapup UX Baseline gate checks
every one of them. When the spec has a `## Screens` section (Step 1 item 4c), the step also
cites the screen's `S-NN`, its wireframe path, and the `data-component` primitives it composes
— the wrapup Wireframe fidelity line checks regions, control texts, and states against that file.
Each such step also says which design skill or component lookup it used (from the Design pass).

**Design pass (UI epics only — Step 1 item 11a applies).** Add this as a numbered middle step
immediately before the first middle step that adds or changes a screen, so it survives a cleared
context and runs again when the epic resumes. Substitute the names Step 1 item 11b found:
```
N. Design pass [UI]: invoke Skill("<exact name>") for each design skill from Step 1 item 11b
   (e.g. shadcn, frontend-design:frontend-design); load mcp__shadcn__* via ToolSearch and use
   them to look up each component's docs/examples before composing it. Add components with the
   sheet's `bunx shadcn@latest add <name>` — never `init`.
   Precedence: TOR Given/When/Then > wireframe layout (S-NN) > UX Baseline + design tokens
   > design-skill choices. Theme/preset changes only in the token file; the Contrast TOR must still pass.
   If the context was cleared after this step ran, re-run it before the next screen step.
```
Drop the clauses for tools 11b did not find. If it found nothing, the step reads
`N. Design pass [UI]: none installed — UX Baseline and tokens only` plus 11b's install hint; if
11b reported shadcn tooling missing, add its restart or install line to the step.

**Bench only (products that drive anything that moves or heats — mains power, a heater, a motor, a valve, an actuator).** Before any command that flashes the
board, runs it, or runs anything under `tests/hil/` — in a middle step, the self-assessment, or a
quality gate — ask the user in one plain question to confirm the bench setup: the equipment
unplugged from mains and any motor or actuator uncoupled from its mechanism, the output wired to an indicator lamp or dummy load instead of the real load; end stops and limit switches are
triggered by hand or a bench fixture, never by driving into the real ones. If they do not
confirm, do not run it. `HIL_BENCH=1` goes on that one command line only, right after the user
confirms for this run (e.g. `HIL_BENCH=1 <harness command>`) — never exported, never written into
`CLAUDE.md`, a script, or a config file, and never set without the confirmation. For a product that
drives anything that moves or heats, copy this paragraph verbatim into the plan as a standing rule ahead
of the first middle step, next to the Deferral gate; omit it for every other product.

**Removal (removal epics only).** Add this as the first middle step of a removal epic:
```
N. <record title> [<CR-ID>; retires <retired-IDs>]
   - Delete the code the Removal section's **Code to remove** names (the symbols in parentheses;
     a whole file only when it names the file with no symbol), and each test that
     `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep <retired-IDs>` lists — the whole test
     function containing the hit: <path:line, …> (when it was the last test in its file, delete
     the file)
   - Remove every remaining reference to the deleted symbols (imports, call sites):
     `git grep -n -w <symbol> -- . ':!docs/'` must return nothing
   - A test that only proved the old behavior is deleted, not retargeted; a guard requirement
     gets its own test in a later step
   - Done when `tor-lifecycle sweep <retired-IDs>` exits 0, those symbols are gone, and every
     guard requirement's test passes
```

**Task epic (task epics only).** Copy this paragraph verbatim into the plan as a standing rule
ahead of the first middle step; omit it for every other epic:
> This epic has no requirement of its own: its Done When items are its definition of done, and
> each is a middle step, done when its check gives the stated result. It may not add or change
> anything a user or another system can observe — a screen, a message, an output, an API
> response, a file the product writes — that no live requirement states (a platform check's fix
> that makes a checked requirement hold on <platform> is allowed). If a step would, stop and
> tell the user it needs a requirement first (`/peak-workflow:capture-requirements`, then
> `/peak-workflow:add`). Every live requirement's tests are this epic's regression floor: the
> full test suite passes at the end (in a platform check, with a recorded Platform difference's
> tests skipped on <platform> only, which `/peak-workflow:wrapup-epic` decides). Done When
> items: <done-when-items>

**Platform check (platform checks only).** Add this as the first middle step of a platform check:
```
N. Re-check on <platform>: <checked-list>
   - On this computer, run each checked requirement's tests (`git grep -l <TOR> -- <test-directories>`
     finds them) and the quality gates from CLAUDE.md; for each one tagged
     `# Verification: operator-observed`, confirm its checklist (`tests/manual/<TOR>.md`) exists and
     its automated parts pass here — /peak-workflow:wrapup-epic collects the observation on <platform>
   - For each that fails or behaves differently here: find the cause and fix it so the requirement
     holds here and still holds where it was verified. A test whose outcome must differ per system
     follows the coverage guard's branch rule
   - These requirements belong to their owning epics: never edit their feature files, tests'
     citations or those epics' files here. A fix that would change what a requirement says stops
     this step: route it to /peak-workflow:capture-requirements <TOR> (the Amendment gate does
     not apply here)
   - A difference this epic cannot fix: skip its failing tests on <platform> only, with the reason
     `Deferred: <TOR> on <platform> — <what differs>` (the framework's skip-on-platform form, so they
     still run everywhere else), and list it in the handoff's Platform differences section;
     /peak-workflow:wrapup-epic decides it (fix now, leave for later, or stop). No other skip.
     The Deferral gate and the Amendment gate do not apply to a checked requirement: a difference
     this epic cannot fix is a Platform differences row, never a deferral question
   - Done when every checked requirement's tests pass here, or are skipped here as a recorded
     Platform difference
```

**Deferral gate.** Copy this paragraph verbatim into the plan as a standing rule ahead of the
first middle step; it applies to every middle step and to the self-assessment. If at any point
a TOR's (not a platform check's checked requirements — its Platform check step handles them) Given/When/Then cannot be fully met as written in this session (technical constraint,
missing dependency, scope larger than estimated, a Then clause that would need adjusting, or
anything else), stop implementation and use `AskUserQuestion` — unless the cause is that the
requirement itself is wrong, which is the Amendment gate below:
- Question: `"TOR-<NN-XXXXXXX> cannot be fully met: <reason>. Recommendation: <Fix now | Defer | Stop> — <one clause why>. How to proceed?"`
- Options: `["Fix now", "Defer — depends on a later epic", "Stop — I'll take it from here"]`

The recommendation is mandatory — never ask without one. Recommend **Defer** only when the
eligibility rule below is met; otherwise recommend Fix now, or Stop if the fix is beyond this
session.

Rules:
- Never continue silently past an unmet TOR, and never narrow the Then clause to make the
  requirement fit what was built. A Then clause that must be adjusted is a gate event too —
  the TOR as written is not met.
- If the constraint is already known when the plan is authored, fire the gate immediately
  after plan approval, before any middle step.
- **Only an option the user selects counts.** A free-text reply that does not name one of the
  three options ("ok", "proceed", "go ahead") is not consent to defer — re-ask.
- **Safety TORs are never deferrable.** A TOR under the `# Safety` banner offers only Fix now or
  Stop — the epic that drives an output ships its safeguard.
- **Defer eligibility:** Defer is allowed only when the Then clause depends on code a later
  epic creates (a handler, table, screen, or service that does not exist yet and is not this
  epic's to build). When the user picks Defer, ask `"Which later epic creates the code this Then
  clause depends on?"` and judge on that answer. "Larger than estimated", "tricky", "tedious",
  or "out of session scope" name no epic and are not eligible. When not eligible, re-ask:
  `"Defer is not eligible for TOR-<NN-XXXXXXX>: <reason> is not a dependency on a later epic. How to proceed?"`
  with options `["Fix now", "Stop — I'll take it from here"]`.
- **Defer — successor check:** with `<succ>` = the epic ID the user named, run
  `ls docs/implementation-plan/phase-*/epic-<succ>-*.md`. If no spec exists, Defer is not
  available — re-ask as above. If the spec exists but its Requirements Anchors
  table does not list this TOR, append the row (TOR ID, feature file)
  and add the TOR ID to `docs/implementation-plan/status/epic-<succ>.md`'s `requirements:`
  field before continuing. Record `<succ>` in the Deferrals row's `Successor epic` column.
- **Defer — record:** write the Deferrals row immediately to
  `docs/implementation-plan/session-handoffs/epic-<id>-implemented.md` (if the file does not
  exist yet, create it with a `## Deferrals` section, `Count: 1`, and the table header;
  "Reconcile spec" fills in the rest later) so the decision survives a context clear. Columns:
  `Unmet` = the Then clause(s) not realized, `Why` = the reason given at the gate, `Decision` =
  the option chosen, `Date` = today. `By` is `git config user.name`. Keep the
  TOR's test but mark it skip/xfail with reason
  `Deferred: <TOR-ID> — <why>` so the suite stays green and the ID stays greppable. Report the
  TOR as FAIL in the self-assessment.
- **Fix now:** implement the fix, then re-run that TOR's test and the two mechanical checks
  from the self-assessment before continuing. If a Deferrals row was already written for this
  TOR (the gate fired during self-assessment), delete the row, decrement `Count:`, and remove
  the skip/xfail marking.
- **Stop:** run `/peak-workflow:pause` so the sidecar and handoff reflect the stopping point.
- Plan approval does not pre-authorize any deferral.

**Amendment gate.** Copy this paragraph verbatim into the plan as a standing rule, next to the
Deferral gate. It applies when implementation shows that one of this epic's anchor requirements is
itself wrong — building it as written would ship the wrong behavior — not merely hard or slow to
build. When the requirement is already known to be wrong as the plan is written, the gate fires
right after plan approval, before any middle step. The helper is `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle"` (written `tor-lifecycle`).
Stop implementation and use `AskUserQuestion`:
- Question: `"TOR-<NN-XXXXXXX> — <title> looks wrong: <what implementation showed, one line>. Proposed: <new title> / <changed step(s)>. How to proceed?"`
  The proposed block states the outcome, not the wording or the procedure (capture-requirements
  3A.2a): a state plus one domain action, a Then that asserts only what the title promises, no
  click-path, no incidental count, order, timing or internal detail, and one When/Then.
  — before asking, check the proposed literals against the Given (dates, totals, counts) so the
  owner approves text an implementation can meet.
- Options: `["Amend TOR-<NN-XXXXXXX> (owner approval)", "Implement as written", "Stop — I'll take it from here"]`

Rules:
- **Never for Safety.** For a requirement under the `# Safety` banner (its `tor-lifecycle states
  --json` row has `safety: true`) offer only `Implement as written` and `Stop`; a Safety
  requirement changes only on a `docs/` branch (`/peak-workflow:capture-requirements <TOR>`).
- **Only an option the user selects counts**, as for the Deferral gate. Plan approval does not
  pre-authorize an amendment.
- **Amend** is a supersede, decided and written as `capture-requirements` states it once
  (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md`, "Lifecycle Rules": L3 decision test, L4 re-litigation check, L5 choice 3; and
  `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`), with these
  differences:
  1. Run L3 on the current block vs the proposed one. **Reword-eligible** (same meaning) → this is
     not an amendment the code needs: say so, implement as written, and suggest
     `/peak-workflow:capture-requirements <TOR> <wording>` after the epic. **Meaning change** →
     continue.
  2. Run L4 (`tor-lifecycle search -- <key nouns>`) for the successor. Generate its ID in the same
     feature number — generate the 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — and write its block in place of the old one, in the outcome form (capture-requirements 3A.2a: no quoted copy or labels, no procedure, no unpromised assertion, no bundled second When/Then). Generate the record's
     `CR-` suffix the same way. Read the old tracing entry's sources first (they become the
     record's `traced_to`). Write the `supersede` record with `approved_via = "epic-branch"`, `approved_by` =
     `git config user.name` — except when no person chose "Amend": the answer came from an
     autopilot provisional run (the answer says so: "No person picked this just now"). Then the
     record says so too, with `approved_by = "autopilot (provisional run)"` (exactly that text;
     `approved_via` stays `"epic-branch"`), never a person's name; `/peak-workflow:status` lists the requirement as
     not approved until the owner keeps or changes it. Either way, `refs` = `["epic <id>"]` plus the open `pending` record's ID when
     the requirement was Disputed (that resolves it), and the old `text` and `fingerprint` from
     `tor-lifecycle text <TOR> --rev <base-branch> --json`. Run `tor-lifecycle validate <record>`
     until it prints `ok`.
  3. In the tracing sidecar, delete the old entry (its sources go into the record's
     `traced_to`) and add one for the successor with the same `traces_to` and
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`.
  4. Swap the old ID for the successor in this epic's Requirements Anchors row and sidecar
     `requirements:` line — no other epic's files (another open epic still listing the old ID
     shows as `check` F `open-epic-retired`; its own start-epic settles it). Update the task's
     subject and description.
  5. Retarget this epic's tests from the old ID to the successor, then run
     `tor-lifecycle check --base <base-branch>`: no finding may be marked `[this branch, blocking]`.
  6. Continue the middle steps against the successor's Given/When/Then; the self-assessment checks
     the successor. Reconcile spec records a Spec Deviations row citing the record.
  7. Rewrite each vision or ConOps line that states the replaced detail, and each copied tracing
     `paraphrase`, to the successor's meaning — no record (as capture-requirements 3C step 5).
  A split (several successors) applies items 3–5 to each successor.
- **Implement as written** — continue; never narrow the Then clause to fit what was built (that
  is a Deferral gate event).
- **Stop** — run `/peak-workflow:pause`.

Middle step example:
```
5. Implement version-flag handler [TOR-01-Afs657G, TOR-01-Bcd2345]
   - Modify `src/myapp/cli.py`: add `-v` / `--version` flag that writes "{name} v{version}" to stdout
   - Modify `src/myapp/cli.py`: add `--help` flag that writes the full usage message
   - Create `src/myapp/__main__.py` calling `sys.exit(cli.main())`, so `python -m myapp` runs the installed tool
   - Write `tests/test_cli.py::test_version_flag` (cites TOR-01-Afs657G; runs the installed CLI
     as a subprocess, `subprocess.run([sys.executable, "-m", "myapp", "-v"])`): Given tool is installed, When `-v` is passed,
     Then stdout matches /^myapp v\d+\.\d+\.\d+$/
   - Write `tests/test_cli.py::test_help_flag` (cites TOR-01-Bcd2345; subprocess): Given tool is installed, When `--help` is passed,
     Then stdout contains the usage synopsis
```

---

## Closing steps (always the last five plan items, in this order)

- **Implementer self-assessment** — each TOR Given/When/Then. For every TOR ID in the
  Requirements Anchors table:
  1. Confirm that the implementation code has been written (see Middle steps above).
  2. Run the test(s) written for this TOR ID. Every test must pass.
  3. Inspect source to confirm the implementation realizes the Given/When/Then (a passing test
     that doesn't exercise the requirement is a FAIL).
  4. Also run the project's Verification & Quality Gates from `CLAUDE.md` (build, lint, console
     errors, brand audit if UI, and for a UI epic the UX Baseline check — every active line of
     the UX Baseline section, exactly as `/peak-workflow:wrapup-epic` Step 1.3 lists them).
     Report each gate as PASS / FAIL / CANNOT VERIFY. On a web or static-SPA project, before
     `bun run test:e2e`, run `bunx playwright install chromium` (it does nothing when the browser
     is already present); a run failing with *Executable doesn't exist* means run it again and
     continue — a missing browser is not CANNOT VERIFY.

  Before reporting, run these mechanical checks against the working tree (nothing is committed
  yet, so `git diff <base-branch>` alone would miss new files):
  - `for d in <test-directories>; do grep -rl --exclude-dir=bin --exclude-dir=obj --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=out --exclude-dir=build --exclude-dir=__pycache__ --exclude-dir=.pytest_cache --exclude-dir=.venv "<TOR-ID>" "$d"; done` must hit in at least one
     directory for every TOR ID. A miss means the test is not traceable — fix the test before
     continuing. A TOR whose scenario carries `# Verification: operator-observed` is traced by a
     checklist `tests/manual/<TOR-ID>.md` (or under `tests/hil/`) that restates its Given / When /
     Then as steps a person performs and what they should see; write it, and report the TOR as
     `PASS (operator-observed pending)` — `/peak-workflow:wrapup-epic` collects the observation.
     A checklist for anything that moves or heats names a bench setup — the equipment
     unplugged, motors uncoupled, the output driving an indicator lamp or dummy load — never the live equipment.
  - ```bash
    files=$(git diff --name-only --diff-filter=A <base-branch> -- <test-directories>; git ls-files --others --exclude-standard -- <test-directories>)
    # no Test directories line: drop `-- <test-directories>` from both commands and keep only test files
    [ -n "$files" ] && printf '%s\n' "$files" | tr '\n' '\0' | xargs -0 grep -L "TOR-"
    ```
     Every file this lists must be a helper (a file with no test functions: setup, support, fixture, double, `conftest.py`, `__init__.py`) or a helper check (**Helper checks** above), kept with its helper. A convention check goes to the owner. (This check is per file; wrapup Step 1.4c judges each test.) Any other test file citing
     no TOR is an orphan: apply the `orphan` kind (Requirements-based tests above). A file whose
     tests cite through a `${tor}` template built from an imported constant is listed too — read it
     before acting.
  - ```bash
    files=$(git diff --name-only --diff-filter=d <base-branch>; git ls-files --others --exclude-standard)
    [ -n "$files" ] && printf '%s\n' "$files" | tr '\n' '\0' | xargs -0 grep -inHE \
      'todo|stub|placeholder|for now|not implemented|NotImplementedError'
    ```
     Judge each hit: a marker describing incomplete TOR behavior is a deferral-gate trigger for
     that TOR, unless the TOR already has a Deferrals row (a hit inside a `Deferred:` xfail
     reason is expected and not a trigger).
     Legitimate uses (e.g., argparse `placeholder`/`metavar`, test doubles for hardware or a
     native dialog under the test directories) are not triggers.
  - `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" sweep <IDs>` must exit 0, where `<IDs>` are
     the retarget steps' old IDs, an Amendment gate's superseded IDs, and — removal epics — the
     `<retired-IDs>`. A hit is a test or source line still citing them: retarget or delete it. A
     removal epic also confirms each symbol named under **Code to remove** is gone
     (`git grep -n -w <symbol> -- . ':!docs/'` returns nothing). Always copy this bullet; at
     self-assessment time skip it only when `<IDs>` is still empty — a bare `sweep` reports every
     citation in the project, not this epic's.
  - Walking-skeleton epic only: `grep -nE 'TBD — set by the walking-skeleton epic|— unconfirmed|Board: not chosen|\*\*Not decided yet:\*\*' CLAUDE.md`
     must return nothing. Each hit is a value this epic owns resolving — resolve it before reporting.

  **Task epic:** also report each Done When item as PASS (the check gave the stated result —
  cite the command and its output, or the file), FAIL (say what was seen), or PASS (look
  pending) for a `(look)` item — wrapup collects the look. **Platform check:** also report each
  of `<checked-list>` as PASS, PASS (operator-observed pending), or FAIL on `<platform>` with its
  test files and run output; a FAIL is a Platform differences row (its tests skipped here as the
  Platform check step says), not a deferral. Neither fires the deferral gate.

  **Any TOR reported FAIL or CANNOT VERIFY here that has no Deferrals row fires the deferral
  gate** before the handoff is written — the self-assessment and the Deferrals section must
  agree. Any mention of "stub", "partial", "follow-up", or similar anywhere in the handoff
  must correspond to a Deferrals row.

  This is the implementer's own assessment of its own work. It is labeled as such in the
  handoff and is not trusted by `/peak-workflow:wrapup-epic`, which re-verifies every TOR
  independently in a fresh session.

  Report each TOR ID as:
  - **PASS** — test passes AND implementation inspection confirms the Given/When/Then is
    realized. Cite test file:line and impl file:line.
  - **FAIL** — test fails, or test passes but implementation does not realize the requirement.
    Describe the gap.
  - **PASS (operator-observed pending)** — only for a TOR tagged `# Verification: operator-observed`:
    its checklist exists and every automated part it has passes. A `# Safety` TOR with no automated
    `tests/hil/` test naming it is **FAIL**, whatever its tag.
  - **CANNOT VERIFY** — only if the test environment cannot start after a genuine attempt.

  **IPC / dev-server caveat:** if the project uses a dev-server-only render harness (e.g., Vite
  for an Electron app) and TOR IDs touch surfaces that depend on IPC, the database, or backend
  wiring, do **not** rely on `playwright-cli` against the dev server alone — that environment
  cannot exercise the data path. Use the project's E2E suite for those surfaces.

- **Reconcile spec** — re-read the epic spec's Requirements Anchors table (a task epic: its Done
  When items — each must be PASS, PASS (look pending), or fixed before going on). For each TOR ID:
  - If the TOR was implemented exactly as its Given/When/Then specifies: note "no deviation".
  - If the implementation deviated (e.g., the Then clause needed adjustment for a technical
    constraint): the deferral gate must already have fired for this TOR. Record the deviation
    in the handoff file as a "Spec Deviation" row **and** a Deferrals row (the TOR as written
    is not met). Never edit the feature file outside the Amendment gate — any other requirement
    change goes through `/peak-workflow:capture-requirements` on a `docs/` branch.
  - If the Amendment gate superseded it: a Spec Deviations row `<old TOR> → <successor> |
    <old Then> | <new Then> | Amended in <CR-ID> (owner-approved)` — not a Deferrals row, since
    the successor is met.

  Write (or update) `docs/implementation-plan/session-handoffs/epic-<id>-implemented.md` with
  these sections in this order:
  - **What Was Built** — 2–3 sentence summary
  - **Deferrals** — **mandatory, always present, placed immediately after What Was Built.**
    First line `Count: N`. Then a table
    `TOR ID | Unmet | Why | Decision | Successor epic | By | Date` with one row per TOR whose
    Given/When/Then is not fully met, where `Decision` is the option chosen at the deferral
    gate, `Successor epic` is the epic ID confirmed by the successor check, and `By` is the
    user who chose it. Every "Defer" answer from the deferral gate must appear here. If
    nothing was deferred, write `Count: 0` followed by the literal line `None` — do not omit
    the section.
  - **Key Files** table — files created or modified
  - **Spec Deviations** table — `TOR ID | As-Written | As-Implemented | Reason`
    (empty if no deviations). A deviation is a Then clause that was *adjusted*; it is also a
    deferral of the TOR as written, so every deviated TOR appears in both tables — except an
    Amendment gate row, which cites its Change Record and needs no Deferrals row.
  - **Key Decisions** — design choices future epics should know about. Anything here that
    describes partial or stubbed behavior must have a matching Deferrals row. For a UI epic,
    include the line `Design skills used: <names, plus mcp__shadcn__* if used> / none installed`.
  - **TOR Coverage (self-assessment)** — list each TOR ID with its PASS / PASS (operator-observed pending) / FAIL / CANNOT VERIFY
    verdict from the self-assessment step. A removal epic lists its guard requirements (or
    `None — removal epic`), then `Removal (<CR-ID>): PASS/FAIL — sweep <retired-IDs> exit <n>;
    symbols gone: yes/no`. A task epic writes `None — task epic`, then `Done When:` with one line
    per item, `<item>: PASS / FAIL / PASS (look pending) — <evidence>`; a platform check adds
    `Platform check (<platform>):` with one line per checked requirement, `<TOR>: PASS / FAIL — <evidence>`
  - **Platform differences** — platform checks only: one row per checked requirement still
    failing on `<platform>`, `TOR ID | What differs on <platform> | Why it was not fixed here`,
    or the line `None`
  - **Verification Results (self-assessment)** — quality gate results

  After writing the handoff, run
  `grep -inE 'stub|partial|for now|follow-up|placeholder|not implemented' <handoff-path>` plus the case-sensitive `grep -nE '\bTODO\b|\bFIXME\b' <handoff-path>` (a product named "todo" is not a hit).
  Any hit outside the Deferrals table and a platform check's Platform differences section that
  has no matching Deferrals row fires the deferral gate for that TOR before continuing. If Defer is chosen here, update that TOR's TOR Coverage
  verdict to FAIL, apply the xfail marking, and re-run this grep.

  Plan approval already authorizes both the handoff write and any spec-level notation —
  do not re-prompt.

- **Mark as Implemented** — edit `docs/implementation-plan/status/epic-<id>.md`:
  change `status: In Progress` to `status: Implemented`. Set `implemented: <today>` (YYYY-MM-DD) and
  `handoff: session-handoffs/epic-<id>-implemented.md`.
  Leave `completed:` as `—`. The `requirements:` field is NOT changed here — it stays as set by
  `plan-project` or `add`, plus opening step 2's anchor decisions and any Amendment gate swap.

  Also rewrite the epic spec file's `**Status:**` header line to
  `**Status:** Implemented — <today>` (same date just written to the sidecar's `implemented:`
  field), so the spec stays in sync with the sidecar.

- **Commit** — run `git branch --show-current` and confirm you are on
  `feature/epic-<id>-<short-name>`; if not, switch before staging anything. Stage all files
  created or modified during this epic by specific path (not `git add -A`), including the
  handoff file, updated status sidecar, updated spec file, — if a Defer edited them — the
  successor epic's spec and sidecar, and — if the Amendment gate fired — the Change Record, the
  feature file, and its tracing sidecar. A paused handoff removed with `git rm` is already staged —
  do not pass it to `git add`. Commit without asking for permission.
  Message format:
  ```
  feat(epic-<id>): <short summary>

  Implements <TOR-list of TORs self-assessed PASS, or "none (removal epic)" / "none (task epic)"> — <1 sentence describing what the user can now do, or what the task changed>.
  Deferred: <TOR-list of deferred TORs, or "none">
  Deferrals: <deferral-count>
  Amends: <old TOR → successor (CR-…), one per amendment — omit the line when none>
  Anchors: <Replace TOR-old → TOR-new (CR-…) / Drop TOR-old (CR-…), one per anchor decision — omit when none>
  Removes: <retired-IDs> (<CR-ID>) — removal epics only
  Checks: <checked-list> on <platform> (<k> differ) — platform checks only

  Refs #<N>
  ```
  `<deferral-count>` is the `Count:` value from the handoff's Deferrals section (`0` if none).
  Always `Refs`, never `Closes` — the implementer cannot know whether the epic will pass
  verification; only the wrapup PR body may close the source issue. Omit the `Refs #<N>`
  trailer if no source issue was captured. Do not push.

- **Present next steps** — output this block exactly:
  > ---
  > **Next steps**
  > - Open a **new** session (wrapup refuses to run in this one) and run
  >   `/peak-workflow:wrapup-epic <id>` to independently verify each TOR requirement's
  >   Given/When/Then and close out this epic
  > - Or run `/peak-workflow:status` to review overall project progress and requirements coverage
  > - If something needs fixing before wrapup, make the changes and re-run
  >   `/peak-workflow:start-epic <id>` to continue on the same branch
  > ---
