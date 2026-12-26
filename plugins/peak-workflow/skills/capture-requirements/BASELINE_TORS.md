# capture-requirements — Steps 3A.2.1 and 3A.2.2: baseline TORs

Greenfield reads this before 3A.1 (each part skipped when Step 1 found its `CLAUDE.md` section
missing); Brownfield reads it when the UX Baseline section was added after the first capture (3B.2).

Contents: 3A.2.1: Baseline Tool Hygiene TORs · 3A.2.2: Baseline UX TORs

---

### 3A.2.1: Baseline Tool Hygiene TORs

If `tool_hygiene_section_present = false` (Step 1), skip this sub-step entirely.

Otherwise, after deriving requirements from the vision and ConOps, ensure the
`Tool Hygiene & Operability` section of `CLAUDE.md` is fully covered by TOR requirements.
For each active line in that section (non-`N/A`), derive at least one TOR — written in
normal Scenario form, with the Scenario title as a complete `shall` statement matching the
mechanism declared in `CLAUDE.md`.

Place baseline TORs in the **most appropriate functional-area feature file** (typically
the first feature file — `01-cli.feature.md` for CLI tools, `01-app.feature.md` for web
apps, `01-service.feature.md` for services, `01-api.feature.md` for libraries / SDKs,
`01-device.feature.md` for embedded).
If the natural functional area is not the first file (e.g., logging baseline belongs in a
dedicated `NN-logging.feature.md`), use that file instead. Write them under a literal
`# Tool Hygiene & Operability` section banner (`# ---` comment block per
`FEATURE_TEMPLATE.md`) — the Haiku sub-agent in 3A.5 keys on that exact heading, as it does
on `# UX Baseline` in 3A.2.2.

**Project type** and **Version single source of truth** are declarations, not TOR sources —
neither has a black-box observable, so neither yields a TOR (the same carve-out as **Design
system** in 3A.2.2). Exclude both from the Step 4 trace table and from the Step 7 "Tool
Hygiene lines covered" count.

The mappings below are the **default**; project-specific declarations in `CLAUDE.md`
override them. Project types without a column (Service or API, Library, Embedded) write each
shall-statement in the mechanism `CLAUDE.md` declares — e.g. Service or API: *"The service shall
expose its name and semantic version at GET `/version` as JSON `{"name", "version"}` without requiring sign-in"* and
*"The service shall return error responses as RFC 9457 problem details whose `detail` names the
problem and the next action"*; the startup log line is asserted in the format the Logging line
declares (a JSON record, not a `[INFO]` text line, when the logger writes JSON); Embedded: *"The device shall print its
name and semantic version on the debug console in response to the `version` command"*. A line
still reading `TBD — set by the walking-skeleton epic` yields a TOR whose title, Given, When, and
Then all stay at the observable level — *"The device shall report its name and semantic version
on its reporting channel"*, `When the device is asked for its version over its reporting
channel` — so the TOR stays true whichever mechanism the skeleton picks and never needs a
Change Record once it is merged. The skeleton's tests name the concrete channel.

| Tool Hygiene line | Default TOR shall-statement form (CLI example) | Default TOR shall-statement form (Web app example) | Default TOR shall-statement form (Desktop app example) |
|---|---|---|---|
| **Version exposure** | The tool shall report its name and semantic version to standard output when invoked with `--version`, exiting with code 0 | The web application shall expose its name and semantic version at GET `/version` as JSON `{"name", "version"}`, AND shall display the version in the application footer or About page | The application shall display its name and semantic version in an About dialog opened from Help > About |
| **Version stamped at log startup** | The tool shall emit a log line at startup containing its name and semantic version at the logger's info level | The web application shall emit a log line on application startup containing its name and semantic version at the logger's info level | The application shall write a first log line containing its name and semantic version to the electron-log file on startup |
| **Logging convention** | The tool shall emit log records at the levels declared in CLAUDE.md (default DEBUG, INFO, WARN, and ERROR — use the logger's own level names, e.g. `Information` / `Warning` for .NET, `info` / `warn` for Pino and electron-log), in the format declared there (structured JSON / key=value / human-readable) | (same — substitute "web application") | (same — substitute "application") |
| **Exit code convention** (CLI / Hybrid only) | The tool shall exit with code 0 on success, code 1 on operational failure, and code 2 on invalid invocation | N/A | N/A |
| **stdout / stderr discipline** (CLI / Hybrid only) | The tool shall write primary data and parseable output to standard output and shall write diagnostics, progress, and log output to standard error | N/A | N/A |
| **Error message standard** | The tool shall emit user-facing error messages to standard error that name the problem AND name the next user action | The web application shall display user-facing error messages that name the problem AND name the next user action | The application shall display user-facing error messages on screen that name the problem AND name the next user action |

For each baseline TOR, write a concrete, observable Given/When/Then. Baseline TORs belong to the
walking-skeleton epic (plan-project 3A.1), which has no domain logic, so their Givens and Whens use
only `--version`, `--help`, the declared log-level switch, an invalid flag, or the equivalent endpoint or console
command — never a domain subcommand or domain data. Examples:

```gherkin
Scenario: [TOR-01-{XXXXXXX}] The tool shall report its name and semantic version to standard output when invoked with --version, exiting with code 0
    Given the user passes the commandline args '--version'
    When the Tool is Run
    Then the standard output should contain a line matching /^myapp v\d+\.\d+\.\d+$/
    And the exit code should be 0

Scenario: [TOR-NN-{XXXXXXX}] The tool shall emit a log line at startup containing its name and semantic version at INFO level
    Given the log-level switch `CLAUDE.md` declares is set to info and the user passes '--version'
    When the Tool is Run
    Then the standard error log should contain an INFO record matching /^\[INFO\] myapp v\d+\.\d+\.\d+ /

Scenario: [TOR-NN-{XXXXXXX}] The tool shall exit with code 2 on invalid invocation
    Given the user passes the commandline args '--bogus-flag'
    When the Tool is Run
    Then the exit code should be 2
```

The exit-code baseline TOR proves code 2 only; code 0 is proven by the `--version` TOR, and code 1
by the first domain TOR whose Then expects an operational failure.

**Lines marked `N/A` in CLAUDE.md are skipped.** For example, a Web app project's
`CLAUDE.md` will mark `Exit code convention: N/A — not a CLI tool` and
`stdout / stderr discipline: N/A` — those rows produce no baseline TORs.

**Generate baseline TORs BEFORE non-baseline TORs in each affected feature file.** They
should occupy the leading TOR positions in the file. Domain-specific TORs derived from
vision / ConOps follow.

### 3A.2.2: Baseline UX TORs

If `ux_baseline_section_present = false` (Step 1), or the Project type has no user interface
(CLI tool, Service or API, Library, Embedded), skip this sub-step entirely.

Otherwise, ensure every **active TOR line** of the `UX Baseline` section of `CLAUDE.md` is
covered by TOR requirements. Active TOR lines are every bold-labelled line except
**Design system** (a declaration the walking skeleton consumes, not a requirement) and any
line marked `N/A`. For each active line derive at least one TOR — written in normal Scenario
form, with the Scenario title as a complete `shall` statement matching the convention
declared in `CLAUDE.md`. Each **Desktop conventions** bullet is its own line and yields its own
TOR (an `N/A` Desktop conventions bullet yields no TOR).

Place baseline UX TORs in the **first feature file**, immediately after the tool-hygiene
block, under a `# UX Baseline` section banner (`# ---` comment block per
`FEATURE_TEMPLATE.md`) followed by a `# Note: reference screen — <screen>` line naming the
screen every Given below is anchored on (with its `S-NN` when `screens_present = true`:
`# Note: reference screen — Orders List (S-01)`). When the inventory gives that screen's create
form its own `S-NN`, the note cites both — `# Note: reference screens — Orders List (S-01),
Order Form (S-02)` — and every Given names one of them. If the user asked for a dedicated file at
the 3A.1b grouping gate, write them to `docs/requirements/NN-ux-baseline.feature.md` instead.
Baseline UX TORs precede domain TORs, exactly like the tool-hygiene TORs.

Baseline UX TORs are **black-box and Playwright-observable**: assert on roles, what visible text
says (the exact copy is in the tests — 3A.2a), `document.activeElement`, computed styles, viewport size, and document title — never on
component internals. Anchor every baseline UX TOR's Given on **one reference screen**: the
thinnest entity list in ConOps Scenario 1, with its create form and its delete action (the
Application menu / Window stands in for Desktop conventions). When `screens_present = true`,
that is Scenario 1's thinnest list screen in `ux/screens.md` — cite its `S-NN` in the `# Note:`
line. `mockup` 3.1 makes a create form with its own actions a separate screen; when the
inventory did that, the form screen is the second reference screen — cite it in the same note
so the Forms TOR has a home, and name no third screen. If neither reference screen carries an
irreversible action in the inventory, anchor **Destructive actions** on the list screen's
row-level Delete and flag the inventory row at the 3A.1b gate. `/plan-project` reads the IDs to
pick the skeleton's screens. Those are the screens the walking skeleton in `/plan-project`
builds — Givens that name any other screen make it build that one too. Error-state and Progress
feedback Givens cite the skeleton's test-only fault / latency switch rather than a real
failure or slow operation (`Given the test fault switch forces the
data source to fail`; `Given the test latency switch delays the data source by 3 seconds`).
For a desktop app, the same assertions run through the project's Playwright Electron harness
against the production build (`out/`), which `bun run test:e2e` builds first.

The mappings below are the **default**; project-specific declarations in `CLAUDE.md`
override them. Where the Web app and Desktop app forms differ, both are given. Rows with
semicolon-separated clauses yield one TOR per clause.

| UX Baseline line | Default TOR shall-statement form (Web app) | Default TOR shall-statement form (Desktop app) |
|---|---|---|
| **Screen states** | The application shall render an explicit loading, empty, error, and populated state on every data-bearing screen, each distinguishable to the user in text | (same) |
| **Keyboard & focus** | The application shall allow every interactive control to be reached and operated by keyboard alone with no keyboard trap; shall display a visible focus indicator on the focused control that is not obscured by sticky UI; and shall move focus into a modal dialog on open, keep Tab within it, and return focus to the invoking control on close | (same) |
| **Forms** | The application shall associate a label with every form field, shall identify each invalid field in text next to it naming the problem and the fix, and shall move focus to the first invalid field on a failed submission | (same) |
| **Destructive actions** | The application shall require an explicit confirmation before every irreversible action, with the safe option as the default and Escape cancelling | (same) |
| **Progress feedback** | The application shall show a visible progress indicator within 1 second of starting any operation longer than 1 second, and shall offer a cancel control for any operation longer than 10 seconds | (same) |
| **Layout floor** | The application shall present every screen without horizontal scrolling, overlap, or clipped controls at 320 CSS px viewport width and at 200% zoom | The application shall keep every control visible and usable at the declared minimum window size of {W} x {H}, and shall refuse to resize the window below it |
| **Contrast** | The application shall render body text at a contrast ratio of at least 4.5:1 (3:1 for large text) and control boundaries and focus indicators at least 3:1 against adjacent colors | (same) |
| **Reduced motion** | The application shall disable or replace with an instant transition all non-essential animation when the OS reduce-motion preference is set | (same) |
| **Navigation** | The application shall give every screen a unique document title, exactly one visible H1 matching it, and a primary navigation whose current item is marked with `aria-current` | The application shall give every window a unique title, exactly one visible H1 matching it, and a primary navigation whose current item is marked |
| **Responsiveness budget** (if not `N/A`) | The application shall render the primary screens at the 75th percentile with LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1 | The application shall acknowledge every interaction on screen within {N} ms |
| **Undo** (if not `N/A`) | The application shall offer an Undo action for at least 5 seconds after a reversible action, and shall preserve unsaved form input across a reload of the same screen | (same) |
| **Desktop conventions** — menu | N/A | The application shall provide a menu bar with the platform's standard menus and standard roles for Undo, Redo, Cut, Copy, Paste, Select All, Close, Minimize, and Quit; Help > About is the in-app item declared under Version exposure |
| **Desktop conventions** — accelerators | N/A | The application shall bind each primary command to the platform's standard `CmdOrCtrl` accelerator and display the accelerator on its menu item |
| **Desktop conventions** — window state | N/A | The application shall restore the main window's last size, position, and maximized state on relaunch, clamped to a visible display |
| **Desktop conventions** — single instance | N/A | The application shall focus and restore the running window when launched a second time instead of starting a second instance |
| **Desktop conventions** — file dialogs | N/A | The application shall use the platform's native file dialog for Open, Save, and Export, with file-type filters when a file is picked |

Error-message wording is covered by the Tool Hygiene **Error message standard** TOR in
3A.2.1 — do not derive a second TOR for it here.

For each baseline UX TOR, write a concrete, observable Given/When/Then at the outcome level
(3A.2a) — the reference screens' exact copy lives in `ux/screens.md` and the skeleton's tests.
Examples:

```gherkin
# Note: reference screens — Projects List (S-01), Project Form (S-02)

Scenario: [TOR-01-{XXXXXXX}] The application shall render an explicit empty state when a list screen has no items
    Given the user is authenticated and owns zero projects
    When the user navigates to the Projects List (S-01)
    Then the main content region should show an empty state saying the user has no projects
    And the empty state should offer a control that creates a project
    And no element with role "progressbar" should be visible

Scenario: [TOR-01-{XXXXXXX}] The application shall render an explicit error state when a data-bearing screen fails to load
    Given the test fault switch forces the data source to fail
    When the user navigates to the Projects List (S-01)
    Then the main content region should show an error state saying the projects could not be loaded
    And the error state should offer a control that retries the load

Scenario: [TOR-01-{XXXXXXX}] The application shall identify an invalid form field in text that names the problem and the correction
    Given the Project Form (S-02) is open
    When the user submits the form with the Name field empty
    Then the Name field should have aria-invalid="true"
    And the text referenced by the Name field's aria-describedby should say a name is required
    And focus should be on the Name field

Scenario: [TOR-01-{XXXXXXX}] The application shall require confirmation before deleting a record, with cancel as the safe default
    Given the Projects List (S-01) lists a project named "Q3 Report"
    When the user starts to delete "Q3 Report"
    Then a dialog with role "alertdialog" should be visible asking to confirm deleting "Q3 Report"
    And focus should be on the dialog's cancel control

Scenario: [TOR-01-{XXXXXXX}] The application shall focus the running instance when launched a second time
    Given the application is running with its main window minimized
    When the user launches the application executable again
    Then within 2 seconds the second launch should have exited and exactly one main window should exist
    And the main window should be restored from minimized
```

**Lines marked `N/A` in CLAUDE.md are skipped.** For example, a Web app project's
`CLAUDE.md` will have no **Desktop conventions** line and will typically mark
`Responsiveness budget: N/A` and `Undo: N/A` — those rows produce no baseline TORs.

One exception: setup defaults the Desktop conventions file-dialog bullet to `N/A` before a
ConOps exists. If the ConOps names Open, Save, Import, or Export and that bullet is still
`N/A`, derive the file-dialog TOR anyway and flag the `CLAUDE.md` bullet at the 3A.1b grouping
gate for the user to flip to active.
