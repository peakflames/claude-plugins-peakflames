# Walking skeleton — build rules (plan-project Step 3A.1)

Read by `plan-project` (Steps 3A.1, 3B.2 for the sign-in checklist, 3B.3 and 5.2, as its file map says) and by `start-epic` Step 2 on an epic whose spec says `**Walking skeleton:** yes`, before planning it. For a start-epic reader: the spec is **Greenfield with existing code** when its Key Components name files the repository already had (plan-project Step 2's test: a build manifest at the root or one level down, or a populated `src/`; files a task epic added that hold no product code do not count), and a **Brownfield** change of stack (Step 3B.3, which says which sections apply) when it is not in the plan's first phase. The skeleton's scope (no domain logic beyond what its anchors need, every layer the product has, scaffolding with a tech-stack `.gitignore`, CI only when named) is set by plan-project 3A.1's opening paragraph; a start-epic reader finds it in the spec's Description and Key Components. "The sheet" is the reference stack sheet `CLAUDE.md`'s Tech Stack came from (**Reference stacks**, below); PLAN_TEMPLATE is `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`. Step numbers with no skill name are plan-project's: in `${CLAUDE_PLUGIN_ROOT}/skills/plan-project/SKILL.md`, except Step 3B (`BROWNFIELD.md`), Step 3C (`REMOVAL_AND_TASK_EPICS.md`), Steps 5.2–5.4 (`PLAN_FILES.md`) and Step 8.2 (`SUMMARY_TEMPLATE.md`), all beside it, and 3A.1's build rules, in this file. `states` and `check` are the lifecycle reports plan-project Step 1 item 4b loads; `screens_present` is plan-project Step 1 item 6's flag (true when `docs/product-vision-planning/ux/screens.md` exists).

Contents: Greenfield with existing code · What a task epic delivers · UI products · Every project type — the deferred setup values · Every project type with data or outputs — the test-only fault switch · Bench only · Embedded products — the hardware-in-the-loop harness · Reference stacks · No later epic installs a component library

---

**Greenfield with existing code:** the skeleton never re-scaffolds, never runs a project
generator, and never reads a reference sheet. It extends what is there: adds only the layers
`CLAUDE.md`'s `**Not decided yet:**` line lists or marks `TBD`, replaces template sample code (e.g. a
`WeatherForecast` endpoint) with the tool-hygiene baseline, and adds the version element when the
manifest lacks it. Name every existing project and file the skeleton will modify in Key Components.

**What a task epic delivers:** when the plan holds a task epic (`kind: task` in its sidecar) from before the
skeleton, whatever its status, the skeleton leaves that work to it (a CI or deploy workflow, even one
the sheet ships), and merges its own content into the files that epic added, never writing over them; it adds to them
each command that epic's Description names as still `TBD`, once it sets the value.
The skeleton's spec Description names each such epic and what it delivers.

A sheet's sample domain (the web sheet's `conversations` / `messages`) is illustrative: the
skeleton replaces it with the entity the reference screen needs, keeping the same file shapes.

The skeleton's job is to establish the architectural pattern every later slice follows (how a
request reaches a handler, how a screen calls the API, how the firmware reaches the hardware
abstraction, where tests live). Its spec Description
must say so, and must state that `docs/architecture.md` records the pattern once the skeleton
is complete.

**UI products (Project type Web app, Desktop app, or a Hybrid with a UI):** the skeleton also
owns the design system and the app shell. The **baseline UX TORs** captured in
`capture-requirements` 3A.2.2 (Screen states, Keyboard & focus, Forms, Destructive actions,
Progress feedback, Layout floor, Contrast, Reduced motion, Navigation, and the Desktop
conventions) join the tool-hygiene TORs as this epic's Requirements Anchors. To satisfy them the
skeleton must:

- Install the design system declared in `CLAUDE.md`'s **UX Baseline** section (default:
  shadcn/ui on Tailwind, themed only through the CSS-variable tokens in the global stylesheet —
  never by editing generated component files). When `CLAUDE.md`'s Tech Stack came from a
  reference sheet (`/peak-workflow:setup` names which one), scaffold from that sheet rather
  than from a generator: create the tree in its **Section 3 Repository Layout** and write the
  files in its **Section 4 Configuration Files** verbatim, substituting the project name — except
  what the sheet's **Section 2.1 Dropping a layer** table removes for every row `CLAUDE.md` marks
  `N/A` (and, on the desktop sheet, the blocks for operating systems not in `Target OS`; for a
  Service or API on the web sheet, everything under `apps/web/` and its Vite and router
  configuration, which `setup` marks `N/A — no user interface (Service or API)`)
  — then `bun install`. On web and static SPA skeletons, the next named plan step is
  `bunx playwright install chromium` (after `bun install`, so the browser matches the lockfile's
  `@playwright/test`; Linux also needs `bunx playwright install-deps chromium`, run by the user as a
  `!` command because it uses sudo). Writing the files directly is what the sheet is for — no scaffolder is
  involved, so nothing collides with the `CLAUDE.md`, `docs/`, `README.md`, `CHANGELOG.md`, and
  `.gitignore` already in the repo root. **Never run `bunx shadcn@latest init`** — on any of the three
  sheets, even though the shadcn skill documents `init`; this rule wins over the skill. Its flags have changed (`--base-color` is gone), it leans toward scaffolding a new
  project rather than configuring an existing one, and it does not recognize electron-vite or a
  workspace layout. All three sheets now ship `components.json`, `lib/utils.ts`, and the token
  stylesheet themselves (static 4.8/4.11, web 4.9/4.10, desktop 4.10), so write those files
  from the sheet and run only `bunx shadcn@latest add <name>`. Two things `add` does that the
  sheet's aliases exist to absorb: it emits `import { cn } from "cn"` (resolve via the `cn` path
  alias — if nothing resolves it, the CLI installs an unrelated npm package by that name), and it
  imports primitives from the unified `radix-ui` package rather than `@radix-ui/react-*`. Static-SPA specifics the sheet supplies and the skeleton must not drop: hash history
  on the router (a static host has no rewrite rules), `base` taken from `BASE_PATH` so the
  GitHub Pages project path resolves, `__APP_VERSION__` injected from `package.json#version`
  (this is the Version exposure mechanism — the footer and the first console line both read it),
  the Dexie `version().stores()` block, the JSON
  export/import pair, and the deploy workflow in `.github/workflows/`. Web-sheet specifics the
  skeleton must not drop: `packages/core/src/app.ts` as the one reader of `package.json#version`,
  feeding `GET /version`, the footer, and the first log line from `apps/api/src/logger.ts`; the root
  `tsconfig.json`; the auth `basePath`; and Playwright's `testDir: "tests/e2e"`. Desktop specifics the
  sheet supplies and the skeleton must not drop:
  `trustedDependencies` (`electron`), better-sqlite3's N-API prebuilds with no native rebuild
  (`npmRebuild: false`), `asarUnpack` for `better-sqlite3`, `contextIsolation` +
  `sandbox` + `nodeIntegration: false`, Zod-validated IPC, and `migrate()` at startup resolving
  the SQL folder from `process.resourcesPath` when packaged.
- **shadcn tooling.** If `CLAUDE.md` has no `**shadcn tooling:**` line, or the line says
  `not installed yet` (a project set up before this was added, or setup's install failed), the
  skeleton plan installs it as a named step, exactly as `/peak-workflow:setup` Step 9.0 does:
  `bunx skills add shadcn/ui -a claude-code -y --copy` (check against `--help` first) and
  the `shadcn` entry written directly into `.mcp.json` (never `shadcn mcp init`, which creates
  root npm files). It writes or corrects the line in the UX Baseline section (its text is in
  `${CLAUDE_PLUGIN_ROOT}/skills/setup/UX_BASELINE.md`'s template), commits
  `.claude/skills/shadcn/`,
  `.claude/skills/migrate-radix-to-base/`, `skills-lock.json`, and `.mcp.json`, and tells the user to restart
  Claude Code and approve the `shadcn` server before the next epic.
- Build the app shell: layout, primary navigation, theme / dark-mode wiring, and for desktop
  apps the application menu, window-state persistence, and the About dialog.
- When `CLAUDE.md`'s `**Product shape:**` block records `**Access rule:** owner-or-permitted-role`
  (every sign-in project), the skeleton owns: the sheet's auth layer with sign-in working for real
  (no placeholder identity, no anonymous fallback, no header-asserted user), an owner column on
  every table, one **owner-or-permitted-role** access rule that every route calls, the role
  field plus the roles named in `CLAUDE.md` when the roles follow-up was yes, and the way the first
  account gets its role (web sheet 6.9). It also owns the screens that sign-in needs (Sign In, and
  sign-up, verification and password reset where `ux/screens.md` has them), and anchors the TORs
  that name those screens or that this work satisfies: an unauthenticated request is rejected, how
  the first account gets its role, the named provider's round trip. A **named** provider
  is configured in the skeleton too (unless a later epic that waited for this decision owns the provider's sign-in requirement, its Description citing the decision in `docs/design-notes.md`: then leave the provider and the checklist below to it), with tests signing in through the email-and-password helper,
  in the audience mode `CLAUDE.md` records (org-only or mixed). The skeleton plan includes a plain
  checklist for the person who administers the provider — create the OAuth client, register the
  local and production callback URLs, set the consent screen's audience and publish it (an
  unpublished app admits only listed test users), and paste the client ID and secret into `.env`. (Written for Google; the web sheet's 6.3 has Microsoft Entra ID's recipe too; for another provider, such as Okta, it has none — configure it from the provider's own documentation and word the checklist for its console.)
  Substitute the role names `CLAUDE.md` records into the sheet's single roles constant — nowhere
  else.
  When the Tech Stack records `Auth: local accounts now, org SSO deferred`, the organization's
  provider is **its own later epic** — see Step 3A.4. Name the access rule, the owner columns, and
  the auth configuration in Key Components.
- Ship **one reference screen** that renders the loading, empty, error, and populated states and
  passes every baseline UX TOR. It is the pattern every later screen copies. The reference
  screen is, with no baseline UX TORs, a screen the skeleton's anchors name (none: the thinnest entity list from ConOps Scenario 1); otherwise the screen those TORs name (the `# Note: reference screen` line under
  the `# UX Baseline` banner — the thinnest entity list from ConOps Scenario 1 with its create
  form and its delete; when `screens_present = true`, every `S-NN` that note names — the list
  screen and, when `mockup` made the create form its own screen, that form screen too — each
  listed in the skeleton spec's `## Screens` section); that is the minimum surface the Forms,
  Destructive actions, and Progress feedback TORs need; a file-dialog TOR needs one Export
  action on it. The screens the note names are skeleton-owned: a later slice that extends one
  of them does not re-list it. "No domain logic" means no business rules, not no data.
- Static SPA: the skeleton owns the backup round-trip TOR (capture-requirements Step 1 item 0e)
  and ships the export/import pair with the E2E test that cites it.
- Ship a **test-only fault / latency injection switch**: an environment variable read at
  startup (a build-time `import.meta.env` flag for a static SPA, which has no process
  environment), honored only when the E2E run sets it (a dedicated variable such as
  `E2E_HOOKS=1` that no deployment sets) and ignored in anything a user runs — a packaged desktop
  app, a production server, a deployed static build. The harness runs the production build, so
  `NODE_ENV=production` and `ASPNETCORE_ENVIRONMENT=Production` are the wrong gate; a desktop
  app, whose harness runs the unpackaged build, may also require `!app.isPackaged` (the desktop
  sheet's Section 7) — never in place of the variable. The error-state and
  Progress feedback TORs cite it in their Givens — an app with a local database has nothing else
  to throttle or fail. Ship a **test-only data reset** beside it, in the form the stack actually
  has: a desktop app redirects the database location (normally `app.getPath('userData')`) to a
  fresh temp directory per test via an environment variable; a served web app points at a throwaway
  database file the same way; a static SPA has no process environment and no data directory, so it
  deletes and recreates its IndexedDB database in the harness's per-test setup (the static sheet's
  Section 7 shows this). Either way, empty-state, populated-state, and destructive-action Givens
  start from an empty database instead of the developer's live data. A scheduled job's test-only run-now route is gated the same way as the fault switch (honored only when the
  E2E run enables it, never reachable by a user). Name these switches in Key Components.
- Make the **E2E harness self-contained**: its `globalSetup` (or the `test:e2e` script) runs the
  production build the entry point needs (reference-sheet desktop stack: `bun run build`, whose
  electron-vite output is the `out/main/index.js` that `package.json#main` points at, and the sheet's Section 7 E2E example launches the app directory (`args: ["."]`) so Electron reads that `package.json`;
  static SPA: the sheet's `webServer` command builds and previews the bundle; web: the Vite
  build) and the launcher targets the built entry, so the Tests command in `CLAUDE.md` works
  cold in a fresh wrapup session.

**Every project type — resolve the deferred setup values.** `/peak-workflow:setup` writes
`TBD — set by the walking-skeleton epic` wherever nothing could decide a value before code existed
(typical on Embedded: board, build and flash commands, logger location, version channel). Grep
`CLAUDE.md` for `TBD — set by the walking-skeleton epic`, `— unconfirmed`, and `Board: not chosen`,
and read the `**Not decided yet:**` line. Once every layer on that line is a Tech Stack row, the
skeleton deletes the line. The skeleton spec's Description lists every hit, and the skeleton
replaces each one in `CLAUDE.md` with the real command, path, or mechanism it established — on its
own feature branch, so wrapup sees the change. A value that costs money or means buying hardware
(the board, a hosting provider, an email delivery provider) or depends on a team's accounts and
policies (a CI provider) is
confirmed with the user in the start-epic plan before it is resolved — never picked silently. A skeleton that leaves one behind fails wrapup's TBD gate.

**Every project type with data or outputs — the test-only fault switch.** The fault / latency
switch and data reset described for UI products apply to a Service or API, a CLI tool, and a
desktop app alike (an environment variable read at startup, ignored in anything a user runs), so
an error-path TOR such as "database unavailable" has a Given to cite.

**Bench only, for anything that moves or heats (mains power, a heater, a motor, a valve, an actuator).** Every `tests/hil/` run — automated or
operator-observed — happens on the bench: the equipment unplugged from mains and any motor or actuator uncoupled from its mechanism, the output wired to an indicator lamp or dummy load instead of the real load (an LED or lamp module).
End stops and limit switches are triggered by hand or a fixture on the bench, never by driving into the real ones. `start-epic` and `wrapup-epic` ask the user before each run to confirm that setup in one
plain question (*"Is the kiln unplugged, with the relay driving the test lamp?"*, *"Is the vent motor uncoupled from the vent?"*); if they cannot
confirm, do not run it. The same rule covers flashing or running the board. The harness
itself refuses to run a check that drives such an output unless `HIL_BENCH=1` is on that command line —
added by the agent only right after the user confirms the bench setup for that run, never exported
or written into `CLAUDE.md` or a script — so no command line can drive live equipment by accident. Every epic that drives such an output names this refusal in its Key
Components, and its spec carries the PLAN_TEMPLATE **Bench only** standing rule.

**Embedded products — the skeleton also owns the hardware-in-the-loop harness:** a script under
`tests/hil/` that talks to the connected board over its debug or serial port non-interactively
(port from `HIL_PORT`, a timeout, captured output asserted like any test), flashing the current
build first (the debug build for fault-injection checks, the release build for the version and
boot-banner checks). The device-side Tool Hygiene TORs (version, boot banner) are verified through it.
The skeleton keeps every output de-energized — it proves the hardware abstraction reads inputs
and reports, but never switches a heater, motor, or relay on; the first epic that drives an output
ships that output's Safety TORs. It also owns **fault injection for Safety TORs**: a debug-build-only console command (compiled out
of release builds by a build flag, so shipped firmware cannot be told to fake a fault) or a
physical fault fixture on the bench (e.g. a switch that disconnects the sensor). Record in
`CLAUDE.md` Local Environment a `HIL port:` line naming the variable and how to find the port on
the user's OS, label the harness command `(tests/hil)` on the `Verification & Quality Gates` Tests
line, and name the harness, the `HIL_BENCH` refusal, and the fault mechanism in Key Components.
The skeleton owns the **host-side harness** too: a host build of the whole firmware with a fake
hardware layer (sensors it can set, outputs it can read) and a driver for the command interface,
under `tests/host/`, with one host test proving the loop end to end — the level the
PLAN_TEMPLATE **Requirements-based tests** block names for `tests/host`. That test cites a
TOR the skeleton already owns — its version or boot-banner Tool Hygiene TOR, read through the
command interface, as a `tests/host` case beside that TOR's `tests/hil` test (the block's
**Levels** bullet allows it), or, with no such TOR, another of its anchors; never a TOR invented for it, and never an uncited smoke test, which wrapup would delete as an orphan.

**Reference stacks (greenfield only).** The sheet named in `CLAUDE.md`'s Tech Stack — under the
installed plugin's `references/` directory (`${CLAUDE_PLUGIN_ROOT}/references/`, not a path
inside the user's repository): `bun-web-app-stack.md` for a web app or service,
`bun-static-spa-stack.md` for a browser-only SPA, `bun-electron-desktop-stack.md` for a desktop
app — is the skeleton's build instructions: Section 2 is the stack, Section 3 the tree, Section 4
the config files, and the later sections the wiring (data access, IPC or routes, tests,
packaging). Its *Stack Summary* table is also the checklist for "every layer the product has" —
if the skeleton does not touch a layer the table names, that layer is missing from the skeleton.
Three limits: a pick the user overrode during `/peak-workflow:setup` is recorded in `CLAUDE.md`
and wins over the sheet; a row `CLAUDE.md` marks `N/A — <reason> (shape Q<N>)` is a recorded
decision, so it is **not** a missing layer and the skeleton must not build it back (a row marked
`org SSO deferred` is the exception — the layer is built now, and one later epic adds the
organization's provider to it); and in
**Brownfield mode (Step 3B) and Greenfield with existing code the sheets play no part at all** —
never plan an epic that re-platforms an existing codebase toward a sheet.

No later epic installs a component library, defines tokens, or builds a second shell — a slice
composes its screens from the skeleton's shell and the reference screen. The skeleton's Key
Components must name the design-system files (`components.json`, the global stylesheet,
`components/ui/`), the shell, the reference screen, and the fault / latency switch, and its
Description must state that `docs/architecture.md` records the token file and the
screen-composition pattern.
