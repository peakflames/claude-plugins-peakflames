# setup — Step 3: the other `CLAUDE.md` sections

Read when Step 2 reported any section below `[MISS]` or `[WEAK]`, before the one confirmation; the file map lists its later readers. Step numbers with no skill name are setup's; the file map in `${CLAUDE_PLUGIN_ROOT}/skills/setup/SKILL.md` says which file holds each. `code_present` is Step 1's flag, "the confirmation" is Step 3's one confirmation, "the sheet" is the reference sheet `SHAPE_QUESTIONS.md` chose, and "the toolchain table" is in Step 3 of `SKILL.md`.

Contents: Local Environment (Playwright browsers) · Security Baseline (the sign-in reminders) · Peak Workflow · Verification & Quality Gates · Important Reminders · Reference Materials · Git Workflow · Verification Before Commit Rule · Release Protocol

---

**Local Environment** (if missing) — **default, no questions.** On a new project nothing exists
to run yet, so there is nothing the user could answer. Take the commands from the first source
that has them:

| Stack | Start | Tests | Notes to write |
|---|---|---|---|
| Existing code | The manifest's scripts / the README; where they are silent, the toolchain-table row for the detected language | The manifest's test script, else the toolchain row | Whatever the code already does |
| Toolchain table row (named language, or CLI tool / Library / Embedded) | Its *Run / start* column | Its *Tests* column | Embedded: host-side tests (`tests/host`) run on the computer; `tests/hil` and on-device runs need the board connected and are `TBD — set by the walking-skeleton epic` until it is chosen |
| Web sheet | `bun run dev` (API on `:3000`, web on `:5173` with proxy); `docker compose up -d s3 s3-init` first when object storage is in the stack | `bun run test` (API tests in `tests/api`, against the real database); `bun run test:e2e` (needs Docker running and `.env` copied from `.env.example`) | The sheet's Section 10 Daily Commands. Name Docker as a prerequisite |
| Static SPA sheet | `bun run dev` (Vite on `:5173`) | `bun run test:e2e` (builds and previews the production bundle first) | No server — nothing to mock; verification uses the real app and its real IndexedDB |
| Desktop sheet | `bun run dev` (electron-vite, live main process, renderer HMR) | `bun run test:e2e` (builds, then Playwright Electron against the build) | Needs Bun and Node.js 22.12+ (LTS) installed — Playwright and electron-vite run on Node. Add the web sheet's rows only if the app also runs a service of its own |

Always write this line, for every project type — it is a plugin convention, not a question:
*"Verification runs against the real, running project with its real local data. Never mock the
project's own API or database to make a check pass."* Then append: *"Tests are requirements-based
only: every test traces to a TOR and drives the running product through an interface a person or
another system uses; no unit or component tests (the full rule: peak-workflow's start-epic plan
template, 'Requirements-based tests' block — plugin file `start-epic/PLAN_TEMPLATE.md`)."* Embedded also appends: *"Host-side
tests in `tests/host` run the whole firmware on the computer with the hardware faked (sensors,
motors, relays); real-hardware, Safety and device-identity requirements are verified on the
connected board (`tests/hil`) — the same plan template block says which."*

**Playwright browsers (web and static SPA sheets, UI project types only)** — also written into Local Environment.
`bun run test:e2e` needs the Chromium build that matches the project's pinned `@playwright/test`.
Write: *"One-time step after `bun install`: `bunx playwright install chromium` (Linux also needs
`bunx playwright install-deps chromium`, which uses sudo). If `bun run test:e2e` fails with
'Executable doesn't exist', run it again."* The desktop sheet writes nothing here — Playwright
drives the app's own Electron build. Step 9.0 runs the install when existing code already has
`@playwright/test` in `node_modules`; on a new project the walking skeleton runs it right after
its first `bun install`.

**Security Baseline** (if missing):

This section is a static set of coding-standard reminders. They are NOT customized per
project — write the section verbatim. The reminders are not derived as TORs because they
are negative invariants ("do not X") that are hard to verify by Given/When/Then. They are
reviewed by `/peak-workflow:wrapup-epic` during independent review. (`/peak-workflow:start-epic`
does not currently check them — do not tell the user it does.)

Generate the section verbatim:

```markdown
## Security Baseline

These are coding-standard reminders that apply to every epic. They are NOT requirements —
TORs verify positive observable behavior, and "do not X" invariants are hard to express as
Given/When/Then. They MUST be respected during implementation and reviewed during
`/peak-workflow:wrapup-epic`.

**No `shell=True` / `eval` with user input.**
Never pass user-supplied data to a shell interpreter without escaping. In Python, prefer
`subprocess.run([...])` with a list; never `subprocess.run(cmd, shell=True)` on user input.
In Node.js, prefer `child_process.execFile` over `exec`. In .NET, set `ProcessStartInfo`
arguments through `ArgumentList`, never a concatenated command string. In any language, never use
`eval` or `Function()` constructors on user input, and never build SQL by string concatenation.

**Do not log secrets or PII.**
Tokens, passwords, API keys, session IDs, and personally identifiable information must
never appear in logs. The structured logger should redact known-sensitive keys
(`password`, `token`, `secret`, `api_key`, `authorization`, `cookie`, etc.). Review log
output during `/peak-workflow:wrapup-epic` for accidental leakage.

**No secrets committed to the repo.**
`.env`, credential files, private keys, and any configuration containing real secrets must
be in `.gitignore`. Use environment variables, secret managers, or encrypted files (e.g.,
`sops`, `age`) for sensitive configuration.

`/peak-workflow:wrapup-epic` includes these as default review items unless the project type
makes them inapplicable.
```

**Sign-in projects only** — when the `**Product shape:**` block records
`**Access rule:** owner-or-permitted-role` (every sign-in "yes"), append
these reminders verbatim. Add them whenever the project enters that state, including when a later
shape change introduces it through `/peak-workflow:discover` Step 4.5 — not only on this first
run:

```markdown
**No sign-in bypass, ever — not even in development.**
Accounts are real from the first epic, through the project's auth layer — email and password,
the organization's named provider, or both. There is no development-only login, no
anonymous fallback, no "current user" that a request header or a query parameter can assert. A
temporary auth bypass that ships is a breach, not a shortcut, and one added "just for this demo"
is how it ships. Tests sign in through the real auth layer's test helper like any other client.

**Every read and write goes through the access rule.**
Access is owner-or-permitted-role, decided in one place that every route calls — never re-derived
per handler and never left to a front-end check. Adding a table means adding its owner column and
its access rule in the same change. `/peak-workflow:wrapup-epic` reviews both on every epic that
touches user data.
```

**Peak Workflow** (if missing) — **default, no questions**:
- Product vision: `docs/product-vision-planning/product-vision.md` and concept of operations:
  `docs/product-vision-planning/concept-of-operations.md` — written by `/peak-workflow:discover`
  (link them even before they exist; `plan-project` Step 7 reads this section)
- Requirements baseline: `docs/requirements/`
- Implementation plan: `docs/implementation-plan/` — run `/peak-workflow:status` for the dashboard
- List the peak commands: `/peak-workflow:discover`, `/peak-workflow:mockup`, `/peak-workflow:capture-requirements`, `/peak-workflow:plan-project`, `/peak-workflow:add`, `/peak-workflow:triage <issue|description>`, `/peak-workflow:start-epic <id>`, `/peak-workflow:wrapup-epic <id>`, `/peak-workflow:pause`, `/peak-workflow:quick-fix <issue|description>`, `/peak-workflow:refresh-docs`, `/peak-workflow:status`, `/peak-workflow:doctor`, `/peak-workflow:setup`, `/peak-workflow:upgrade`, `/peak-workflow:new-project`
- Leave room for a `**Recommended skills:**` line — Step 8 writes it for Web app / Desktop app / Hybrid-with-UI projects only; for CLI / Service / Library / Embedded projects write nothing.

**Verification & Quality Gates** (if missing) — **default, no questions.** Fill every row from
the same source as Local Environment (existing code → sheet → toolchain table):

- *Build, Tests, Lint* — reference-sheet stacks: Build `bun run build`, Tests `bun run test`
  (web sheet only) plus `bun run test:e2e`, Lint `bun run lint`; `bun run check` (web sheet: typecheck + lint + deadcode
  + tests; static SPA and desktop sheets: typecheck + lint + deadcode) is the single pre-commit gate when the project took the sheet's `package.json` unchanged,
  and is written as the **Check** row so `wrapup-epic` Step 1.3 runs typecheck and deadcode too.
  Otherwise the toolchain table's columns, and no **Check** row unless the toolchain has one.
- *Visual / console* (UI only) — `playwright-cli` against the running app for a web UI; the
  Playwright Electron harness in `tests/e2e/` for a desktop app.
- *Brand* — omit unless the user mentioned brand guidelines or a brand skill is installed.
- *Run the tool* — CLI: the Local Environment invocation. Embedded: the boot banner on the
  debug console after flashing, or `TBD — set by the walking-skeleton epic` until the board is
  known.
- *Test directories* — the directories the project will actually have, space-separated, E2E
  last: web sheet `tests/api tests/e2e`; static SPA `tests/e2e`; desktop sheet `tests/e2e`;
  Embedded `tests/host tests/hil`; otherwise the toolchain table's *Tests* column.
- *E2E browsers* (web and static SPA sheets, UI only) — keep the Tests row's `[web / static SPA
  only]` note; drop it for every other project.

  The written section must open with this template (keep the bold labels verbatim —
  `/peak-workflow:start-epic` and `/peak-workflow:wrapup-epic` grep every directory on the
  `Test directories` line, which is **space-separated**, no commas, E2E directory last). Omit
  the `(UI only)` rows for CLI / Service / Library / Embedded projects; include the `Run the
  tool` row for CLI and Embedded projects only; drop the second half of the `Tests` row when
  there is no E2E suite, and the first half when the sheet has no `bun run test` (static SPA and
  desktop sheets: E2E only).

  `tests/api tests/e2e` in the template below is a placeholder, not a default — write the directories
  listed above. A directory named here that does not exist makes every `start-epic` and
  `wrapup-epic` grep silently return nothing:

```markdown
## Verification & Quality Gates

**Test directories:** tests/api tests/e2e

Run every applicable check before marking an epic Implemented or Complete:

- **Build:** `[build command]`
- **Tests:** `[test command]` ([its directory: tests/api, tests/host, or the toolchain table's]); `[e2e command]` (tests/e2e) *[web / static SPA only] (needs the Playwright Chromium browser — on "Executable doesn't exist", run `bunx playwright install chromium`)*
- **Lint / format:** `[lint command]`
- **Check (typecheck, lint, deadcode):** `[check command]` *(sheet stacks: `bun run check`; omit when the project has no such command)*
- **Run the tool:** `[invocation with known input]` → `[expected output]` *(CLI: the walking-skeleton epic uses the `--version` invocation here; Embedded: the boot banner read from the connected board — domain inputs apply once the owning epic ships)*
- **Visual / console (UI only):** [`playwright-cli` against the running app / the Playwright Electron harness in `tests/e2e/`]
- **Brand (UI only, if a brand skill is configured):** [skill name]
- [Any other project-specific check]
```

When the user overrides a command at the confirmation, **validate it**: if the answer looks like
a description rather than a runnable shell command (e.g., it contains no
executable token — no path separators, no dot-separated binary name, no recognizable CLI verb
like `pytest`, `npm`, `dotnet`, `make`, `cargo`, `go test`, etc.), prompt once:
> That looks like a description rather than a shell command. What's the exact command to run?
> For example: `pytest tests/`, `npm test`, `dotnet test`, `make check`
If the second answer is still ambiguous, accept it and add a note in the written section:
> *(Command may need refinement — update CLAUDE.md before the first `/peak-workflow:start-epic`)*

**Important Reminders** (if missing) — **default, no questions.** Write one line for each
decision this run recorded that a later session could undo by accident — for example *"Browser-only
app: there is no server; anything needing one is a Product shape change (see above)"*, the
deferred-sign-in rule, or an attribution field — *"Every record carries an Entered by field (typed
initials); there is no sign-in"*. For an Embedded product that drives anything that moves or heats (mains power, a heater, a
motor, a valve, an actuator), always
write the **Bench only** rule here: *"Bench only: before flashing or running the board or anything
under tests/hil/, the user confirms the equipment is unplugged, any motor or actuator is uncoupled
from its mechanism, and the output drives a test lamp or dummy load;
`HIL_BENCH=1` goes only on that confirmed command line."* With nothing to record, write *"None yet — add project-specific gotchas here
as they are discovered."*; on a new project that line counts as populated, not `[WEAK]`.

**Reference Materials** (if missing) — **default, plus one optional prompt folded into the
confirmation**:
- Only when the Tech Stack step actually took a sheet, add a line pointing at the reference
  stack sheet the Tech Stack step actually used — `bun-web-app-stack.md`,
  `bun-static-spa-stack.md`, or `bun-electron-desktop-stack.md` under the installed plugin's
  `references/` directory (`${CLAUDE_PLUGIN_ROOT}/references/`, not a path inside this
  repository) — labelled as reference and layer checklist only, never a target to migrate the
  project toward. For Embedded, add the board's datasheet or vendor SDK once named.
- The confirmation invites, in one clause, any existing documents, designs, or links the user
  already has. Record what they give; ask nothing further.
- With no sheet and nothing given, write *"None yet — add documents, designs and links here as they
  appear."*; like the Important Reminders line above, it counts as populated.

**Git Workflow** (if missing) — **default, no questions.** Write these plugin conventions:
- *Base branch:* `develop`, always — solo projects included. Epic, docs, and quick-fix branches
  are cut from it and merge back into it. Step 9.1 creates it when it does not exist and leaves the
  repository checked out on it. The only exception is existing code whose `CLAUDE.md` already
  declares a different branch strategy — record that one instead and create nothing.
- *Release branch:* `main` (or `master` when an existing repository already uses it). It receives
  only release merges from `develop` and tagged releases — never day-to-day work.
- *Default branch:* `develop` on the hosting service, so pull requests target it without anyone
  remembering `--base`. Step 9.2 sets it when the project is published.
- *Branch protection* (published projects): `main` and `develop` both require a pull request with
  one approval (kept when new commits are pushed) and every review thread resolved, and refuse
  force-pushes and deletion. A branch that already has its own rules is left as it is. **Administrators may bypass** — that is what
  lets a solo owner's local `--no-ff` merge (`/peak-workflow:wrapup-epic` solo mode) and the
  Release Protocol push go straight to a protected branch. Someone without admin rights uses team
  mode (a pull request) instead. Once CI exists, add its check as a required status check.
- Epic feature branches use the naming convention `feature/epic-<id>-<short-name>` where `<id>` is the epic's ID (e.g., `a3f2K7p`), and `<short-name>` is derived from the epic spec filename (e.g., `epic-a3f2K7p-user-auth.md` → `feature/epic-a3f2K7p-user-auth`). Include this convention in the Git Workflow section.
- Quick-fix branches use the naming convention `hotfix/issue-<N>-<slug>` when tied to a GitHub issue, or `hotfix/<slug>` otherwise. Include this convention too.
- Merges use `--no-ff` to preserve history.
- Claude asks before every push to a remote.
- Never commit: `.env` and `.env.*` (except `.env.example`), credential and key files, and the
  stack's build output — plus whatever the existing `.gitignore` already excludes.

**Verification Before Commit Rule** (if missing) — **default, no questions.** Reuse the Build,
Lint, and Tests commands already filled in for Verification & Quality Gates; do not re-derive
them. Format fix: the sheet's `bun run lint:fix`, or the toolchain table's *format fix*. The
*Verify* step by project type:
  - *CLI tool:* run the tool with a known input and check stdout (e.g., `python -m fibcalc 10` → expect `55`). For the walking-skeleton epic, which has no domain logic, the known input is the `--version` invocation (`python -m fibcalc --version` → `fibcalc v0.1.0`, exit 0).
  - *Web app / Service:* `curl` the version endpoint on the port the project actually uses (web sheet: `curl http://localhost:3000/version`; .NET: the port in `Properties/launchSettings.json`) or use `playwright-cli`. Static SPA: `bun run test:e2e`, which builds and previews the bundle.
  - *Desktop app:* `bun run test:e2e` alone — it builds and launches the app itself; do not also run `bun run dev`.
  - *Embedded:* host-side tests, then flash and read the boot banner on the debug console, on the bench setup when the product drives anything that moves or heats — or `TBD — set by the walking-skeleton epic`.

When generating the Verification Before Commit section for a CLI tool or Embedded project, omit the `curl` and `playwright` references — replace the "Verify" step with the tool invocation (or flash + boot banner) command, drop the `[stop command]` line from the example, and reword its comments to "Build" and "Run the tool with a known input". For desktop projects replace curl / playwright with `bun run test:e2e`, which builds and launches the app itself.
- Generate the section using this template, filling in the project-specific commands:

```markdown
## CRITICAL: Verification Before Commit Rule

**NEVER commit code changes before verification!**

A successful build (compile) does NOT equal working code. The workflow MUST be:

1. **Implement** — Make the code changes
2. **Lint** — Run `[lint command]` to verify formatting and static analysis
3. **Build** — Run `[build command]` to build *(omit or replace with a no-op note for projects with no explicit build step)*
4. **Verify** — Use [curl / playwright / the tool invocation / `bun run test:e2e` (desktop)] or manual testing to confirm functionality
5. **Commit** — ONLY after verification passed

**Why this matters:**
- Compiled code ≠ correct behavior
- API changes need endpoint verification
- Business logic needs functional testing
- Committing untested code pollutes git history with potential bugs

**Verification Workflow Example:**
```​bash
[lint command]                                    # Check formatting + static analysis
[build command]                                   # Build & start
[verify commands]                                 # Verify endpoints
[stop command]                                    # Stop when done
git add <files> && git commit -m "feat: ..."      # Commit after verification
```​
```

**Release Protocol** (if missing) — **default, no questions**:
- *Branches:* from the Git Workflow base branch. With no `develop`, drop steps 2 and 4 of the
  template and tag on `main` directly.
- *Version file:* the Tool Hygiene **Version single source of truth** — never asked twice.
- *CHANGELOG:* `CHANGELOG.md` in Keep a Changelog format; Step 7.2 creates it without asking.
- *Tag format:* `vX.Y.Z`.
- *Protection note:* when the project is published with branch protection, add to the template's
  **Note:** that steps 2–6 push directly to protected `main` and `develop` through the
  administrator bypass, and that a maintainer without admin rights opens a pull request from
  `develop` to `main` instead.
- *CI note:* the existing workflows' behaviour when `code_present = true` and workflows exist;
  otherwise what the sheet ships (static SPA: tests on pull requests, deploy to GitHub Pages on
  push to `main`; web sheet: none yet — the walking-skeleton epic adds CI; desktop sheet with no
  internet: none — installers are built and copied locally), or `TBD — set by the walking-skeleton
  epic`.
- Generate the section using this template, filling in the project-specific details:

```markdown
## Release Protocol

**Prerequisites:** Must be on `[dev branch]` branch with a clean working tree.

**Steps:**

1. **Finalize CHANGELOG** — Change `## [X.Y.Z] — UNDER DEVELOPMENT` → `## [X.Y.Z] — YYYY-MM-DD` in `CHANGELOG.md`
   - Commit: `chore: release vX.Y.Z`

2. **Merge to [main branch]**
   ```​bash
   git checkout [main branch] && git pull origin [main branch]
   git merge [dev branch] --no-ff -m "Merge branch '[dev branch]' into [main branch] for release vX.Y.Z"
   ```​

3. **Tag the release** (on [main branch])
   ```​bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z - Brief description"
   ```​

4. **Merge back to [dev branch]**
   ```​bash
   git checkout [dev branch] && git merge [main branch] --no-ff
   ```​

5. **Post-release version bump** (on [dev branch])
   - Bump the version in `[version file path]` → next version
   - Add `## [X.Y+1.0] — UNDER DEVELOPMENT` to `CHANGELOG.md`
   - Commit: `chore: bump version for next development cycle`

6. **Push** (ASK USER FIRST)
   ```​bash
   git push origin [main branch] && git push origin [dev branch] && git push origin vX.Y.Z
   ```​

**Note:** [Describe CI/CD behavior for branch pushes vs tags]
```
