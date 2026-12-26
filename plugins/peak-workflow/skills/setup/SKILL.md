---
name: setup
description: |
  Audits CLAUDE.md for required sections and stubs architecture.md and design-notes.md.
  Use for first-time project setup before starting epics.
  Triggers on: "setup project", "audit CLAUDE.md", "project setup",
  "prepare project for epics", "initialize project", "first time setup",
  "configure CLAUDE.md", "get the project ready".
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are auditing the project's `CLAUDE.md` file to ensure it contains the sections that peak-workflow depends on, and ensuring the documentation stubs exist for the architecture and design documents that the workflow reads and maintains.

The user's description of the product (may be empty — `/peak-workflow:new-project` passes it
through): $ARGUMENTS

## Files in this skill

`SKILL.md` holds Steps 1–2, Step 3's questions, the toolchain table and the one confirmation, Steps
4–6, and Step 9's commit, branch and summary. The rest is in files beside it, each read as
`${CLAUDE_PLUGIN_ROOT}/skills/setup/<FILE>`. A section cited by name or number lives in the file this
table names; open it when the step you are on needs the cited text.

| File | Holds | Read by |
|---|---|---|
| `SHAPE_QUESTIONS.md` | Step 3: the shape and sign-in questions, which reference sheet they choose, the `**Product shape:**` block | Step 3, Tech Stack — every type but CLI tool, Library, Embedded, unless `CLAUDE.md` already has the block; discover Step 4.5 |
| `TOOL_HYGIENE.md` | Step 3: Tool Hygiene & Operability — defaults and template | Step 3, when Step 2 reported it `[MISS]` or `[WEAK]`; discover Step 4.5, when the sheet changes |
| `UX_BASELINE.md` | Step 3: UX Baseline — defaults and template | Step 3, when Step 2 reported it `[MISS]` or `[WEAK]` and the project has a user interface; Step 9.0 and `references/walking-skeleton.md`, for the `**shadcn tooling:**` line; discover Step 4.5, when the sheet changes |
| `CLAUDE_SECTIONS.md` | Step 3: Local Environment, Security Baseline, Peak Workflow, Verification & Quality Gates, Important Reminders, Reference Materials, Git Workflow, Verification Before Commit Rule, Release Protocol | Step 3, when Step 2 reported any of them `[MISS]` or `[WEAK]`; the sign-in reminders, when `SHAPE_QUESTIONS.md` says so; Step 9.2, for the protection note, when a branch was protected; discover Step 4.5 |
| `REPO_HYGIENE.md` | Step 7 (7.1–7.7) | Step 3, before the confirmation (7.4, 7.4b); Step 7 |
| `COMPANION_TOOLING.md` | Step 8; Step 9.0's shadcn and Playwright installs | Step 3, before the confirmation (Step 8, 9.0's Detect); Steps 8 and 9.0 — projects with a user interface |
| `DOC_STUBS.md` | Step 6: `docs/requirements/README.md`, `docs/architecture.md` and `docs/design-notes.md` | Step 6, when one is missing or sign-in was deferred; discover Step 4.5, when sign-in is deferred there or the sheet changes |
| `GITHUB_PUBLISH.md` | Step 9.2 | Step 9.2 |

Follow these steps exactly:

## Step 1: Read CLAUDE.md and Detect Existing Code

Read `CLAUDE.md` at the repo root. If it doesn't exist, say so in one line and treat every
section in Step 2 as `[MISS]` — Step 4 creates the file. Do not ask permission to create it;
running this skill is the request.

Then check whether the repository already holds code: a build manifest at the root or one level
down (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `*.csproj`, `*.sln`,
`CMakeLists.txt`, `platformio.ini`, `Makefile`) or a populated `src/`. Record
`code_present = true / false`. Step 3 reads defaults from the code when it is present, and from
a reference sheet or the toolchain table when it is not.

Then probe for Python and read the format stamp (`tor-lifecycle` means
`sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle"`):

1. `tor-lifecycle version`. Exit 0 prints the interpreter it found — record
   `[PASS] Python — <version>`. Exit 3 prints an install hint — record
   `[MISS] Python 3.11+ — <the hint's line for this OS>` and skip item 2 and the Step 6 stamp;
   peak-workflow's requirement checks need it, and running setup again after installing is safe.
2. `tor-lifecycle format`, then act on its `verdict:` line: `ahead` or `not-peak-workflow` —
   print its message and stop; exit 2 (unreadable stamp) — print its output and stop; `behind` —
   record it for Step 6 and continue the audit; `new` or `current` — continue.

## Step 2: Check Required Sections

Check for the presence and completeness of each section below. Report a status for each:

| Section | What to check |
|---------|---------------|
| **Project Overview** | Two to four plain sentences: what the product is, who uses it, and what it replaces or improves. `docs/architecture.md` §1 and the README stub (Step 7.1) are derived from it |
| **Tech Stack** | Lists the languages, frameworks, package manager, and key libraries used |
| **Local Environment** | Documents how to start the project locally (every process it has) and run its tests, and that verification uses the real running project rather than mocked responses |
| **Tool Hygiene & Operability** | Declares project type (CLI / Web app / Desktop app / Service / Library / Embedded / Hybrid) and the project's chosen mechanisms for: version exposure to the user, version stamped at log startup, version single source of truth, logging convention (levels and format), exit code convention, stdout/stderr discipline, and error-message standard. These mechanisms become baseline TOR (Tool Operational Requirement, a term from RTCA DO-330) requirements via `/peak-workflow:capture-requirements`. |
| **UX Baseline** | Project type Web app, Desktop app, or Hybrid with a UI only. Declares the design system (default shadcn/ui on Tailwind, themed only through CSS-variable tokens) and the interaction conventions every screen must meet: screen states, keyboard & focus, forms, destructive actions, progress feedback, layout floor, contrast, reduced motion, navigation, and (desktop) application-menu conventions. Each TOR line becomes a baseline UX TOR via `/peak-workflow:capture-requirements` (Step 3A.2.2); the walking skeleton in `/peak-workflow:plan-project` installs the design system; `/peak-workflow:wrapup-epic` runs the UX Baseline check on every UI epic. For CLI / Service / Library / Embedded projects report `[N/A] UX Baseline — no user interface`. If Tool Hygiene & Operability is also missing, the Project type is not yet known — report `[MISS] UX Baseline — resolved after Project type is captured in Step 3` and let Step 3 turn it into `[N/A]` or a populated section. |
| **Security Baseline** | Lists the load-bearing coding-standard reminders that are NOT testable as positive observable shall-statements: no `shell=True` / `eval` on user input, no logging of secrets or PII, no secrets committed to the repo. Reviewed by `/peak-workflow:wrapup-epic`, not derived as TORs. |
| **Peak Workflow** | References the peak commands (`/peak-workflow:discover`, `/peak-workflow:mockup`, `/peak-workflow:capture-requirements`, `/peak-workflow:plan-project`, `/peak-workflow:add`, `/peak-workflow:triage`, `/peak-workflow:start-epic`, `/peak-workflow:wrapup-epic`, `/peak-workflow:pause`, `/peak-workflow:quick-fix`, `/peak-workflow:refresh-docs`, `/peak-workflow:status`, `/peak-workflow:doctor`, `/peak-workflow:setup`, `/peak-workflow:upgrade`, `/peak-workflow:new-project`) and points to the requirements directory (`docs/requirements/`) and implementation plan |
| **Verification & Quality Gates** | Lists concrete checks to run before marking an epic complete (e.g., build, tests, linting, visual checks, brand audits) |
| **Important Reminders** | Project-specific constraints that prevent common mistakes |
| **Reference Materials** | Pointers to docs, patterns, or external resources that inform implementation |
| **Git Workflow** | Documents branch strategy (including epic branch naming convention `feature/epic-<id>-<short-name>` where `<id>` is the epic's ID, and quick-fix convention `hotfix/issue-<N>-<slug>` or `hotfix/<slug>`), merge preferences (`--no-ff`), push approval rules, and files that must never be committed (e.g., `.env`, credential files, `appsettings.*.local.json` — not a template `appsettings.json` with no secrets, which is normally committed). Names `develop` as the base branch and `main` as the release branch; once published, a `**Remote:**` line records the repository, its default branch, and its branch protection |
| **Verification Before Commit Rule** | Prescribes the implement → lint → build → verify → commit sequence; explains why compiled code ≠ correct behavior |
| **Release Protocol** | Documents the full release flow: changelog finalization, merge to main, tagging convention, post-release version bump, and where the version lives in the codebase |

Report the result as a checklist:
```
[PASS] Tech Stack — found
[PASS] Peak Workflow — found with capture-requirements and TOR references
[MISS] Verification & Quality Gates — section missing
[WEAK] Important Reminders — section exists but has no content
[N/A]  UX Baseline — no user interface
```

## Step 3: Fix Missing/Weak Sections — Ask Little, Default the Rest

Assume the person running this has never built or deployed software. Ask only what they alone
can know. Everything else has a default, and a default is **applied, not asked**.

Every value in every section is one of three kinds:

| Kind | What it is | How to handle it |
|---|---|---|
| **Ask** | Only the user knows it: what the product is, what kind of thing it is, the product-shape answers, how people sign in and who may do what, a language or platform they are required to use, the device it runs on | Ask in plain language, in the order below, one short block at a time |
| **Default** | Something already decides it: the existing code (`code_present`), the chosen reference sheet, the toolchain table below, or a plugin convention (branch names, `--no-ff`, tag `vX.Y.Z`, Keep a Changelog, the Security Baseline) | Fill it in silently. Never turn it into a question |
| **Later** | Nothing decides it yet and the user cannot know — e.g. the build command for firmware whose vendor tools are not chosen | Write `TBD — set by the walking-skeleton epic` and move on. `/peak-workflow:plan-project` makes the skeleton resolve every such line |

**Precedence for defaults:** existing code, then a stack the user named, then the reference
sheet, then the toolchain table, then a plugin convention. When `code_present = true`, read the
values from the repository before anything else — scripts in the manifest, the CI workflow,
test directories that exist, `git tag --list`, an existing `CHANGELOG.md` — and never let a sheet
or table value override what the code already does.

**The only questions, in this order** — skip any already answered by `CLAUDE.md`, by the code,
or *explicitly* by `$ARGUMENTS` (a description that says "firmware" settles the project type; one
that says "I think it's an ESP32 but I'm not sure" does not settle the device — confirm it):

1. *Project Overview* — below.
2. *Project type* — below.
3. *Required language or platform* — under Tech Stack below. For Embedded, also the device; for
   Desktop app, also which computers it runs on and whether they have internet.
4. *Shape questions*, with the sign-in follow-ups — Web app, Hybrid with a web UI, Service or API
   (questions 2–4, phrased for the software that calls it), and Desktop app (questions 1–3).
5. *One confirmation* of everything defaulted — below.
6. *Publish to GitHub* — asked once, in Step 9.2, after the setup files are committed. Publishing
   puts the project on a server other people can reach, so it is always asked, never defaulted.

The only follow-ups allowed are the ones these six items define: the phone-or-app-store check
under Project type, the separate-accounts clarifier and the provider / audience / roles follow-ups
under question 2, the internet / target-OS question for Desktop apps, the exact-command question
when the user changes a command at the confirmation, and the organization and host follow-ups under
Step 9.2.

Nothing else is a question. Do not ask how to run, build, test, or lint the project; where tests
live; the logging format or file; where the version lives; the branch strategy, merge style, or
push rule; files never to commit; the release branch, tag format, or CI behaviour; whether to
create a CHANGELOG; whether to append missing `.gitignore` entries; whether to install a companion
skill; or whether to make the first commit. Each has a default in its section's file and appears
in the confirmation. A user who already knows these and wants something else says so there.

**Project Overview** (if missing):

If `$ARGUMENTS` describes the product, draft the overview from it and fold it into the
confirmation rather than asking. Otherwise ask one question: *"In a sentence or two, what are
you building, and who is it for?"* Write two to four plain sentences under `## Project
Overview` at the top of `CLAUDE.md`. Do not interview for more — `/peak-workflow:discover` does
that.

**Project type** (if `Tool Hygiene & Operability` is missing — ask it here, early, because it
routes everything after it). Pick exactly one. Lead with the plain gloss and keep the technical
label as the parenthetical, never the other way round. A "whatever you recommend" is answered from
the description's constraints, stated back in one sentence — e.g. *"It has to work on a PC with no
internet, so I'd make it a desktop app"* — not by guessing:

- **CLI tool** — people run it by typing a command in a terminal
- **Web app** — people open it in a web browser, on a laptop, tablet, or phone (server-rendered
  or SPA). *A tablet or phone app people reach at a web address is this, not a desktop app.*
- **Desktop app** — people install and launch it as a window on their computer (Electron /
  Tauri / native)
- **Service or API** — no screen at all; other software calls it (headless HTTP / gRPC /
  message endpoints)
- **Library** — other developers add it to their own code; it has no end-user runtime
- **Embedded** — it runs on a device or circuit board rather than on a computer or phone
  (firmware, microcontroller, single-board computer)
- **Hybrid** — two or more of the above (e.g., a command-line tool that also runs as a service)

If the user describes something for a phone or tablet, ask whether people would open it in a
browser or install it from an app store before recording the answer — the two route to
different stacks, and "app" alone does not distinguish them. If the description could be a
program on a computer *or* software on the device itself ("it reads the sensor"), ask which
one runs where; a desktop app that talks to a device is a Hybrid.

**Tech Stack** (if missing):

Ask one question: *"Is there a programming language or platform you have to use — because your
team already knows it, your organization requires it, or the device needs it? If not, I'll
pick."* A "no", "I don't know", or "whatever you recommend" is an answer, not a gap: take the
sheet the shape questions route to (Web app, Service or API, Desktop app) or the toolchain table
below (CLI tool, Library, Embedded). A named language or platform that no sheet uses (e.g. .NET
for a web app) skips the sheet: record it, take its row in the toolchain table, and still record
the shape answers — they decide which layers the project needs. A user who names a full stack
gets it recorded as named, with only the gaps filled from the table.

For **Embedded**, also ask: *"Do you know which circuit board or chip it will run on? A guess is
fine."* Record the answer the way an unconfirmed sign-in provider is recorded — a Tech Stack row
`Board: candidate <name> — unconfirmed` (or `Board: not chosen`) — never discard the hint and
never treat it as decided. Every Embedded toolchain value that depends on the board stays
`TBD — set by the walking-skeleton epic`; the skeleton confirms the board with the user before
resolving them, because choosing it means buying hardware.

For **Desktop app**, also ask: *"Which computers will people run it on — Windows, Mac, or both?
And will those computers have internet?"* Record `Target OS: …` in the Tech Stack table (the
skeleton packages only for those) and the internet answer as shape **Q6** (`SHAPE_QUESTIONS.md`). Installers are
built on the operating system they target: when the computer the user builds on is not a target
(e.g. a Mac building for Windows), record `Build: CI runner for <target OS>` — the CI runner has
internet even when the target computers do not — and the Release Protocol CI note names it.

**Shape questions — ask before offering any stack.** Web app, Service or API, Desktop app, and
Hybrid: read `${CLAUDE_PLUGIN_ROOT}/skills/setup/SHAPE_QUESTIONS.md` now and follow it — the
questions, the sign-in follow-ups, which reference sheet the answers choose, and the
`**Product shape:**` block that records them. Do this for existing code too, and
skip it only when `CLAUDE.md` already has that block. CLI tool, Library, and Embedded get no shape
questions: go on with the toolchain table.

**Toolchain table — the defaults when no sheet applies** (CLI tool, Library, Embedded, or a
language no sheet uses). With no language named, CLI tool and Library take TypeScript on Bun.
A language not listed takes its community-standard toolchain, named as the source in the
confirmation; where no clear standard exists, write `TBD — set by the walking-skeleton epic`.

| Stack | Run / start | Tests (Test directories) | Lint / format fix | Build | Version single source of truth | Logging (configured at) |
|---|---|---|---|---|---|---|
| TypeScript on Bun | `bun run src/index.ts` | `bun test` (`tests/`) | `bunx biome check .` / `bunx biome check --write .` | CLI: `bun build --compile src/index.ts --outfile dist/<name>`; Library: `bunx tsc --noEmit` | `package.json#version` | plain text to stderr (`src/log.ts`) |
| Python | `uv run <name>` | `uv run pytest` (`tests/`) | `uv run ruff check .` / `uv run ruff format .` | `uv build` | `pyproject.toml [project.version]` | stdlib `logging`, plain text to stderr (`src/<pkg>/log.py`) |
| Rust | `cargo run --` | `cargo test` (`tests/`) | `cargo clippy -- -D warnings` / `cargo fmt` | `cargo build --release` | `Cargo.toml [package.version]` | `tracing` to stderr (`src/main.rs`) |
| Go | `go run .` | `go test ./...` (`.`) | `go vet ./...` / `gofmt -w .` | `go build ./...` | `const Version` in `version.go` | `log/slog` to stderr (`main.go`) |
| C# / .NET | `dotnet run --project src/<Name>` | `dotnet test` (`tests/`) | `dotnet format --verify-no-changes` / `dotnet format` | `dotnet build` | `<Version>` in the app's `.csproj` (or `Directory.Build.props`) | `Microsoft.Extensions.Logging` JSON console (`Program.cs`) |
| Embedded C / C++ | `TBD — set by the walking-skeleton epic` | `TBD — set by the walking-skeleton epic` (host-side tests in `tests/host` that run the whole firmware with the hardware faked, hardware-in-the-loop in `tests/hil`) (`tests/host tests/hil`) | `TBD — set by the walking-skeleton epic` | `TBD — set by the walking-skeleton epic` (the board's own tools usually decide it — ESP-IDF, PlatformIO, Zephyr, vendor IDE) | `TBD — set by the walking-skeleton epic` | debug / serial console, plain text (`TBD — set by the walking-skeleton epic`) |

The toolchain table is the *language* default and exists only for projects no sheet covers; it
never overrides a sheet or existing code. Embedded values that depend on the board are all `TBD`
until the skeleton confirms the board — a bare CMake guess would be wrong for most boards.
`tests/host` holds the host-side tests that run the whole firmware with the hardware faked; `tests/hil` holds the hardware-in-the-loop checks that need the board connected (which requirements go where: start-epic's plan template, "Requirements-based tests" block).

Every project type that stores data: start with SQLite unless the user names another database,
the product has no persistence, or it is Embedded (record storage as `TBD — set by the
walking-skeleton epic` until the device is known).

**Existing projects: reference only.** If `CLAUDE.md` already has a populated Tech Stack, **or
`code_present = true`**, the code is the stack: read the Tech Stack from the manifests and record
it; this step asks no stack question. Do not compare it against the sheets, do not report
divergence, and never propose re-platforming, rewriting, or swapping a library to match. The
sheets apply to an existing project for one thing only: noticing a **layer the project has not
decided yet** (e.g., no database, no migration tool, no E2E runner, no CI, no secrets convention).
Write them into the Tech Stack section as one line — `**Not decided yet:** database (default
SQLite), CI` — which `plan-project`'s skeleton reads, and show the same list in the confirmation.
List only layers the Project Overview actually needs: container, hosting, and backups only when
deploying is in scope; secrets only when the product holds one. For existing code, a missing
database always goes on this line with its default, rather than being recorded as decided. Never
ask about them separately, never propose a rewrite.

When a value the defaults need is missing from existing code — typically the version element
(`<Version>` absent from a `.csproj`, no `version` in `package.json`) — write
`TBD — set by the walking-skeleton epic (add <what> to <which file>)` naming the exact file, rather
than a default that points at something that does not exist.

**The other sections.** For each section Step 2 reported `[MISS]` or `[WEAK]`, take its defaults and template from
its file. Read the file before the confirmation, which shows those defaults:

- **Tool Hygiene & Operability** — `${CLAUDE_PLUGIN_ROOT}/skills/setup/TOOL_HYGIENE.md`
- **UX Baseline** — `${CLAUDE_PLUGIN_ROOT}/skills/setup/UX_BASELINE.md` (Web app, Desktop app, or
  Hybrid with a UI; for any other type write nothing and report `[N/A] UX Baseline — no user interface`)
- **Local Environment**, **Security Baseline**, **Peak Workflow**, **Verification & Quality Gates**,
  **Important Reminders**, **Reference Materials**, **Git Workflow**, **Verification Before Commit
  Rule**, **Release Protocol** — `${CLAUDE_PLUGIN_ROOT}/skills/setup/CLAUDE_SECTIONS.md`

**Checks to run before the confirmation**, because it lists what they find: 7.4 and 7.4b
(`${CLAUDE_PLUGIN_ROOT}/skills/setup/REPO_HYGIENE.md`) on every project, and Step 8 with
9.0's Detect (`${CLAUDE_PLUGIN_ROOT}/skills/setup/COMPANION_TOOLING.md`) on a project with a
user interface.

**The one confirmation.** After the asked questions, and before Step 4 writes anything, show
everything defaulted as a single plain-language summary — short, grouped by section, most
technical detail in parentheses, each group naming its source (*found in your code* / *the
recommended stack* / *standard for this language* / *peak-workflow convention* / *decided later
by the first epic*). Example shape:

```
Here's how I'll set the project up. Nothing below needs a decision from you unless you want
something different.

What it is: A habit tracker for one person, used in the browser on their own devices.
How it's built (the recommended stack): runs entirely in the browser (React + Vite), saves to
  the browser's own storage (IndexedDB), published free on GitHub Pages.
How it's checked before each commit (standard for this stack): type check, lint, dead-code
  check (`bun run check`), plus browser tests (`bun run test:e2e`).
Version: shown in the app footer and the first console line (from package.json).
Screens: follow standard accessibility rules — keyboard use, readable contrast, clear error
  messages, confirmation before deleting.
Git (peak-workflow convention): day-to-day work happens on branches off `develop`; `main` only
  holds releases. I'll create `develop` and switch to it. I ask before pushing.
Releases: tagged vX.Y.Z with a CHANGELOG.
Decided later by the first epic: none.
Files (peak-workflow convention): CLAUDE.md, README.md, CHANGELOG.md, docs/architecture.md,
  docs/design-notes.md, docs/requirements/README.md, and the format stamp docs/.peak-workflow.toml.
  When I'm done I'll save these files as the project's first commit.
  [not a git repository yet: "…I'll put this folder under version control (git) and save …"]
  [existing repository: "When I'm done I'll commit these setup files."]

Does this look right? Say "ok", or tell me anything to change — and mention any existing
documents or designs I should point to.
```

The summary also carries the housekeeping that used to be separate questions: repo files that
will be created (README, CHANGELOG, the docs stubs, and on a new project the format stamp
`docs/.peak-workflow.toml` — listed as *"skipped until Python 3.11+ is installed"* when Step 1
found none, with the install hint), `.gitignore` entries that will be appended (existing
repositories), the LF line-ending rule when `.gitattributes` lacks one (Step 7.4b), recommended add-on skills not yet installed (Step 8), the shadcn helper on shadcn
stacks when it is not already present (Step 9.0 — *"I'll add the shadcn/ui helper for Claude — a
skill and a component-lookup server — so it builds screens with the right components"*), the
Playwright browser download on web and static SPA stacks (*"I'll download the test browser"* when
existing code has Playwright installed; otherwise *"the first epic downloads the test browser"*),
layers an existing project has not decided yet, that setup will commit the files it writes (as the first commit when the repository has none),
and that it will create the `develop` branch. It does **not** carry the publish question — that is
asked on its own in Step 9.2, after the files are committed.

Adapt the example to the project type. A few lines that matter by type:

- **Desktop app:** *"Runs on: Windows only, no internet needed (no automatic updates). Window:
  never smaller than 800 × 600; standard menus, remembers its size and position; Export uses the
  normal Save dialog; only one copy runs at a time. Needs: Bun and Node.js installed on the computer
  you build on. No undo and no speed target unless you want
  them. Version: Help › About. Logs: a file in the app's data folder."*
- **Web app with sign-in:** *"Sign-in: Google for everyone — coordinators through your Workspace,
  volunteers with a personal Google account or an email and password; only Workspace accounts get
  the coordinator role. Coordinators see everything, volunteers see open shifts and their own claims.
  People who sign up with a password confirm their email address first, so the app needs an email
  service — chosen with you before the first deploy, like hosting. Needs: Docker installed to run the
  full app and its browser tests. Where it's hosted: chosen with you before the first deploy."*
- **Service or API (existing code):** *"Found in your code: .NET 8 Web API, xUnit tests in
  tests/, `dotnet build` / `dotnet test`. Version: GET /version (the project has no version number
  yet — the first epic adds one). Not decided yet: database, CI."*
- **Embedded:** *"Board: probably an ESP32 — not confirmed; the first epic will confirm it with you
  before anything is bought or installed. You'll need the board plugged into this computer by USB
  for the device checks. Most build and flash commands are decided by that first epic."*

Ask it once, with `AskUserQuestion` (options: `"Looks right — write it"`, `"I want to change
something"`), and apply every change the user names in one pass; check a changed command as
Verification & Quality Gates in `CLAUDE_SECTIONS.md` says. Do not walk the sections one at
a time, and do not re-confirm after applying changes unless a change alters the project type or
a shape answer.

## Step 4: Apply Updates

Add or update the missing sections in `CLAUDE.md` with the confirmed values. Preserve all existing
content — only add or strengthen sections. Reopen a section's file (Step 3) if its template is no
longer in your context. Write `## Project Overview` first, directly under the
title.

## Step 5: Summary

Show the final checklist with all sections now passing.

## Step 6: Check Requirements Directory and Documentation Stubs

**Format stamp:** unless Step 1 recorded `[MISS] Python`, run `tor-lifecycle format --init`. It
writes `docs/.peak-workflow.toml` only for a project with no peak-workflow files yet — never over
an existing project, which `/peak-workflow:upgrade` brings forward and stamps. Report by its first
field:

- `stamped` — `[PASS] Format stamp — docs/.peak-workflow.toml written (format <N>, Disputed threshold 30 days)`
- `already-stamped`, exit 0 — `[PASS] Format stamp — format <N>`
- `already-stamped` with exit 1, or `not-stamped` — `[MISS] Format stamp — run /peak-workflow:upgrade`

Commit the stamp with the setup files (Step 9). Never edit `format` by hand.

**Requirements directory check:** Check whether `docs/requirements/` exists and contains any `.feature.md` files.

- If **`docs/requirements/` exists with at least one `.feature.md` file**: Report `[PASS] Requirements baseline — {N} feature files found` and proceed to the architecture/design-notes check below.
- If **`docs/requirements/` is missing or empty**: Create the directory and write `docs/requirements/README.md` from the template in `${CLAUDE_PLUGIN_ROOT}/skills/setup/DOC_STUBS.md`.

  Report: `[PASS] Requirements directory — created docs/requirements/README.md stub`

**Architecture/design-notes check:** Check whether `docs/architecture.md` and `docs/design-notes.md` exist.

- If **both exist** and contain substantive content: Report `[PASS] Documentation stubs — both files exist` and skip to Step 7 — after adding the *Organization Sign-In Deferred* section from `DOC_STUBS.md` if this run deferred sign-in and `docs/design-notes.md` lacks it.
- If **either is missing or empty**: Generate stubs from the CLAUDE.md content you just audited, following the instructions below.

### Generating the `docs/architecture.md` and `docs/design-notes.md` stubs

Read `${CLAUDE_PLUGIN_ROOT}/skills/setup/DOC_STUBS.md` for both templates and the message that
follows them.

## Step 7: Audit Repo Hygiene Files

Follow `${CLAUDE_PLUGIN_ROOT}/skills/setup/REPO_HYGIENE.md`: 7.1 README.md, 7.2 CHANGELOG.md,
7.3 LICENSE, 7.4 .gitignore and 7.4b Line endings (both checked before the Step 3 confirmation;
applied here), 7.5 CI Configuration, 7.6 Lockfile, 7.7 Repo Hygiene Summary.

## Step 8: Recommended Claude Code Skills

CLI tool, Service or API, Library, Embedded, or Hybrid without a UI: report
`[N/A] Recommended skills — none required for {type}` and go to Step 9. Otherwise follow Step 8 in
`${CLAUDE_PLUGIN_ROOT}/skills/setup/COMPANION_TOOLING.md` (its check already ran before the
Step 3 confirmation).

## Step 9: Commit, Branch, Publish, and Summarize

### 9.0: Project tooling (before the commit)

On a project with a user interface, follow 9.0 in
`${CLAUDE_PLUGIN_ROOT}/skills/setup/COMPANION_TOOLING.md`: the shadcn skill and MCP server, and
the Playwright browsers. Other projects skip those installs without comment.

**The setup commit** — every project:

**Unborn-HEAD check:** first run `git rev-parse --is-inside-work-tree`; if it fails, this is
not a git repository yet: run `git init -b main` (the Step 3 confirmation covers it, as it does the
commit below; when the user struck that line, do neither). Then, if `git rev-parse --verify HEAD` fails (no commits yet), and the unborn branch is not named `main`
(an older git default is `master`), rename it first with `git symbolic-ref HEAD refs/heads/main` —
safe, because nothing exists on it yet. Then commit the setup files as
`chore: initial project setup` on the current branch (`main` by default) so
`/peak-workflow:discover` can branch from a real base — the Step 3 confirmation already said so
(*"When I'm done I'll save these files as the project's first commit"*), and accepting it is the
consent. Stage by path (never `git add -A`) the files this session wrote or modified, and any setup
file an earlier run left untracked. If the user
declined that line at the confirmation, print: "Commit before running `/peak-workflow:discover` —
otherwise there is no `develop` branch to merge the docs/ branch back to."

When the repository already has commits, commit the files setup wrote or modified, by path, as
`chore: peak-workflow setup` on the current branch — the confirmation said so (*"When I'm done I'll
commit these setup files"*), and accepting it is the consent. Root files such as `CHANGELOG.md` and
`README.md` are included; later planning commits do not stage them. If the user struck that line,
tell them the files are uncommitted; `/peak-workflow:discover` asks once whether to commit them on
its new docs/ branch.

### 9.1: Create `develop`

Skip this sub-step when `CLAUDE.md` already declared a different branch strategy (Step 3, Git
Workflow). Otherwise, once the commit above exists:

```bash
git show-ref --verify --quiet refs/heads/develop || git branch develop
git checkout develop
```

Branch from the release branch (`main`, or `master` in an existing repository that uses it) —
check it out first if the session started elsewhere. Report
`[PASS] Branches — develop (base, checked out), main (releases)`. If the setup files were left
uncommitted because the user struck that line, still create `develop` — the files carry over onto
it — unless the repository has no commits at all: then there is nothing to branch from or
publish, so skip 9.1 and 9.2 and say that both happen on the next `/peak-workflow:setup` run once
a first commit exists.

### 9.2: Publish to GitHub (asked)

Follow `${CLAUDE_PLUGIN_ROOT}/skills/setup/GITHUB_PUBLISH.md`.

### 9.3: Summary

Remind the user:
- `CLAUDE.md` is loaded automatically every session — the quality gates will apply to all future epic work
- The **Tool Hygiene & Operability** section in `CLAUDE.md` will be consumed by
  `/peak-workflow:capture-requirements` to produce baseline TOR requirements covering
  version exposure, log startup stamping, logging convention, exit codes (CLI),
  stdout/stderr discipline (CLI), and error-message standards. Lines marked `N/A` are
  skipped.
- *(UI project types only — omit for CLI / Service / Library / Embedded:)* the **UX Baseline** section in `CLAUDE.md` follows the same chain:
  `/peak-workflow:capture-requirements` turns each active line into a baseline UX TOR, the
  walking skeleton epic in `/peak-workflow:plan-project` installs the declared design system and
  proves those TORs on one reference screen, and `/peak-workflow:wrapup-epic` runs the UX
  Baseline check as a quality gate on every UI epic. Lines marked `N/A` are skipped.
- *(UI project types only — omit for CLI / Service / Library / Embedded:)* any `[MISS]` recommended skill from Step 8 should be installed before the first UI epic;
  each UI epic invokes the installed design skills in its Design pass, and the UX Baseline and
  design-system tokens take precedence over their choices.
- *(When Step 9.0 installed the shadcn skill or MCP server:)* **"Restart Claude Code before the
  next command, and approve the `shadcn` server when asked."**
- The **Security Baseline** section in `CLAUDE.md` is reviewed by `/peak-workflow:wrapup-epic`
  during independent review. These reminders are not derived as TORs.
- `docs/architecture.md` and `docs/design-notes.md` are read by every `/peak-workflow:start-epic` and `/peak-workflow:wrapup-epic` for context
- For any `[MISS]` items in the Repo Hygiene audit (Step 7) that you did not resolve in
  this session — particularly LICENSE, CI configuration, and the lockfile — address them
  before publishing the project externally or merging significant work
- After implementing epics, run `/peak-workflow:refresh-docs` to bring the docs in sync with the as-built codebase

**Format check:** when Step 1 recorded `verdict: behind`, end the summary with:

> This project's peak-workflow files are older than this plugin reads. Run `/peak-workflow:upgrade`
> next — commands that change files wait for it; status and triage still run, with a warning.
