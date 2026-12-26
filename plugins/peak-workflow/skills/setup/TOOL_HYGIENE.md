# setup — Step 3: the Tool Hygiene & Operability section

Read when Step 2 reported that section `[MISS]` or `[WEAK]`, before the one confirmation; the file map lists its later readers. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Items 1–8 and their defaults by project type · The section's template

---

**Tool Hygiene & Operability** (if missing):

This section captures the project's chosen mechanisms for the load-bearing tool-hygiene
practices that `/peak-workflow:capture-requirements` will turn into baseline TOR
requirements. **Only item 1 was asked** (earlier in this step). Items 2–8 are **defaults**: fill
each from the existing code, the sheet, or the per-type default below, and show them in the
single confirmation — they are engineering conventions a non-technical user cannot weigh, and
every one has a correct answer for the project type.

1. *Project type* — the answer to the project-type question asked earlier in this step.

2. *Version exposure* — how does an end user observe the running tool's version? The
   mechanism varies by project type; the requirement that *some mechanism exists* is
   universal. Defaults:
   - CLI: `--version` flag printing `<name> v<semver>` to stdout, exit 0 — declare any short alias
     with it (`-v/--version`) so the requirement names the alias too
   - Web app (with a server): GET `/version` endpoint returning JSON `{name, version}`, plus the
     version in the app footer (web sheet: `apps/api/src/app.ts` and
     `apps/web/src/components/app-footer.tsx`, both reading `packages/core/src/app.ts`)
   - Web app (browser-only / static SPA): no endpoint is possible — the version comes from
     `package.json#version`, injected at build time as `__APP_VERSION__` and rendered in the app
     footer, plus the version-stamped first console line
   - Desktop app: Help > About menu item (App menu > About on macOS) opens an in-app About
     dialog rendered in the renderer showing `<name> v<semver>` obtained from
     `app.getVersion()` over IPC, plus the startup log line. Native About panels sit outside
     the DOM and cannot be asserted by Playwright — do not use `role: 'about'` alone.
   - Service/API: GET `/version` returning JSON `{name, version}`, reachable without signing in
   - Library: `__version__` (or language-equivalent) constant exported from package root
   - Embedded: a `version` command on the device's debug or serial console printing
     `<name> v<semver>`; a device with no console exposes the version through whatever channel
     it has (a readable register, a status message, a BLE characteristic) — `TBD — set by the
     walking-skeleton epic` until the board is known
   - Hybrid: list each applicable mechanism

3. *Version stamped at log startup* — confirm the project will emit the tool name and
   semantic version on the first log line at process / app / request-handler startup
   in the Logging format (`[INFO] myapp v1.2.0 starting` for plain text; a JSON record whose
   message is `myapp v1.2.0 starting` for a JSON logger). Desktop app: the main process logs
   `<name> v<semver> starting` (the `productName`) as its first line at startup. Static SPA: `main.tsx`
   writes `<name> v<semver> starting` to the browser console before mounting the router — the
   console is the only log this shape has. Embedded: the boot banner `<name> v<semver> starting`
   is the first line on the debug or serial console.

4. *Version single source of truth* — the one file the version number is defined in, read
   everywhere else. Default: the sheet's `package.json#version`, or the toolchain table's
   *Version single source of truth* column.

5. *Logging convention*:
   - Levels — default `DEBUG / INFO / WARN / ERROR`, written in the logger's own level names
     (e.g. `Debug / Information / Warning / Error` for `Microsoft.Extensions.Logging`, `debug /
     info / warn / error` for Pino and electron-log)
   - Format — `structured JSON` / `key=value` / `human-readable plain text`
   - Level set by — the one switch that changes the level: the `LOG_LEVEL` env var by default;
     Embedded, `TBD — set by the walking-skeleton epic`; Static SPA, `N/A — fixed in the build`
   - Configured at — a file path
   - Web app / Service on the web sheet: Pino, structured JSON to stdout, level from a
     `LOG_LEVEL` env var, configured in `apps/api/src/logger.ts` and reused by `hono-pino`. The
     startup record is JSON — `{"level":30,"msg":"my-app v0.1.0 starting",…}` — not a `[INFO]`
     text line; write the example in that form.
   - Any stack **not** on a sheet (e.g. a .NET service): the toolchain table's *Logging* column.
     Never write a sheet's logger path for a project that did not take the sheet.
   - CLI tool / Library default: human-readable plain text to stderr, configured in the file the
     toolchain table names (none there: the entry-point module).
   - Embedded default: human-readable plain text on the debug or serial console, configured at
     `TBD — set by the walking-skeleton epic`.
   - Static SPA default: the browser `console` — there is nowhere to ship logs to. Declare the
     levels in use and keep `console.debug` out of the production path.
   - Desktop app default: electron-log in the main process (`electron-log/main`,
     `log.initialize()`), file under `app.getPath('logs')`, human-readable plain text;
     renderer logs route through `electron-log/renderer`.

6. *Exit code convention* (CLI / Hybrid only — otherwise mark `N/A — not a CLI`; Desktop
   app: `N/A` unless the app also has a CLI entry point; Embedded: `N/A — firmware does not
   exit`):
   - 0 — success
   - 1 — operational failure (file not found, permission denied, downstream failure, etc.)
   - 2 — invalid invocation (bad flags, missing required args)
   - Any additional codes the project defines.

7. *stdout / stderr discipline* (CLI / Hybrid only — otherwise mark `N/A`; Desktop app:
   `N/A` unless the app also has a CLI entry point):
   - stdout — data, parseable output, primary results
   - stderr — diagnostics, progress, errors, log output

8. *Error message standard* — user-facing errors name the problem AND the next user action
   (on screen for Web / Desktop apps, on stderr for CLI tools, in the HTTP error body for a
   Service or API — RFC 9457 problem details with a `detail` naming the next action — and on the
   debug console, plus any indicator the device has, for Embedded). Format examples:
   CLI — `Error: configuration file not found at <path>. Try --config to specify an alternate path.`
   Desktop — `Could not save order #123: the database file is locked. Close other copies of the app and try again.`
   Embedded — `ERROR E012: temperature sensor not responding on I2C bus 1. Check the sensor cable, then power-cycle.`

Generate the section using this template, filling in the project-specific answers:

```markdown
## Tool Hygiene & Operability

This section declares the project's conventions for the load-bearing tool-hygiene practices.
Each line is a baseline TOR (Tool Operational Requirement, a term from RTCA DO-330) requirement source — `/peak-workflow:capture-requirements` will
ensure at least one TOR exists per active line, written in the form appropriate to the
declared mechanism. Lines marked `N/A` are skipped. Project type and Version single source
of truth are declarations, not TOR sources.

**Project type:** [CLI tool / Web app / Desktop app / Service or API / Library / Embedded / Hybrid]

**Version exposure:** [Mechanism declaration. Example for a CLI: `--version` flag printing
`myapp v<semver>` to stdout with exit code 0. Example for a Web app: GET `/version` endpoint
returning JSON `{name, version}` AND version visible in app footer. Example for a Service or API:
GET `/version` returning JSON `{name, version}`, reachable without signing in. Example for a Desktop app:
Help > About opens an in-app About dialog (rendered in the renderer) showing `myapp v<semver>`
from `app.getVersion()` over IPC.]

**Version stamped at log startup:** The first log line emitted on process / app startup
includes the tool name and semantic version, in the Logging format below [plain text:
`[INFO] myapp v1.2.0 starting` / JSON: a record whose message is `myapp v1.2.0 starting`].

**Version single source of truth:** [Authoritative file path, e.g., `pyproject.toml [project.version]`]

**Logging convention:**
- Levels: [DEBUG / INFO / WARN / ERROR — adjust to project's chosen set]
- Format: [structured JSON / key=value / human-readable plain text]
- Level set by: [`LOG_LEVEL` env var — or the project's own switch]
- Configured at: [file path]

**Exit code convention:** [CLI / Hybrid — list codes; Embedded: `N/A — firmware does not exit`; otherwise: `N/A — not a CLI`]

**stdout / stderr discipline:** [CLI / Hybrid — restate; otherwise: `N/A`]

**Error message standard:** User-facing errors name the problem AND the next user action.
[CLI example: `Error: configuration file not found at <path>. Try --config to specify an
alternate path.` / Web or Desktop example: `Could not save order #123: the database file is
locked. Close other copies of the app and try again.` / Service or API example: an RFC 9457
problem-details body, `{"title": "Item not found", "status": 404, "detail": "No item with id
'4711'. Check the id, or list items with GET /items."}` / Embedded example:
`ERROR E012: temperature sensor not responding. Check the sensor cable, then power-cycle.` — keep
the one that applies]
```
