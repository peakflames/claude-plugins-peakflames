# CLAUDE.md — peak-workflow plugin

## What This Plugin Is

Requirements-driven development lifecycle in the spirit of DO-330 TQL-5. Formal
Gherkin-style TOR (Tool Operational Requirement, from DO-330) requirements (`TOR-NN-XXXXXXX`) are the single source of truth —
epics implement them, tests derive from Given/When/Then, wrapup verifies against them.

Forked from `epic-workflow` v2.5.1. There is no migration path from epic-workflow projects.

## Skill Inventory

| Skill | Purpose |
|-------|---------|
| `new-project` | Front-door router — routes on the format stamp and dispatches to the right entry point |
| `setup` | Audit CLAUDE.md — ask only what the user alone knows, default the rest behind one confirmation; stub architecture/design-notes docs (run once before discover) |
| `discover` | Adaptive interview → product-vision.md + concept-of-operations.md |
| `mockup` | UI projects only — screen inventory (`S-NN`), per-scenario flows, grayscale wireframes; concretizes ConOps steps |
| `capture-requirements` | Derive TOR requirements → .feature.md + .feature.tracing.json; amend, retire, or record pending changes with Change Records; `<TOR-ID>` mode amends one requirement (or retires several for one reason); **Add mode** (Step 3E, a doctor plan step `Add requirements — … (plan …, step …)`) writes the requirements a doctor decision promises and joins each to the epic that built it for a fresh check; `reword-batch` (Step 3D) drafts a review list of many over-specified requirements and applies the approved ones as narrowing rewords, same IDs; Gherkin is written state + one action + the promise (3A.2a), and each faked boundary gets a real-thing TOR (Step 1 item 0d) |
| `plan-project` | Derive epics from TOR IDs → phase indexes + epic specs + sidecars |
| `add` | Add new epic(s) referencing existing TOR IDs; the **adopt** form (`adopt <TOR>… — <what>`, a doctor plan step `Adopt requirements`) writes a Complete epic for requirements already built and tested that no epic owns, verified by a fresh agent, on `docs/adopt-<id>-<kebab>`; the **task** form (`task — <what>`) plans work with no requirement of its own against a `## Done When` checklist, and `platform check <system> — <IDs>` re-checks Complete epics' requirements on another OS |
| `triage` | Route incoming request → HEAVY / AMEND / EPIC / TRIVIAL |
| `start-epic` | Implement an epic — TOR-driven plan + verification; its plan template defines the single "Requirements-based tests" rule; settles superseded or retired anchors; owner-approved in-epic amendment (supersede); a task epic plans one step per Done When item, and a platform check starts only on its own system |
| `wrapup-epic` | Independent TOR verification, complete, ship; converts below-level-only coverage to system tests (Step 1.4b) and removes redundant tests (Step 1.4c); owner-approved amend or record-as-pending at Step 1.4b; `reverify` mode re-checks a Complete epic's stale requirements; a task epic's Task gate checks each Done When item and that no unrequired behavior changed; a platform check's gate records `checked-TOR-…:` lines, a failure fixed now or left for later (with an optional GitHub issue) |
| `pause` | Save progress mid-epic |
| `doctor` | Audit in two parallel sections that changes no project file except its own cleanup plan: requirements over-specified against capture-requirements 3A.2a (UI copy, labels, layout, message wording, click-by-click procedure, unpromised assertions, bundled scenarios — routes and prices each, plans reword batches for `capture-requirements` Step 3D — same IDs when narrowing — and a retire step for requirements not about the product), and tests that over-test against start-epic's "Requirements-based tests" block (orphan, below-level, duplicate-case, same-level, overlap — plans cite, delete, convert and tighten batches for `quick-fix`); writes `plan-`, `report-` and `rows-<stamp>` under `docs/doctor/doctor-cleanup/` on a `docs/` branch, sized by the owner (Small / Medium / Large). `doctor continue` runs the first unticked step; each step's skill ticks its box in its own commit and prints the orientation block (`skills/doctor/CLEANUP_PLAN_TEMPLATE.md`). `doctor continue --all` coordinates: one fresh agent per step (`[agents]` in `docs/.peak-workflow.toml` sets model and effort; audit workers default to Sonnet), checks each result, and parks owner-only questions (pushes, checklists, the board, Safety) to ask together at the end; under the plan's Delegation line the agents answer judgment calls and record them under "Choices made for you" |
| `status` | Read-only dashboard — phase progress, Requirements Coverage over live requirements, Changed Since Verified, Left for Later (what was knowingly left undone, each with its one next step), Requirements Health (findings A–F, Disputed), Platform Checks (per platform check: passed, left for later, stale) |
| `quick-fix` | Trivial bug fix on a hotfix/ branch, adding no tests (UI fixes confirmed by before/after screenshots kept outside the repo; runs the fast gates plus the candidate tests, offers the full suite); an `(answers: …)` part or the brief settles its questions up front; runs doctor's delete, convert and tighten batches (cite, recite, move, expect entries) as plan steps — `tor-lifecycle cover` lists the coverage guard's candidates, the plan supplies ship mode and full-suite answers, and the step ticks its own box; owner-approved amendment path (reword, or supersede + same-branch reverify) for one non-Safety requirement, or a copy lift of every requirement quoting changed UI text (one record, one reverify per epic) |
| `refresh-docs` | Refresh architecture.md + design-notes.md from as-built code |
| `upgrade` | Bring a project's files to this plugin's format — numbered steps (0001 epic provenance, 0002 requirements lifecycle), one commit each or one per phase |
| `autopilot` | Proof of concept — front door to the unattended driver: readiness (preflight, the clone's `setup`/`copy`/`readOnly`/`network` environment, its proof with the quality gates, and the sandbox probe, scope and cost review), confirm, detached launch — then it stays with the run: one command, one session. Every pass starts at `driver.mjs status`, whose `next` (`readiness`, `attend`, `decide`, `continue`, `fetch`, `nothing`) the skill follows and never decides; it relays `driver.mjs watch` lines through the Monitor tool, asks each parked gate's question when it arises, relaunches the confirmed queue, and ends on a closing screen (merged, waiting, spend, what the referee got in the way of, and "What needs you": `status`'s `leftForYou`, each look, decision made for the owner and unproven item with the one action that clears it; before bring-in `driver.mjs confirm` records the owner's answer and, on "right", removes the note in the clone). A technical stop is decided by the run itself, or between runs by `driver.mjs continue`, on the owner's standing answer from the launch question (`autoContinue`, twice per epic by default, one count for every kind): continue, repair once more, plan again, run the final check again, or repair a reviewer's finding (never one that a paid service was not really called). Past the count the owner gets one question, `Try again` or `Leave it for now`. Closing the session is safe; the same command picks the run back up. The launch also asks how careful the run is (`mode`): `full`, or `provisional` (the AI decides now, the owner confirms later; called `prototype` before 3.1.0), which takes a session's own recommendation for an amendment or a deferral, skips the owner's looks, merges a requirement nobody observed as not verified, and lists every one of those on the closing screen; failing tests, scope, Safety, the budget and pushing stop either way. Never edits project code: it writes the project's `autopilot.json` entries through `driver.mjs configure` (`setup` and `readOnly` without asking; every other entry on the owner's word), and makes a project fix it named itself (the `**Tests:**` or `**Build:**` line, a `.gitignore` line) only after the owner approves that exact change through `AskUserQuestion`. It does routine git for a non-technical owner instead of printing commands: on a yes through `AskUserQuestion` it fast-forwards the finished work into the project (or merges a diverged one, aborting on conflict), and never pushes. Never runs `start-epic` or `wrapup-epic`, answers a gate, or picks among ready epics. Hand-offs: the driver pins a session's work under `refs/autopilot/parked/` before any undo, and a parked final check's work is put back when the next one starts so the merge gate judges it; every owner note reaches every later acting session in order (`decide` reports `noteGoesTo`). The final check is trusted: its own recommendation for what it found is taken, any file it changes merges, and each one (with a test it made check less, and its reason; tests it removed as redundant
under the testing rule, or cited, on their own lines) is listed on the closing screen; autopilot itself checks the tests on the merged result (a task epic is spared while the project has no tests: wrapup-epic's **Before the first test**), traceability, the status file, and that requirement files change only by amendment |

## Key Design Invariants

**TOR ID format:** `TOR-{NN}-{XXXXXXX}`
- `{NN}` = 2-digit zero-padded feature file number (stable, never renumbered)
- `{XXXXXXX}` = 7-char random alphanumeric (`LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7`)
- Immutable once merged to develop — they are foreign keys
- Never reused. A retired or superseded ID stays out of every feature file for good, and a
  feature number named in any Change Record is reserved forever
- A change in meaning gets a **new ID** (a `supersede` record names the successor); only a
  `reword` with passing test evidence keeps the ID — same meaning, or a **narrowing** reword
  (capture-requirements L3 step 4: the new text only removes detail or changes how it is reached, and the
  unchanged citing tests still pass, so they check a superset; its record lists the `removed`
  clauses and the old `text`). Whether a generalised When (a procedure replaced by the action it
  performs) counts as narrowing is the project's `[lifecycle] generalised_when` setting

**Feature file:** `docs/requirements/{NN}-{name}.feature.md`
**Tracing sidecar:** `docs/requirements/{NN}-{name}.feature.tracing.json` (written by Haiku sub-agent)
**Epic sidecar:** `docs/implementation-plan/status/epic-<id>.md` — has a `requirements:` field listing TOR IDs (each owned by exactly one epic), an `owner:` line (`—` until `start-epic` sets it to `git config user.name`), and an optional `waived: TOR-… → <succ>` line written by wrapup.
Removal epics add `retires: CR-…`. A **task epic** (work with no requirement of its own, done
when its spec's `## Done When` items are) has `requirements: —` and `kind: task`. A **platform
check** is a task epic that also has `platform: <system>` and `checks: <TOR or epic IDs>`: it
re-checks Complete epics' requirements on that system without owning them, and its results go in
its own `checked-TOR-…:` lines (`<date> <fingerprint>` or `<date> FAIL — <why>`, one plain key each), which no
state, finding or ownership rule reads. `tor-lifecycle checks <id>` resolves the list, and
`tor-lifecycle mark --checked-pass/--checked-fail` is the only writer of those lines. `unconfirmed-<TOR>:` / `unconfirmed-epic:` lines (a dated
note of what a person should still confirm about work that passed) are written and removed only
by `tor-lifecycle mark --unconfirmed` / `--confirmed` (a whole line) / `--confirmed-note` (one note). `verified:` (TOR → fingerprint), `unverified:` (TOR → date and
reason), and `reverified:` are written only by `tor-lifecycle mark`. A Complete sidecar's `status:`
never changes and its `requirements:` is append-only — except deleting or correcting a non-ID
entry that `check` reports as finding C, by hand on a `docs/` branch (`mark` refuses a sidecar
holding one)

**Change Records:** `docs/requirements/changes/<YYYY-MM-DD>-<suffix>.toml`, one write-once record per
lifecycle decision — `reword` (same meaning or narrowing, test evidence), `supersede` (new ID; `tor-lifecycle
supersede` writes the block, the `[[changes]]` entry and the tracing swap), `retire` (`removal =
"code"`, `"tests"` or `"none"`; several requirements for one decision share a record),
`pending` (Disputed), `uphold` (closes a dispute). Feature files hold no notes or history; titles
live only in the feature file (tracing sidecars and specs carry IDs). Requirement states (Verified,
Verified (reworded), Changed since verified, Verification failed, Disputed, …) are derived by
`tor-lifecycle states`, never stored

**Left for later, in one place:** whatever work knowingly leaves undone is written into the
project's own files, never only into a run's report, and `status` is the single list of it
(Left for Later): a correction nobody approved (a `supersede` record whose `approved_by` is
`autopilot (provisional run)`, never a person, cleared by an `uphold` that names it — `tor-lifecycle keep` — or by changing
the requirement), a look nobody gave (`unverified: … NOT OBSERVED — …`), a requirement left for
a later epic (`waived:`), a test still skipped (`Deferred: <TOR>`), and a note to confirm
(`unconfirmed-…:`). Each entry names the one existing skill that clears it
(`capture-requirements <TOR>`, `wrapup-epic <id> reverify`, `start-epic`, `quick-fix`); no skill
exists only to walk the list, and an entry leaves it when the files say it is done. Epics
autopilot finished in its private copy and the owner has not brought in are outside the
project's files, so `status` says so in a banner (from `driver.mjs status`: `sync.epics`, and
the questions autopilot waits on) rather than show them as not started.

**Orientation (team awareness):** every skill names an epic as `<id> (<slug>) — <Name>`, never by
ID alone. Specs carry `**Planned by:**` / `**Planned:**` / `**Plan branch:**` (written by
`plan-project` and `add`; upgrade step 0001 backfills older specs from git, `—` where git cannot tell). `status` fetches and warns when the base is behind origin, shows what teammates
changed since the user's own last commit, lists ready epics as a table, and **never picks among
several ready epics**. `start-epic` pulls the base, then shows an epic card (with `⚑` lines for a
teammate's epic, phase, owner, or existing origin branch) and confirms before creating the branch,
and removes an empty branch left by a rejected plan.

**Format stamp and guard:** `docs/.peak-workflow.toml` holds `format = N` (written by `setup` on a
new project, moved forward only by `upgrade`; missing = format 0) and `[lifecycle]
disputed_threshold_days` and `generalised_when` (`"narrowing"` when absent, or `"supersede"`). Every skill starts with one Format Guard, `tor-lifecycle format`:
writing skills stop unless the project is current (or new); `status` and `triage` run degraded
with a banner when it is behind; `new-project` routes to `upgrade`. After the guard, skills read
only the current format — no reader fallbacks for older ones. No upgrade step edits the user's
`CLAUDE.md`; `setup` writes it, and `plan-project` Step 7 (document links) and `start-epic` (the
Test directories line, on Yes) are the only other skills that add to it.

**Branch families:**
- `docs/{task-short-name}` — full planning sequence (discover → mockup [UI] → capture-requirements → plan-project)
- `feature/epic-<id>-<short-name>` — implementation
- `hotfix/<slug>` — quick-fix

**Develop-branch invariant:** merge = approval. Anything on `develop` is approved.

**`develop` is the base, `main` is the release line.** `setup` creates `develop` on every project
(unless existing code declares another strategy) and leaves it checked out. Publishing is always
asked, never defaulted: on Yes, `setup` installs `gh` if needed, creates the repository in the
chosen organization or personal account, makes `develop` the default branch, and protects `main`
and `develop` (pull request + 1 approval kept across new pushes, every review thread resolved, no
force-push, no deletion) with `enforce_admins: false` so administrators bypass — which is what
solo-mode merges and the Release Protocol push rely on. A branch that already has its own rules
(classic protection or a ruleset) is left as it is.
A free-plan private repository cannot be protected; that is a warning, not a failure. The outcome
is recorded as a `**Remote:**` line in the project's Git Workflow section.

**Verification independence:** wrapup runs in a fresh session on a stronger model, blind to
the implementer handoff until verdicts are recorded. Its Session Guard stops a session not on the
verifier model (the project's `Verifier model:` line, else Opus) and re-checks every later turn; it
sets no frontmatter `model:`, which lasts only for the invoking turn. `context: fork` is never used for
verification. A fix the verifier applies at wrapup is always recorded as `FIXED DURING WRAPUP`
in the Deferrals table so the human sees the one place self-review occurs. That includes the
conversions and redundant-test removals of Steps 1.4b–1.4c (`FIXED DURING WRAPUP — converted: …` /
`— redundant: …`).

**Deferral gate:** one contract in `start-epic` and `wrapup-epic` — Fix now / Defer / Stop with a
recommendation. Defer only when the Then clause depends on a later epic whose spec names the TOR.

**Product shape drives the stack:** `setup` asks plain-language shape questions before reading any
sheet — all five (cross-device, sign-in, file uploads, live updates, product-held secret) for a Web
app, 2–4 phrased for callers for a Service or API, 1–3 plus internet access (Q6) for a Desktop app,
none for CLI / Library / Embedded. All five "no" on a Web app routes to `bun-static-spa-stack.md`;
any "yes" routes to `bun-web-app-stack.md`. Sign-in means separate accounts only — data seen from
another device is question 1, and a typed name on a record is an attribution field, not sign-in. The answers are
recorded in `CLAUDE.md` as a `**Product shape:**` block (unasked questions written `not asked`) and
each dropped Stack Summary row is written `N/A — <reason> (shape Q<N>)`, which `plan-project` reads
as a decision and applies through the sheet's **Section 2.1 Dropping a layer** table. `discover` Step 4.5 re-checks the answers against the ConOps scenarios and asks
before changing anything; the revision rides the same `docs/` branch merge as the requirements
baseline.

**Setup asks little, defaults the rest.** `setup` asks only what the user alone knows: Project
Overview (drafted from `new-project`'s description when given), Project type (now including
Embedded), the shape and sign-in questions, a required language or device, and — after the setup
commit — whether to publish to GitHub. Every other value
comes from existing code, then a stack the user named, then the sheet, then the toolchain table,
then a plugin convention, and is shown in one plain-language confirmation — which also carries the
housekeeping (repo files, `.gitignore`, add-on skills, first commit) instead of separate questions.
Existing code is never re-scaffolded: `setup` reads the stack from it and `plan-project`'s skeleton
extends it. A value nothing can decide yet is written
`TBD — set by the walking-skeleton epic` (verbatim — `plan-project` greps it) and the skeleton
resolves it. Defaults must never assume a Bun stack: CLI tools, libraries, embedded software, and
other languages default through the toolchain table, not a sheet.

**Sign-in always means an access rule.** Every sign-in "yes" — named provider, local accounts only, or deferred — writes
`**Access rule:** owner-or-permitted-role` (verbatim, greppable) into the shape block. That line
(or, for older projects, the deferral string) drives the access TORs in `capture-requirements`, the skeleton's owner
columns and role field in `plan-project`, the sign-in Security Baseline reminders, and
`wrapup-epic`'s access-control gate. A named provider's round-trip TOR is verified
operator-observed against the real tenant; automated tests sign in through the email-and-password
helper.

**Hardware and safety are first-class for Embedded.** Real-hardware, Safety and device-identity
TORs are verified through a hardware-in-the-loop harness under `tests/hil/` that the skeleton
builds (every other TOR runs host-side in `tests/host`, the whole firmware with hardware faked); for an epic with a
TOR tested in `tests/hil/`, a missing board (or provider credentials, or observer) ends the
`start-epic` / `wrapup-epic` session with no verdict until it is available (an epic whose TORs are
all host-verified needs no board), and an observation no harness can capture is recorded
`operator-observed: <words>` and surfaced in wrapup's Highlights. `discover` drafts what must never
happen for any product that switches equipment; `capture-requirements` writes each hazard the
software can act on as a `# Safety` TOR (hardware safeguards stay assumptions) with an automated
HIL check that is never deferrable; `plan-project` ships it with the first epic that drives that
output. Board and
hosting choices are confirmed with the user, never picked silently.

**Auth defers the organization's provider, never authentication itself.** A "yes" to sign-in with
no approved identity provider selects deferred mode, recorded by the greppable string
`Auth: local accounts now, org SSO deferred`: the walking skeleton ships the sheet's own auth layer
with real email-and-password accounts, an owner column on every table, and one
**owner-or-permitted-role** access rule (owner-only would break the very sharing that made the
answer "yes"). No sign-in stub is ever built — a hand-rolled placeholder is more work, less safe,
and makes every access-control test meaningless. The organization's provider is added later as an
extra method on the same accounts: its own epic, placed by `plan-project` 3A.4 from a numbered
decision in `design-notes.md`. That epic **waits for a decision** (`requirements: —`, no `retires:` or
`kind:` line): its spec's anchors text says to run discover, capture-requirements and `plan-project`
once the decision is made, which puts the new requirements in it. `capture-requirements` routes provider-flow TORs to Coverage Gaps;
`wrapup-epic` runs an access-control gate that can fail an epic. Deferring never restores the
static sheet — shared data needs a server regardless.

**Baseline chains:** `CLAUDE.md` sections written by `setup` become baseline TORs in
`capture-requirements` — `Tool Hygiene & Operability` (all project types, Step 3A.2.1) and
`UX Baseline` (Web app / Desktop app / Hybrid with a UI, Step 3A.2.2). Both sets belong to the
walking-skeleton epic in `plan-project`; the skeleton installs the declared design system
(default shadcn/ui, themed only via CSS-variable tokens) and proves the UX TORs on one reference
screen. `wrapup-epic` re-checks every UX Baseline line on each UI epic as a quality gate. The
bold line labels in the UX Baseline template are cited verbatim by downstream skills — do not
rename them.

**Mockups are planning artifacts:** `mockup` writes `docs/product-vision-planning/ux/` (screens.md
with stable, append-only `S-NN` IDs; grayscale `wireframes/*.html`) and rewrites ConOps Section 5
steps to name screens and actions. Screen IDs are referenced by ConOps steps, TOR Given/When/Then,
and epic `## Screens` tables — never renumbered. Wireframes carry no colors or typefaces; visual
design lands in the walking-skeleton epic. `mockup` never invokes `frontend-design`.

**Requirements state outcomes, not wording:** a TOR is exact only where the detail is the
requirement — business rules, safety limits, access rules, machine-read interfaces, quality
floors, owner- or regulation-fixed text (`capture-requirements` 3A.2a). UI copy, control labels,
and layout live in `ux/screens.md`, wireframes, and tests, so changing them is a quick-fix with no
Change Record. Given/When is a state plus one domain action, not a click-path (`procedure`); Then
asserts only what the title promises, not incidental counts, order, timing or internals
(`over-constrained`); one scenario holds one When/Then (`bundled`). Lifting any of these is a
narrowing reword (same ID) when L3 step 4 allows it, else a Supersede; many at once go through
`capture-requirements` Step 3D (one review list, one branch, one record). A requirement whose
subject is not the product (the tests, the build, the repository, the workflow) is no
requirement at all (3A.2): its rule belongs in `CLAUDE.md`.

**Requirements-based testing only:** every test drives the running product through an interface
a person or another system uses (Playwright UI, the API against a running server and real
database, the CLI binary, a library's public exports (Project type Library only), the HIL
harness, or embedded host-side tests in `tests/host`). No unit tests, no component tests. A system-level test citing no TOR is
cited to the live TOR it checks, and deleted only when it matches none. Doubles only at boundaries the product
doesn't own, each with a TOR verified against the real thing. One definition — the
"Requirements-based tests" block in `start-epic/PLAN_TEMPLATE.md`; `doctor`, `wrapup-epic`,
`quick-fix`, `capture-requirements`, `setup` and the stack sheets cite it and never restate it. No deletion may leave a
live TOR without the cover the block's Coverage guard counts (a system-level test, an
operator-observed TOR's checklist, a `tests/hil` test, or a `Deferred:` test), and a `# Safety`
TOR always keeps an automated `tests/hil` test.

**quick-fix adds no tests** (except the system-level tests of a `doctor` convert batch): a fix is confirmed by the TOR's existing tests, before/after
screenshots saved outside the repo for UI changes (never committed), and an uncommitted probe
for behavior. It runs the fast gates plus the candidate tests only, then offers the full suite.
Behavior no TOR states gets a `/capture-requirements` suggestion. `wrapup-epic` still runs the
full suite.

**Companion skills:** `setup` recommends `frontend-design@claude-plugins-official` for UI
projects and `playwright-cli` for web UIs (desktop apps verify through a Playwright Electron
harness, a project dependency rather than a skill). On shadcn stacks `setup` installs the shadcn/ui
skill and `shadcn` MCP server at project scope (committed) and writes the greppable
`**shadcn tooling:**` line into the UX Baseline. Design skills are never read from `CLAUDE.md`:
`start-epic` 11b discovers them from its own session and the plan's **Design pass** step invokes
them before any screen work. Precedence: TOR Given/When/Then > wireframe layout > UX Baseline +
design tokens > design-skill choices. The handoff and wrapup report carry `Design skills used:`;
the verifier never invokes design skills. Playwright's Chromium is installed only once the pinned
`@playwright/test` exists (setup for existing code, the skeleton after `bun install` otherwise).

## Skill File Rules

- Every `SKILL.md` (and `start-epic/PLAN_TEMPLATE.md`, so it lands in every plan) starts with the
  **Standing rules (whole run)** block, after the frontmatter and any `#` title, above the first
  guard: re-read the skill after compaction, a line before the first step and after each one
  (sent with the next tool call), and a recap that stands on its own. Autopilot adds that its
  announcer rule wins while relaying. Sub-agent briefs never carry it: nobody sees an agent's
  in-between text. `tests/peak-workflow/test_skill_files.py` checks it
- A skill's **folder** is the source of truth for its behavior. `SKILL.md` holds the standing block,
  the guards, the main path, and a short map of its other files saying when to read each. Mode
  branches, output templates and rarely run paths live in files one level deep in the folder, each
  read as `${CLAUDE_PLUGIN_ROOT}/skills/<name>/<FILE>.md` at the step that needs it (a subfolder,
  like upgrade's `steps/`, is named as a folder). A file over 100 lines starts with a table of
  contents. Logic shared by skills lives in `references/`. Outside skill folders and `references/`,
  only `scripts/` and upgrade steps hold logic (below)
- **Size:** each `SKILL.md` is at most 500 lines and 40,000 characters, with the standing block,
  guards, file map and mode chooser inside its first 20,000 characters (what Claude Code re-attaches after
  compaction: about 5,000 tokens). `tests/peak-workflow/test_skill_files.py` reports each skill over
  target; one on its allowlist may not grow, and leaves the list when its split lands (Splitting a
  Skill, below)
- `scripts/` holds deterministic mechanics only — hashing, parsing, and history reads a prompt
  would get wrong at scale. `tor_lifecycle.py` (Python 3.11+, standard library only) is the
  **only** implementation of the fingerprint normalization; no skill restates or re-derives it.
  Skills call it through the POSIX wrapper, `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <cmd>`,
  which finds a suitable Python or prints an install hint (exit 3). Exit codes: 0 ok, 1 findings,
  2 usage/data error, 3 interpreter. Decisions (what to ask, what to block) stay in `SKILL.md`.
  `tor-lifecycle mark` is the only writer of a sidecar's `verified:`, `unverified:`, and
  `reverified:` lines and of an append to a Complete epic's `requirements:`
- `scripts/autopilot/` is the autopilot proof of concept: `driver.mjs` (state machine, done-ness
  checks, merge gate), `hooks/` (the referee), `policy/gates.json`, `audit/` (the auditor's prompt
  and schema), `audit.mjs`, `run-tree.mjs` (runs a project command and stops its whole process tree on a time-out), `report.mjs` and `attend.mjs` (read-only: the plain sentence for each
  run event, `watch`, the friction count). Node 22+, no dependencies. The `autopilot` skill only
  talks to the user and calls `driver.mjs`; what may run unattended, what parks, what the standing
  answer covers and what comes next (`status`) is decided by the driver and the hooks, never by a
  prompt. At each merge the driver commits the epic's decision record
  (`docs/implementation-plan/session-handoffs/epic-<id>-autopilot.md`, built by `epicRecord` in
  `report.mjs` from every run that queued the epic) with the status file's "not proven" notes, as
  one commit on the clone's integration line; `driver.mjs record` backfills epics merged before.
  Tests: `node --test scripts/autopilot/test/` (about 5 minutes on macOS, about 32 on Windows)
- `skills/upgrade/steps/NNNN-<name>.md` are upgrade steps executed by the `upgrade` runner, not
  templates. They are **forward-only and append-only**: a shipped step is never edited; a
  correction is a new step. Each step starts with a detect check (so re-running is harmless) and
  is applied as one commit, `chore(upgrade): step NNNN <name>` — or, when its **Commits** line says
  so, one commit per phase (`… — <phase>`) with the last phase committed together with the stamp
- Template files (`PLAN_TEMPLATE.md`, `HANDOFF_TEMPLATE.md`, etc.) live alongside SKILL.md in the skill directory
- Claude Code loads only `SKILL.md`. Every other Markdown file in the folder is read only when
  `SKILL.md` says to read it, so each one is named there by path, at the step that reads it (the
  test checks that each is named; scripts and the assets they copy are exempt)
- `references/` holds the three stack sheets (Bun static SPA, Bun web, Bun + Electron desktop),
  and files skills share: `plain-words.md` and `walking-skeleton.md` (plan-project and start-epic).
  The sheets are the single source of truth for the greenfield stack: `setup` offers a sheet's
  Section 2 and `plan-project` builds the skeleton from its Sections 3-4 (minus what Section 2.1
  drops for `N/A` rows), so no skill keeps its
  own copy of a sheet's picks or script names. `setup`'s toolchain table is the one default list
  outside the sheets, and it covers only stacks no sheet does (CLI tools, libraries, embedded, other
  languages) — it never overrides a sheet. Sheets are addressed as
  `${CLAUDE_PLUGIN_ROOT}/references/<sheet>.md` — never as a path inside the user's repository.
  For an **existing** project they are reference only — no skill may treat divergence from a
  sheet as a finding, a TOR, or a reason to re-platform
- `[Greenfield only:]` and `[Brownfield only:]` tags inside code-block templates are conditional — the LLM interprets them, not renders them. Tags that must not render go *outside* fenced template blocks as plain prose conditionals.

## Splitting a Skill

Move a large skill's mode branches, output templates and rarely run paths into files in its folder:

1. **List the skill's contract strings first** (status values, headings, line labels such as
   `**Verified by:**`, commit subjects: anything another skill, script or test greps for). Every
   one must still be found after the split.
2. **Keep every step name and number.** A moved section keeps its heading in the new file, and
   `SKILL.md` keeps a one-line stub with the same heading naming the file to read. Other skills and
   the autopilot driver cite steps by name ("wrapup-epic Step 1.4b").
3. **Move whole sections**; don't reword them in the same commit.
4. **Name each new file in `SKILL.md`** at the step that reads it, as
   `${CLAUDE_PLUGIN_ROOT}/skills/<name>/<FILE>.md`.
5. **Keep the standing block, guards, file map and mode chooser inside the first 20,000
   characters**, with the main path as close behind as it fits.
6. **Run the dry-run simulation** (Validating Changes, below) on the split skill until two runs
   come back clean.
7. **Run the skill's own tests**, if it has any, and take the skill off the size allowlist in
   `tests/peak-workflow/test_skill_files.py`.

The standing block needs no change: after compaction Claude re-reads `SKILL.md`, and the step it is
on names the file to read.

## Validating Changes

The standard validation method is a **dry-run simulation**: spawn a sub-agent and ask it to
trace through each skill prompt as if executing it on a fresh empty repo for a simple project
(e.g., a Python CLI tool), report any rough edges, then fix and re-run. Two clean passes =
ready to ship.

Prompt template for the simulation agent:
> Read each SKILL.md in greenfield order (new-project → setup → discover → capture-requirements →
> plan-project → start-epic → wrapup-epic) and simulate executing it on a fresh empty repo for
> [project description]. Report any step that would block, confuse, or produce wrong
> output. For each gap: Severity (Critical / UX / Minor), Skill, Step, Problem, Fix.

## Versioning

Follows the repo-level versioning protocol in the repo-root `CLAUDE.md`.
Both `plugin.json` and `CHANGELOG.md` must be updated in the same commit.

- **Patch** — wording, UX clarity, step renumbering, no behavioral change
- **Minor** — new steps, new skills, changed skill contracts
- **Major** — breaking changes to artifact formats or skill API. A major release that changes
  project artifacts ships a new upgrade step and bumps `PLUGIN_FORMAT` in `tor_lifecycle.py`
  (the `format` that `setup` writes to a project's `docs/.peak-workflow.toml`). It may then delete
  compatibility clauses for formats the `upgrade` runner can bring forward
- **Changelog entries:** one bullet per change, each ≤ 25 words, no rationale essays —
  see "Changelog entry style" in the repo-level CLAUDE.md.

Current version: see `.claude-plugin/plugin.json`.
