---
name: capture-requirements
description: |
  Derives formal Gherkin-style TOR requirements (.feature.md files) from product-vision.md and
  concept-of-operations.md. Main agent adopts a seasoned-PM persona to author feature files
  autonomously; Haiku sub-agent verifies traceability and writes .feature.tracing.json sidecars.
  Changes to merged requirements (reword, supersede, retire, record as pending, uphold) each leave a
  Change Record in docs/requirements/changes/. With a TOR ID argument it amends that one
  requirement (e.g. one that changed since it was verified, or one known to be wrong).
  User reviews via the docs/ branch and merge — there is no inline interview.
  Run after /peak-workflow:discover and before /peak-workflow:plan-project.
  Triggers on: "capture requirements", "derive requirements", "write feature files",
  "create TOR requirements", "formalize requirements", "establish requirements baseline",
  "generate TOR IDs", "requirements capture", "amend requirement", "retire requirement",
  "supersede requirement".
argument-hint: "[TOR-ID description | brownfield-description | blank for auto-derivation from vision + ConOps]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are deriving a formal requirements baseline from the project's product vision and concept of
operations documents, producing Gherkin-style `.feature.md` files with `TOR-NN-XXXXXXX`
requirement IDs (TOR: Tool Operational Requirement, a term from RTCA DO-330). This skill operates **autonomously** — no interview occurs during
derivation. The only questions are the named decisions below: the grouping gates (3A.1b,
3B.3b), the per-requirement choice for a change to a merged requirement (3B.2, 3C), the
re-litigation check (L4), and the follow-up offers in Step 7. The user reviews the output via
the `docs/` branch and the merge event is the approval gate.

The user's request / brownfield description: $ARGUMENTS

Everything below refers to it as **the request above**; it is never repeated.

## Plain Words in Output

Every question, summary, review list and hand-off this skill prints follows
`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: say what changes in which file and what it
costs, say what does not happen when a word could be misread, and define every plugin term where
it is first used.

---

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

## Step 0: Branch Guard

**Right after the Format Guard:**

1. Run `git branch --show-current`. Capture the result as `<current-branch>`. The mode comes
   from the request (Step 2): **TOR-ID mode** when it starts with a `TOR-NN-XXXXXXX` ID; **Reword
   Batch mode** (Step 3D) when it starts with `reword-batch`, or is a doctor plan step `Reword
   over-specified requirements — draft | apply (plan …, step …)`; **Add mode** (Step 3E) when it
   starts `Add requirements` and ends `(plan …, step …)`.
1b. **Uncommitted work (TOR-ID, Reword Batch and Add modes, on any branch).** If `git status
   --porcelain` lists a change under `docs/requirements/`, `docs/product-vision-planning/` or
   `docs/implementation-plan/`, or in a test file that names one of the request's TOR IDs (Add mode: one of the entries' test files), stop,
   name those files and ask the user to commit or stash them first. Other uncommitted changes stay
   as they are (a new branch carries them, and this skill stages only its own files, by path).
2. **TOR-ID, Reword Batch or Add mode, on `develop`, `main`, or `master`:** this change has a
   branch of its own, so create it instead of stopping — `docs/amend-<tor-id-lowercased>` for
   TOR-ID mode, `docs/reword-<stamp>` for a Reword Batch, `docs/add-<stamp>` for Add mode
   (`<stamp>` = `date +%Y-%m-%d-%H-%M`, taken once; the Draft and the Apply each get their own). A Reword Batch **Apply** whose review list is
   not on the base (it was left on its Draft branch, or its pull request is not merged) runs on
   that list's branch instead: check it out and continue at Step 1. If `git rev-parse
   --abbrev-ref @{u} 2>/dev/null` succeeds (the branch tracks a remote), run `git pull
   --ff-only`; then run `git checkout -b <that branch>` and continue at Step 1. If that branch already exists: merged into the base (`git merge-base
   --is-ancestor`) → `git branch -D` it and create it again; unmerged → ask via `AskUserQuestion`
   `["Continue on the existing branch", "Stop"]`.
3. Otherwise, if `<current-branch>` is `develop`, `main`, or `master` — stop immediately:

   > `capture-requirements` modifies the requirements baseline (feature files, tracing sidecars).
   > These changes must travel through a `docs/{task-short-name}` branch so the merge event
   > serves as the approval gate. Run `/peak-workflow:discover` first — it will create the
   > `docs/` branch and chain into here. Or create the branch manually:
   > ```bash
   > git checkout -b docs/{task-short-name}
   > ```

4. If `<current-branch>` does **not** start with `docs/` (and is not develop/main/master) —
   warn the user but allow continuation:
   > Current branch (`<current-branch>`) is not a `docs/` branch. Proceeding will mix
   > requirements changes with other work on this branch.

   Use `AskUserQuestion`:
   - Question: `"Current branch is not a docs/ branch. Continue anyway, or stop to create one?"`
   - Options: `["Continue on this branch", "Stop — I'll create a docs/ branch first"]`

   If the user chooses Stop, end here.

5. If `<current-branch>` starts with `docs/` — continue. No action needed.

---

## Step 1: Load Context

0. **Sign-in projects.** If `CLAUDE.md`'s `**Product shape:**` block records
   `**Access rule:** owner-or-permitted-role` (named provider or deferred), write, and require, the
   access TORs: a person sees only the records they own or their role grants (including never
   seeing another person's identity inside a shared count or summary), an unauthenticated
   request is rejected, and each declared role can do exactly what `CLAUDE.md` says it may.
   - **Named provider:** write the provider round-trip TOR (signing in through the named provider
     lands the person in the product with their role). Automated tests sign in through the
     email-and-password test helper; tag the round-trip TOR `# Verification: operator-observed`
     (item 0c) so `wrapup-epic` asks for the observation instead of failing it.
   - **Deferred** — Tech Stack records `Auth: local accounts now, org SSO deferred`: the identity
     provider is not built yet. Do **not** write TORs whose Then clause depends on it — SSO
     redirects, directory-sourced role claims, account provisioning or deprovisioning, MFA, or
     organization password policy. Those belong in the **Coverage Gaps (explicitly deferred)**
     section, named as waiting on the provider epic. Add one line under each role TOR noting that
     the role is assigned in the product's own accounts until the provider epic maps it from the
     directory.

0b. **Safety (Embedded, or any product that switches physical equipment on or off).** Read the
   ConOps **What Must Never Happen** section `/peak-workflow:discover` writes for these products.
   Each hazard there becomes at least one TOR under a literal `# Safety` section banner, written as
   the safe outcome the product guarantees — *"The controller shall de-energize the heater relay
   within 2 seconds when the thermocouple reading is lost"*. Write the Given at the observable
   level (`Given the thermocouple reading is lost`), never naming the injection mechanism — the
   skeleton's hardware fault fixture or debug-build fault command decides how. Place the banner
   in the feature file of the capability that drives the output, directly after any baseline
   banners and before domain TORs. A hazard with no number the user gave (a limit, a time) gets
   the TOR anyway: at the 3A.1b grouping gate, ask for the value in plain words and offer a
   conservative default — never drop the TOR. If the section is missing on such a product, warn
   at 3A.1b and list the gap under Coverage Gaps. Safety TORs are never deferrable in
   `start-epic` or `wrapup-epic`, so every one must be something this product's own software can
   do and a test can check: a row marked `Assumption — hardware, outside the software` (a thermal
   fuse, a limit switch) is **not** a TOR — when the row is marked `— confirmed by the owner`, list
   it under Coverage Gaps as `hardware safeguard — outside the software, confirmed by the owner`;
   when it is marked `— NOT present` or carries no confirmation, stop and send the user back to
   `/peak-workflow:discover`. For a confirmed row, where the software
   can detect the failure the hardware guards against, write that detection as the TOR instead
   (*"The controller shall raise an alarm and keep the relay de-energized when the temperature
   keeps rising while the relay is commanded off"*). Each Safety TOR needs an automated check of
   its command and timing through the hardware-in-the-loop harness; tag it operator-observed
   (0c) only for the physical part a harness cannot sense.

0c. **Operator-observed TORs.** Tag a scenario with the comment line
   `# Verification: operator-observed` directly under its `Scenario:` line when no automated check
   can observe its Then — a named provider's real sign-in round-trip, a relay clicking, a display
   or indicator on a device. Automated tests still cover everything they can; the tag routes only
   the unobservable part to a person in `wrapup-epic`.

0d. **Faked boundaries.** Automated tests drive the real product and fake only the boundaries
   the **Doubles** bullet of `start-epic`'s PLAN_TEMPLATE.md, "Requirements-based tests", allows. For each boundary the ConOps or `CLAUDE.md` implies such a test
   will fake, write one TOR for the real thing: the product working against the live provider,
   tenant, service, dialog, or board — *"The product shall deliver the invitation email through
   the configured mail provider"*. Tag it `# Verification: operator-observed` (0c) when no
   automated check can reach the real boundary (a real tenant, a paid service, a native dialog);
   hardware boundaries are checked through the HIL harness. This generalizes item 0's provider
   round-trip and 0c's observed tag to every faked boundary. The real-thing TOR states only the
   delivery or round-trip through the real boundary; it never restates the functional TOR that
   says what is delivered (the digest's content, who receives it) — that one is verified with the
   boundary faked. A time-driven trigger (a digest at 08:00) is exercised through the project's
   own run-now entry, so the operator's checklist (`tests/manual/<TOR>.md`, 0c) never waits for
   the clock. Skip a boundary that already has such a TOR — a TOR verified with the double (the
   Desktop conventions file-dialog baseline TOR, say) is the functional one, not the real-thing
   one. Each OS-native dialog the tests double (Open Folder, Save) gets its own real-thing TOR.

0e. **Backup (static SPA).** When `CLAUDE.md`'s Tech Stack names `bun-static-spa-stack.md`, the
   browser's own storage is the only copy of the user's data, and the sheet makes JSON export and
   import the walking skeleton's job. Write one TOR for that round-trip — *"The application shall
   restore every saved record from a backup file it exported"* — unless one exists, so the
   skeleton's backup E2E test has a TOR to cite.

**TOR-ID mode** (the request above starts with a TOR ID — Step 2) amends one existing
requirement and derives nothing new: skip item 1's two missing-section questions (no baseline TORs
are derived), and read the vision and ConOps in items 2–3 only as context for L3 and the
vision/ConOps rewrite in 3C — a missing or thin one is not a stop. If any stop ends this mode
before a file changed and Step 0 created the branch, run `git checkout <base>` and
`git branch -D docs/amend-<tor-id-lowercased>`.

**Add mode** (Step 3E) is read the same way: it skips items 0–0e, item 1's missing-section
questions and the baselines, reads `CLAUDE.md` for the test command and `**Test directories:**`,
and reads the vision and ConOps only where an entry's behavior is unclear — a missing or thin one
is not a stop. A stop that ends it
before a file changed removes its `docs/add-<stamp>` branch as TOR-ID mode's cleanup does.

**Reword Batch mode** (Step 3D) is read the same way, and the same cleanup applies to its
`docs/reword-<stamp>` branch when a stop (Step 3D Draft item 1's open-list stop, say) ends it before
a file changed: it derives nothing, so it skips items 0–0e,
item 1's missing-section questions and the Tool Hygiene and UX baselines; it reads `CLAUDE.md` for
the test command and the `**Test directories:**` line, and the vision and ConOps only where an
entry's requirement is unclear. A missing or thin vision or ConOps is not a stop.

1. Read `CLAUDE.md` at the repo root. Capture: project name, tech stack, any custom
   `docs/requirements/` path override (default is `docs/requirements/`). Do not re-read if
   already in context. Specifically capture, if present:
   - **`Tool Hygiene & Operability` section** — Project type and the active (non-`N/A`)
     mechanism declarations. These drive the baseline TORs in Step 3A.2.1. Record the
     Project type; if the section is absent, infer it from the Tech Stack section
     (Electron / Tauri → Desktop app; web framework or "frontend" → Web app; otherwise treat the
     project as non-UI — CLI tool, Service, Library, or Embedded — and set
     `ux_baseline_section_present = false` silently).
   - **`UX Baseline` section** — Presence, the **Design system** declaration (a declaration
     for the walking skeleton, not a TOR), and the active (non-`N/A`) TOR lines. These drive
     the baseline UX TORs in Step 3A.2.2. Set `ux_baseline_section_present = true` when the
     section exists.
   - **`Security Baseline` section** — Note its presence. Security Baseline items are NOT
     derived as TORs (they are negative invariants); they are passed forward to `/start-epic`
     and `/wrapup-epic` via CLAUDE.md, which is auto-loaded on every session.

   If the `Tool Hygiene & Operability` section is missing, warn but allow continuation
   (the project may pre-date this convention or be opting out):
   > `Tool Hygiene & Operability` section not found in `CLAUDE.md`. Baseline tool-hygiene
   > TORs (version exposure, log startup stamping, logging convention, exit codes,
   > stdout/stderr discipline, error-message standards) will NOT be derived. To enable
   > baseline TORs, run `/peak-workflow:setup` to add the section, then re-run
   > `/peak-workflow:capture-requirements`. Continuing without baseline TORs.

   Use `AskUserQuestion`:
   - Question: `"Tool Hygiene & Operability section is missing from CLAUDE.md — continue without baseline TORs, or stop to run /setup first?"`
   - Options: `["Continue without baseline TORs", "Stop — I'll run /peak-workflow:setup first"]`

   If the user chooses Stop, end here. Otherwise, set an internal flag
   `tool_hygiene_section_present = false` and proceed; Step 3A.2.1 will be skipped.

   If the `UX Baseline` section is missing **and** the Project type is a UI type (Web app,
   Desktop app, or Hybrid with a UI), warn but allow continuation. For CLI / Service / Library /
   Embedded projects set `ux_baseline_section_present = false` silently — the section does not apply.
   > `UX Baseline` section not found in `CLAUDE.md`. Baseline UX TORs (screen states,
   > keyboard & focus, forms, destructive actions, progress feedback, layout floor, contrast,
   > reduced motion, navigation, desktop conventions) will NOT be derived. To enable them,
   > run `/peak-workflow:setup` to add the section, then re-run
   > `/peak-workflow:capture-requirements`. Continuing without baseline UX TORs.

   Use `AskUserQuestion`:
   - Question: `"UX Baseline section is missing from CLAUDE.md — continue without baseline UX TORs, or stop to run /setup first?"`
   - Options: `["Continue without baseline UX TORs", "Stop — I'll run /peak-workflow:setup first"]`

   If the user chooses Stop, end here. Otherwise, set `ux_baseline_section_present = false`
   and proceed; Step 3A.2.2 will be skipped.
2. Read `docs/product-vision-planning/product-vision.md`. If missing or skeleton (no
   substantive `## 2. Problem Statement` content), stop:
   > Run `/peak-workflow:discover` first to produce the product vision document.
3. Read `docs/product-vision-planning/concept-of-operations.md`. If missing or skeleton, stop
   with the same message.
3a. Read `docs/product-vision-planning/ux/screens.md` if it exists (written by
    `/peak-workflow:mockup` on UI projects). Capture every screen's `S-NN` ID, name, primary
    actions with their control text, and its four states (or `n/a — not data-bearing`). Set
    `screens_present = true`; Steps 3A.2, 3A.2.2, 4, and 5 use it. If absent, set it `false`
    silently — CLI / Service / Library / Embedded projects never have one.
4. Glob `docs/requirements/*.feature.md`. For each file found, capture:
   - The feature number `{NN}` from the filename prefix (e.g., `01` from `01-cli.feature.md`)
   - All existing TOR IDs (parse every `Scenario: [TOR-NN-XXXXXXX]` line)
   - The highest existing feature number (to determine the next available `{NN}`)
5. Glob `docs/requirements/*.feature.tracing.json`. Note which feature files already have
   tracing sidecars.
6. **Base branch.** `<base>` = the first of `develop`, `main`, `master` that exists
   (`git rev-parse --verify --quiet <name>`). Step 4 checks the branch against it, and a
   requirement counts as **merged** when it is on `<base>` (L1).
7. **Change Records.** List `docs/requirements/changes/*.toml` (the folder may not exist yet).
   Records are history: never edit one that is already on `<base>`.

Report the detected state:
```
Requirements baseline state:
- Existing feature files: [N]
- Highest feature number: [NN] (next available: [NN+1])
- Existing TOR IDs: [count]
- Tracing sidecars present: [count]
- Change Records: [count]
- Base branch: [<base>]
- UX screens.md: [none / N screens, S-01–S-NN]
```

---

## Step 2: Detect Greenfield vs Brownfield

**Reword Batch mode** = the request starts `reword-batch` (or `Reword over-specified
requirements`, a doctor plan step). Proceed to Step 3D; skip the changelog lookup below.

**Add mode** = the request above starts `Add requirements` and ends `(plan <path>, step <id>)`:
a doctor plan step that adds requirements the plan found missing (an orphan test whose behavior
the owner chose to promise). Proceed to Step 3E; skip the changelog lookup below.

**TOR-ID mode** = the request above starts with one or more IDs matching
`TOR-\d{2}-[A-Za-z0-9]{7}`. The rest is the change description (may be empty) — first strip a
trailing `(plan <path>, step <id>)`: it makes the run a doctor **plan step**, which follows the
Plan-step protocol of `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` and ends as
Step 7 says. Several IDs are
allowed only for one decision applied to all of them — retiring them for one reason — and make
one record with one `[[changes]]` entry each. Proceed to Step 3C; skip the changelog lookup below.

**Greenfield** = zero existing `.feature.md` files. Proceed to Step 3A.

**Brownfield** = at least one `.feature.md` exists. Proceed to Step 3B.

Look for an unprocessed discovery changelog:
```bash
find docs/product-vision-planning/changelogs -name 'discovery-changelog-*.md' 2>/dev/null
```

Report detection:
```
Mode: [Greenfield / Brownfield / TOR-ID (<TOR-ID(s)>) / Reword Batch (<N> requirements) / Add (<N> requirements)]
Unprocessed discovery changelog: [filename or "none found"]
```

---

## Lifecycle Rules (used by Steps 3A, 3B, 3C, and 4)

Every rule here is stated once; the steps below point at it by number. The helper is always
called as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle`
below). A `tor-lifecycle` exit 2 or 3 is a data or install problem: print its output and stop.

### L1: Where the rule starts

A requirement is **merged** when `tor-lifecycle text <TOR> --rev <base>` prints it (exit 0). A
requirement that is not merged (created on this branch) is edited or deleted freely, with no
record. Once merged, every edit or deletion goes through the decision test (L3) and leaves a
Change Record (L5) — there is no fast path for a merged requirement that nobody has built or
tested yet. The feature file shows only present truth: `FEATURE_TEMPLATE.md` "Lifecycle Rules"
lists what may and may not appear in it.

### L2: Fingerprints

A requirement's fingerprint is a short hash of its Scenario title and steps. Changing case,
punctuation, spacing, blank lines, or comment lines (other than the `# Verification:` tag) leaves
it unchanged; changing any word or number changes it. `tor_lifecycle.py` is the **only**
implementation of these rules: always read fingerprints from `tor-lifecycle fingerprint` or
`tor-lifecycle text <TOR> [--rev <ref> | --verified] --json`, never compute or reason one out by
hand.

### L3: The decision test (one merged requirement, old text vs new text)

1. **Same fingerprint?** Write the new block to a scratch file outside the repository (the real
   file changes only after the gate), then compare `tor-lifecycle fingerprint <scratch file>`
   with the old fingerprint. Equal → only case, punctuation, or spacing changed: record nothing.
2. **Two-implementations test.** Is there a plausible implementation that passes a faithful test
   of the old Given/When/Then and fails the new one, or the reverse? Any added, removed, or
   changed actor, precondition, input, action, outcome, number, limit, status code, literal
   string, or scope word ("all", "only", "never", "at most", "exactly") is a yes. Yes → **meaning
   change**.
3. **Test-impact check.** List the **citing tests** — every test and checklist naming the TOR:
   `git grep -n -w <TOR> -- <dirs>`, where `<dirs>` are the `**Test directories:**` of `CLAUDE.md`
   plus `tests/manual`, `tests/hil` and `tests/host` where they exist (never the whole repository:
   run logs such as `.autopilot/` name TORs too). Would any
   need a different arrange, act, or assert? Yes → **meaning change**. **No citing tests at all
   is also a meaning change** — a reword must be proven by running them.

Only when 2 and 3 are both no is the edit **reword-eligible**. When unsure, it is a meaning
change: a wrong "meaning change" costs one ID swap, a wrong "reword" is a false Verified.

4. **Narrowing?** (only when step 2 said yes) The edit is **narrowing-eligible** — a reword that
   keeps the ID — when all of these hold:
   - **Nothing added.** Every Given, When and Then clause of the new block is in the old block,
     the same, or more general only in how it is reached or in a literal replaced by what it
     means: a clause removed (a procedure, an unpromised count, order or timing, a second promise
     another TOR owns, quoted copy), or a literal replaced by what it means (`contains "No
     projects yet"` → `says the user has no projects`). No outcome added or changed, no scope word
     made stricter, no number tightened, and the title promises no more than before. *The set of
     things a clause covers (screens, tables, dialogs, files, kinds of input value, platforms,
     kinds of use, actors) never grows beyond what the citing tests already check; the means of
     doing the action is the one thing that may change, under the next bullet. Wording is not a
     covered set: a literal replaced by what it means adds no member.*
   - **A generalised When — one switch.** A change of **means** only: a Given or When whose
     key-by-key procedure is replaced by the domain action it performs (`presses Escape` →
     `closes the palette`; `with Tab and Shift+Tab only` → `with the keyboard alone`), by the same
     actor, doing the same action, on the same things. Any way of doing it now counts, while the
     test still does it one way. The project decides this once, in `docs/.peak-workflow.toml`
     `[lifecycle] generalised_when`: `"narrowing"` (the default when absent) — it counts as
     narrowing while each citing test still performs that action one concrete way;
     `"supersede"` — it is a meaning change (keep the procedure, or supersede). Name the case in
     every review list and record (`generalised When: <old> → <new>`), whichever the setting.
   - **A widened set is never a generalised When.** A Given, When or Then whose covered set gains a
     member (`three tables` → `any of its tables`; app use → app or Terminal use; one screen → every
     screen showing the status) is a meaning change, whatever the title promises and whatever the
     `generalised_when` setting — unless the test below clears every new member. The test: for each
     generalised clause, list what the old one covered and what the new one covers. Every new member
     must already be checked by a citing test, or be the same action on the same things done
     another way — another input or invocation of the same control or screen (which makes it no
     new member). A different product surface (CLI against GUI), platform, kind of use or actor is
     always a new member; another input device or control for the same action is not. A member that is neither checked nor the same action makes the change not narrowing.
     The test applies to things (screens, tables, platforms, actors, kinds of value), not to
     wording.
   - **The tests still check it.** Every citing test passes **unchanged** at the commit the record
     names (L5 choice 2). No citing tests → not eligible.
   - **Not `# Safety`.** A Safety requirement that says less is decided as a supersede.

   Why the ID can stay: the tests that verified the old text check a superset of the new text,
   so Verified stays true. Adding or changing an outcome is never narrowing, and neither is a When or Then
   whose covered set grows past what the citing tests check. A `bundled` block
   whose second promise is real behavior of its own is narrowed only together with moving that
   promise to a new requirement (L5 choice 2, **Split**).

### L4: Re-litigation check (before adding any requirement)

Before writing a new requirement — greenfield, brownfield, add-alongside, or a supersede
successor — run `tor-lifecycle search -- <2–4 key nouns or quoted phrases of the capability>`.
Exit 0 = no earlier decision; continue. Exit 1 prints the matching records. For each hit that is
really the same idea, ask with `AskUserQuestion` (a hit on the record that created the
requirement being superseded or reworded — its own lineage — is not a re-proposal; skip it):
- Question: `"<capability> was <retired / superseded / recorded as pending / upheld> in <CR-ID> (<date>): <reason, one line>. Reintroduce it anyway?"`
- Options: `["Reintroduce — new requirement, new ID", "Drop it — the earlier decision stands"]`

On Reintroduce, the new requirement gets a **new ID** (never the old one) and its tracing entry's
`rationale` reads `Reintroduces the idea <kind> in <CR-ID>: <why now>`. On Drop, leave it out and
list it under the summary's Coverage Gaps as `dropped — <CR-ID> stands`. A hit on a `pending`
record printed `pending (closed by CR-…)` is settled — the closing record is the decision; ask
about that one. An open `pending` hit means the requirement is still live and known wrong: resolve it with Step 3C instead of
adding a second one — except when the pending record names the requirement being amended (Step 3B.2, Step 3C, or a
quick-fix, start-epic, or wrapup amendment of it): its settle question decides it; skip it. A hit on an `uphold` record means the requirement was disputed and kept as
written: a new requirement that contradicts it changes that decision — name the record in the
question.

### L5: The choices for a changed merged requirement

Each choice below that writes a record follows `CHANGE_RECORD_TEMPLATE.md` (file name, ID,
`approved_via = "docs-branch"`, `approved_by` from `git config user.name`) and is checked with
`tor-lifecycle validate <record file>` until it prints `ok` (with no record files at all, `validate` prints nothing and exits 0 — a pass). One record per decision; a record
that resolves or renews a `pending` record lists that record's ID in `refs`.

1. **Add alongside** — the existing requirement stays true as written; write the new behavior as a
   new requirement (L4, then 3A.2 rules and a fresh ID per 3A.3). No record.
2. **Reword** — only when L3 found the edit reword-eligible or narrowing-eligible. Edit the
   block in place, keeping its ID. First confirm `git status --porcelain` shows no change outside `docs/` (so `HEAD` is the
   code the tests run on), then run the citing tests (L3 step 3) with the test command
   `CLAUDE.md` lists, narrowed to the citing files where the runner allows — a name filter only
   when every citing test names the TOR in its title: a test that cites it by a `// Cites`
   comment above it runs with its whole file. All pass → write a `reword` record:
   `from` = the old fingerprint, `to` = the new one, `[evidence]` `commit` =
   `git rev-parse --short HEAD`, `result = "pass"`, `tests` = the citing test files, and an
   `equivalence` sentence. A **narrowing** reword also puts in its `[[changes]]` entry `removed`
   (each clause it removed or generalised, verbatim from the old block) and `text` (the old block,
   from `tor-lifecycle text <TOR> --rev <base>`), and its `equivalence` says why the citing tests
   check a superset of the new text. Any failure, or no citing tests → it is not a reword: offer choice 3.
   No test is edited, and no reverify is needed: the requirement stays Verified (reworded).
   **Split** (a `bundled` block whose second promise is behavior of its own): narrow the block as
   above, and write the second promise as a new requirement (choice 1, Add alongside: L4, a fresh
   ID). Only the tests of that part get the new ID — a `// Cites <new TOR>` comment above each,
   leaving their old cite — and the new requirement joins the old one's owning epic by
   Step 3E item 3's rule (the one definition of joining): a fresh sub-agent verifies it, then
   `tor-lifecycle mark <epic> --append <new> --pass <new>` (or `--fail`). With no owning epic it
   stays unassigned until `/add`'s adopt form gives it one (3E item 3 adds that step in a plan,
   and prints its command outside one); outside a plan, an Implemented epic's follow-up is
   printed, not written (3E item 3). A second promise that repeats another TOR is simply removed: that
   is narrowing alone.
3. **Supersede** — a meaning change. Generate a new ID in the **same feature number** (3A.3) and
   write the new block **in place of** the old one, at the same position (a split writes several
   blocks there). Write a `supersede` record with the old block's `text` and `fingerprint` and the
   `successors`. In the same change, swap the old ID for its successor(s) in every **Not Started,
   In Progress, or Paused** epic: its spec's Requirements Anchors row (the ID, and the title
   column when the table has one) and its sidecar's `requirements:` line. **Never edit a Complete or Implemented epic's spec or sidecar** — it keeps
   the old ID it truthfully verified. Delete the old tracing entry, copying its sources into the
   record's `traced_to`; the sub-agent traces the
   successor (3B.4). A successor no open epic took is **unassigned**: Step 7 offers `/add` for it.
   Tests and source citing the old ID (`tor-lifecycle sweep <old ID>`) stay as they are on this
   branch — the successor's epic retargets them; list each in the summary as a follow-up.
   **The mechanics in one call:** run L4's `search` for the successor first — it reads every
   record and exits 2 on a header-only one — then write the record's header, the successor's block
   to a scratch file, and run `tor-lifecycle supersede <old> <block file> --record <record> --rev <base>`: it puts
   the block in place, appends the `[[changes]]` entry (old text, fingerprint, `traced_to`) and
   swaps the tracing entry in place (same `traces_to`, a `Supersedes …` rationale; it counts the
   old paraphrases the 3B.4 sub-agent then rewrites for the new block). `--retarget` also swaps
   the ID in tests and source and renames a `tests/manual/<old>.md` checklist — for `quick-fix`,
   whose branch retargets them; this skill leaves them to the successor's epic.
4. **Retire** — the behavior is withdrawn with no successor. Delete the block and its tracing
   entry, copying the entry's sources into the record's `traced_to`. Write a `retire` record:
   `removal` is one value for the whole record, and says what happens to the code:
   - `"code"` — the product still does what the requirement states and should stop: a removal
     epic takes that code out (an Implemented or Complete epic built it, or source cites it —
     `git grep -l -w <TOR> -- . ':!docs/' ':!.autopilot/'` outside the test directories).
   - `"tests"` — nothing in the product changes: the requirement is about the project's tooling
     (3A.2), or the code an epic built for it stays because the project keeps it as a convention
     (`CLAUDE.md` records it; say which code stays and why in the record's `reason`). For a
     tooling requirement, the code is the tooling: `"tests"` when the tooling stays, even when a
     Complete epic built it; `"code"` only when the tooling itself should go. No removal
     epic; `/peak-workflow:quick-fix Clear the citations of <TOR(s)> retired by <CR-ID>` removes the
     cites (a test left citing no live TOR is then an orphan, or a convention check the owner
     keeps). "Only tests cite it" is not enough on its own: when a Complete epic built the
     behavior, decide whether that code stays (`"tests"`) or goes (`"code"`).
   - `"none"` — nothing was ever built for it.

   Several requirements withdrawn by one decision are one record with one `[[changes]]` entry
   each — one record per `removal` value when they differ. Remove the ID
   from every Not Started, In Progress, or Paused epic's anchors table and `requirements:` line
   (never a Complete or Implemented epic's). Retiring every Scenario in a file is one record
   listing them all; delete the feature file and its tracing sidecar — the feature number stays
   reserved. A `removal = "code"` record needs a removal epic: Step 7 offers `/add` for it. Tests
   and source citing the retired ID are that epic's to delete; list them in the summary.

   **An Implemented owner** (choices 3 and 4): the epic is waiting for wrapup, which replaces a
   superseded anchor or drops a retired one. Say so. When the change would leave that epic with
   **no live anchor** (every ID it lists retired, or superseded by successors another epic owns),
   do not apply it: stop that requirement with `Epic <id> (<slug>) — <Name> is Implemented and
   <TOR> is all it delivers — wrap it up first with /peak-workflow:wrapup-epic <id>; once it is
   Complete, retire <TOR> again and plan its removal epic.` Wrapup could not complete an epic left
   with nothing to verify. Check this before asking: when the input withdraws the capability (a
   `Removed` row, or a TOR-ID request that does), print the stop instead of the L5 question.
5. **Record as pending** — known to be wrong, but the right wording is not settled. The feature
   file is **not** touched. Write a `pending` record: `fingerprint` = the current one, `owner` =
   `git config user.name`. If `gh` is available and the repository is on GitHub, ask once whether
   to open a tracking issue first; on yes, run `gh issue create` and put its URL in `tracker`.
   **Never offer this for a requirement under a `# Safety` banner** — a known-wrong Safety
   requirement is resolved on this branch with choice 2, 3, 4, or 6.
6. **Uphold** — only for a Disputed requirement (an open `pending` record): the owner decides it
   stands as written. The feature file and tracing sidecar are **not** touched. Write an `uphold`
   record: `refs` = the open pending record's ID (the latest renewal), `fingerprint` = the current
   one (`tor-lifecycle fingerprint <feature file>`), `reason` = why it stands (with no
   description, ask in one line: `Why does <TOR> stand as written? (one sentence — it becomes the
   record's reason)`), `keywords` from the pending record plus the reason. The dispute closes; the requirement returns to its underlying
   state — an uphold verifies nothing, so a Verification failed or Changed since verified
   requirement still needs its code fixed or a reverify.

Ask one `AskUserQuestion` per changed requirement (batch up to four questions per call), with the
recommended choice first. Which choices appear depends on what the input says and on L3 —
`AskUserQuestion` shows at most four:

| Input | L3 result | Options (recommended first) |
|---|---|---|
| The requirement's text should change | reword-eligible | Reword, Supersede, Add alongside, Record as pending |
| The requirement's text should change | narrowing-eligible | Reword (narrowing, same ID), Supersede, Split (bundled only), Record as pending |
| The requirement's text should change | meaning change | Supersede, Add alongside, Retire, Record as pending |
| The capability is withdrawn (`Removed` row) | — | Retire, Supersede, Record as pending, Keep unchanged |
| A new capability extends the requirement's scope | — | Add alongside, Supersede, Record as pending |
| A change is raised but not decided (`Pending` row) | — | Record as pending, Supersede, Add alongside |

Question: `"<TOR-ID> — <title>: <what the input changes, one line>. How should it change?"`.
Each option's description says what it does, in plain words (`references/plain-words.md`): Reword —
`edit the text in <feature file>, same ID; the tests that name it must pass unchanged`;
Supersede — `a new requirement with a new ID replaces it; <n> tests and the docs naming the old ID
move to the new one, and it is checked again`; Split — `same ID for the main promise; the second
promise becomes a new requirement, and only its <n> tests name it`; Add alongside — `this one
stays; a new requirement is added`; Retire — `withdrawn for good; its tests (and code) go
afterwards`; Record as pending — `nothing changes yet; a note records that it is wrong`.
Drop `Record as pending` for a Safety requirement; for an undecided change to one (the `Pending`
row), offer `Keep unchanged` in its place and say *"<TOR> is a Safety requirement and cannot be
recorded as pending — decide it on this branch, or keep it unchanged."* `Keep unchanged` (Removed rows, and the Safety `Pending` row) writes nothing; in TOR-ID mode print
`Outcome: Kept unchanged — no record`, run `git checkout <base>` and `git branch -D` the branch Step 0
created, and end (skip Step 7). On a Removed row it is for a
requirement the removal does not actually touch; name it in the summary with the reason.

**A requirement that quotes UI copy, or carries another over-specified detail** (procedure, over-constrained, bundled — written before 3A.2a, or by hand): write the new block in the
outcome form (3A.2a) — lifting every quoted copy or label in the block, not only the changed
text, and every procedure, over-constrained, or bundled detail in it too. Run L3 on it: a lift
usually only removes detail or changes how it is reached, so when it is **narrowing-eligible** recommend **Reword
(narrowing, same ID)** and say *"same ID, no test's checks change, no reverify; later changes to this
text need no record."* Otherwise recommend **Supersede** and say *"one new ID now; later changes
to this text need none."* A supersede that removes a `procedure`, `over-constrained`, or
`bundled` detail is never handed to quick-fix (it changes what the verification asks, not only
its wording). A `bundled` block's second promise is removed when it repeats another TOR, and
moved to a requirement of its own (**Split**) or dropped only on the owner's answer; without one,
the new block keeps the title's promise and drops the rest, and the summary names what was
dropped. Many such requirements at once (a doctor plan) go through **Step 3D: Reword Batch**,
not one run each. Then name what still
quotes copy on the same screen: `Other requirements on <S-NN> that quote copy: <IDs>` (or
`none`). The new text goes into `ux/screens.md` and the wireframe in the same change. When the lift is a supersede, the
owning epic is **Complete**, the requirement is not under `# Safety` (quick-fix never amends
one), the lift removes only copy, a label or layout (never a `procedure`, `over-constrained` or
`bundled` detail), and the code already does what the outcome form says, put
`Hand to quick-fix` first in the L5 question, in place of `Add alongside`: quick-fix appends the
successor to that epic and reverifies it on the same branch, where this skill would leave the
successor unassigned and need an `/add` epic only to retarget tests. On **Hand to quick-fix**,
write nothing for that requirement and print `/peak-workflow:quick-fix <request> — amends
<TOR-ID>, <every other requirement whose block quotes the changed text> (owner-approved)` (find
them with `git grep -n -F '<old text>' -- 'docs/requirements/*.feature.md'`). The owner approved
only `<TOR-ID>` here; quick-fix asks about every listed requirement before changing any. In TOR-ID mode that ends the run: if Step 0 created the branch
and nothing else is on it, run `git checkout <base>` and `git branch -D` it, and skip Step 7. In a
brownfield run, list the command in the summary's Next Step.

---

## Step 3A: Greenfield — Full Derivation

**Adopt the following persona for the entirety of this step:**

> You are a seasoned product manager with 20+ years of experience shipping software that real
> human users depend on. You think holistically — not just about functional behavior, but about
> user emotional journey, stakeholder expectations, target audience nuance, accessibility, and
> how different user personas experience the system differently. You write requirements that
> capture not just what the system does, but the user's emotional contract with the software:
> what the user expects to feel, and what failing to meet that expectation would cost.

### 3A.1: Functional Decomposition

Read all of ConOps Section 5 (Operational Scenarios) and Section 7 (Functional Summary). Read
all of Product Vision Sections 5–8 (Goals, Scope, Scenarios). Group capabilities by
**functional area** — these become feature files. Common areas (adapt to the project):

- Command-line interface / invocation
- Authentication and access control
- Core domain (the primary subject matter of the product)
- Data management and persistence
- Reporting, export, and output
- Administration and configuration
- External integrations and interfaces
- Background services and jobs

Feature files seed epics one-to-one in `/plan-project`, so keep each area **capability-shaped**
(something a user does — "supplier scorecards", "export") rather than layer-shaped ("database",
"API", "UI"). A layer-shaped feature file produces an epic that cannot satisfy its own Then
clauses.

For each functional area:
- Assign a sequential **2-digit zero-padded feature number** starting at `01`, incrementing by 1.
- Numbers are **stable and append-only** — once assigned, a feature number never changes.
- Derive a **kebab-case short name** for the area (e.g., `cli`, `auth`, `parts-management`).
- The feature file will be: `docs/requirements/{NN}-{short-name}.feature.md`

### 3A.1b: Grouping Review Gate

Before writing any files, present the proposed feature file structure and ask for confirmation.
This is the only opportunity to adjust grouping — once files are written and TOR IDs are
generated, renaming or merging files requires re-generating IDs.

Present:
```
## Proposed Feature File Grouping

| # | File | Functional Area | Estimated Requirements |
|---|------|-----------------|------------------------|
| 01 | docs/requirements/01-<name>.feature.md | <area> | ~N |
| 02 | docs/requirements/02-<name>.feature.md | <area> | ~N |
| ... | ... | ... | ... |

Total: {N} feature files
[If tool_hygiene_section_present = true:]
Baseline tool-hygiene TORs: leading `# Tool Hygiene & Operability` section of
docs/requirements/01-<name>.feature.md
[If ux_baseline_section_present = true:]
Baseline UX TORs: `# UX Baseline` section of docs/requirements/01-<name>.feature.md,
immediately after the tool-hygiene block (say so if you want a dedicated
NN-ux-baseline.feature.md instead)
[If the ConOps names Open / Save / Import / Export and the Desktop conventions file-dialog
bullet in CLAUDE.md is N/A:]
Desktop conventions — file dialogs: the ConOps names <operation>, so the file-dialog TOR will
be derived anyway — flip the `N/A` bullet in CLAUDE.md's UX Baseline section to active.
```

Use `AskUserQuestion`:
- Question: `"Approve this feature file grouping, or tell me what to adjust (merge, split, rename, reorder)?"`
- Options: `["Approve — write the feature files", "Adjust — I'll describe the changes"]`

If the user chooses Adjust, incorporate their changes, re-present the updated grouping, and ask
again. Maximum 2 adjustment rounds — if still adjusting after round 2, apply the most recent
changes and proceed.

### 3A.2: Requirement Derivation

For each functional area, derive discrete "The {subject} shall …" requirements. Each
requirement must be:

- **Authored as a single Scenario where the title carries the full shall statement.** The
  Scenario title is the formal requirement; the Given/When/Then is the verification procedure
  that demonstrates it. There is no separate "Requirement:" or "Verification:" field — one
  Scenario, two roles. See `FEATURE_TEMPLATE.md` "Core Principle" for the full rationale.
- **Independently verifiable** — one Given/When/Then per requirement, testable in isolation.
- **About the product** — the subject of the shall statement is the product, and someone who
  uses, operates or installs it would notice if it stopped being true. Not requirements: how the
  tests run, test doubles and fixtures, lint and build output, the CI and release pipeline (what
  runs on a push or a tag), repository layout, the developer workflow — those are conventions and go in `CLAUDE.md` (its Verification & Quality Gates or
  Important Reminders). The boundary: "the installed app ignores test-only settings" is about the
  product and stays; "the tests use an isolated home folder" is not; what the installed package
  does (its installer, its updates) is about the product, how the release is built and published
  is not. When the one who would
  notice is an attacker or a checker, not a user — a Content Security Policy, an audit trail, an
  accessibility rule — ask it of them: an attacker who could now run injected script, an auditor
  who finds an entry missing. Those are about the product.
- **Observable from the outside** — black-box, testable without reading source code.
- **Traceable** — maps to at least one of: a ConOps scenario step, a PV section/goal, or a
  legitimate implicit user expectation surfaced by the PM persona.
- **Faked boundaries and the other Step 1 items** — also write the TORs Step 1 items 0, 0b, 0d
  and 0e require (a sign-in provider's round-trip, a hazard's Safety TOR, each faked boundary's
  real-thing TOR, a static SPA's backup round-trip); derivation from the ConOps alone does not reach them.
- **Not an idea already decided against** — run the re-litigation check (L4) once per
  functional area before writing its requirements.
- **At the outcome level** — exact only where the detail is the requirement (3A.2a). UI copy,
  control labels, and layout stay out of the TOR; so do click-by-click procedure, counts, order,
  or timings the title does not promise, and a second When/Then the title does not state.

One ConOps scenario step often yields **multiple requirements**:
- The positive/happy path
- The negative path (invalid input, unauthorized access, unavailable resource)
- Edge cases (boundary values, empty states, maximum limits)
- Error handling and user feedback (what the system communicates when things go wrong)
- Accessibility and usability expectations (where applicable)

When `screens_present = true`, Givens and Whens name screens exactly as the inventory does —
`the Orders List (S-01)` — never a paraphrase, so the wireframe, the ConOps step, and the TOR
agree on one name. Actions are named by what they do, not by their control's text (3A.2a). Each
data-bearing screen's empty and error states (from the inventory's `## States`) are explicit
negative-path requirements, one TOR each, asserting what the state tells the user and that it
offers the call-to-action or retry — the state's visible text stays in `ux/screens.md` — except
the reference screen(s), whose empty and error states are already the 3A.2.2 Screen states TORs.

### 3A.2a: Specify the Outcome, Not the Wording or the Procedure

A TOR is both the requirement and its acceptance test, so every detail written into it is fixed
until a Change Record replaces it — L3 counts a changed literal string as a meaning change. Ask
first of the whole requirement: would changing or dropping it change what the product does for
its user? When not, it is no requirement at all (3A.2, **About the product**). Then ask it of
each detail: put a detail in the TOR only when changing it would change what the product does for its user. Put the
rest in the design artifacts (`ux/screens.md`, wireframes) and the tests, where a
`/peak-workflow:quick-fix` can change it without a new ID.

| Exact in the TOR | Outcome in the TOR; the detail lives in `ux/screens.md`, the wireframe, and the tests |
|---|---|
| Business rules and their numbers — limits, thresholds, page sizes, retention | Visible copy — headings, empty- and error-state text, button and menu labels, tooltips, toasts |
| Safety limits and timings (`# Safety`) | Which control performs an action (button, menu item, link) and where it sits |
| Access rules — who may see or do what | Layout, field order, styling, icons |
| Machine-read interfaces — API paths and payload shape, status codes, exit codes, stdout a script parses, file formats | Human-read diagnostics — the wording of an error, hint, or log message (assert that it names the problem and the next action, not its words) |
| Measurable quality floors from `CLAUDE.md` — contrast ratios, viewport width, timing budgets | |
| Text an owner or regulation fixes — a legal notice, a mandated label; name the source in the tracing `rationale` | |
| Platform conventions `CLAUDE.md` declares — standard menu roles and placement (Help > About), accelerators, native dialogs | |
| Formats `CLAUDE.md`'s Tool Hygiene section declares — the version line, the log record format | |
| Screen names from the inventory, used as window title, H1, or navigation item (`Overview`) — as stable as the `S-NN` | Text taken from another product or document (a tagline, another tool's message) — assert that it is shown; the text lives in `ux/screens.md` |
| Display formats a person reads as a structure (`Epic / step`, a date or duration format) and the display label of a machine value (`Provisional` for `provisional`) | Human-read log lines — unless `CLAUDE.md`'s Tool Hygiene section declares the format, which makes it a declared format |
| Command names a person types (`/peak-workflow:status`, a CLI subcommand) | Grammar checks (`not "1 entries"`) — assert the outcome: "uses the singular for one" |
| | A marker the app derives for display (not a recorded value), and heading text other than the inventory's screen name |
| State plus one domain action — `When the user opens the Conversation (S-08) for that step and jumps to the end` | Procedure — keys, clicks, focus moves, or a control sequence (`moves focus with Tab and activates it with Enter`); the keyboard path is exact only when the title is about the keyboard |
| A count, order, or timing the title promises (`shows the last entry`, `within 2 s`) | Over-constrained assertions — a count, order, timing, or internal detail (which request was sent, how many parts) the title does not promise |
| One When/Then per scenario, unless the title promises the second | Bundled scenarios — a second When/Then, or a Then about behavior the title does not state; split it into its own TOR, or drop it |

How to write the outcome form:
- **Unquoted labels count too.** A title or step that names a control by its label without
  quotes ("with a Retry control") fixes the label just as a quote does: write "a control that
  retries the load".
- **Name the action, not the control.** `When the user creates a project`, `When the user starts
  to delete "Q3 Report"` — not `activates the "Create" button`. Screens are still named by
  `S-NN`: a screen is the user's place in the product and changes far less often than its copy.
- **Assert what the text means, not the text.** `Then the main content region should show an
  empty state saying the user has no projects` — not `should contain visible text "No projects
  yet"`. Assert on roles and structure where they carry the meaning (role `dialog`, focus on the
  cancel control, `aria-invalid`).
- **Test data is not copy.** A value the Given creates (`a project named "Q3 Report"`) may appear
  in the Then — the test controls it.
- **The tests carry the exact text.** `start-epic`'s plan asserts the exact copy from the
  screen's `ux/screens.md` row and States block and its wireframe, and finds controls by role and
  that exact name; `wrapup-epic` fails a test that paraphrases it. Changing that text later is a
  quick-fix: code, test, `ux/screens.md`, and wireframe together — no Change Record.
- **The action verb is domain vocabulary; the label may differ.** A TOR says "checks out the
  item" while the button reads "Borrow" — `ux/screens.md` maps each action to its control.
- **State plus one action.** A Given sets the state; the When is one domain action. A When that
  lists keys, clicks, focus moves, or a control sequence is a `procedure`: write the action
  ("jumps to the end"), and let the test choose the keys. Keep the keyboard path only when the
  title is about the keyboard ("The dialog shall be dismissable with Escape") — and then only
  the keys the title names; "reachable by keyboard" does not license "Tab then Enter".
- **Assert only what the title promises.** Every Then must follow from the title. A count, an
  order, a timing, or an internal detail (which requests were sent, how many parts) the title
  does not promise is `over-constrained`: drop it, or promote it to a title of its own if it
  matters.
- **One When/Then.** A scenario with a second When/Then, or a Then about a different behavior
  than the title states, is `bundled`; a size, count, order or internal detail of the promised
  behavior itself is `over-constrained`, not bundled. Split it into its own TOR (own title, own ID) or drop it.
- **A Then repeating another TOR's promise belongs to that TOR.** Do not restate it here.

Worked example — `TOR-10-IqaCBmf` ("The Conversation shall offer, on a long stream, a way to
jump to the end that shows the stream's last entry without the user loading the parts in
between"), one kind at a time:

| Kind | Bad | Good |
|---|---|---|
| `procedure` | `When the user opens the Conversation (S-08) for that step, chooses to show all entries, moves focus to the control that jumps to the end with Tab and activates it with Enter` | `When the user opens the Conversation (S-08) for that step and jumps to the end` |
| `over-constrained` | `Then the parts of the stream between the first part and the last should not have been sent, and no single response should carry the whole stream` — the title promises "without loading the parts in between", but not the response size, which is `TOR-10-QgkAPGs`'s promise | `Then the stream's last entry should be shown in view, and the parts in between should not have been loaded` |
| `bundled` | a second `When the user opens the Conversation (S-08) for "CSV import / build-1" … whose whole stream fits in one part` / `Then no control that jumps to the end should be offered` — a different promise under a title that states only the long-stream case | split into its own TOR: `The Conversation shall offer no way to jump to the end when the whole stream fits in one part` (or drop it) |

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
only `--version`, `--help`, `--verbose`, an invalid flag, or the equivalent endpoint or console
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
    Then a dialog with role "dialog" and aria-modal="true" should be visible asking to confirm deleting "Q3 Report"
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

### 3A.3: TOR ID Generation

For each requirement, generate a TOR ID using:

```bash
LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7
```

Format: `TOR-{NN}-{XXXXXXX}` where `{NN}` is the feature number and `{XXXXXXX}` is the
7-character random alphanumeric suffix.

**Validation rules:**
- If the 7-char string contains only digits, regenerate.
- Ensure uniqueness across all IDs generated in this run AND all existing TOR IDs collected
  in Step 1 item 4. Regenerate on collision.

Example valid IDs: `TOR-01-Afs657G`, `TOR-02-Xyz5678`, `TOR-01-Bcd2345`

### 3A.4: Write Feature Files

For each functional area, write `docs/requirements/{NN}-{short-name}.feature.md` following
the template at `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/FEATURE_TEMPLATE.md`.

Create the directory if it does not exist: `mkdir -p docs/requirements/`

### 3A.5: Invoke Haiku Sub-Agent for Traceability

After all feature files are written, invoke a Haiku sub-agent using the `Agent` tool with
`model: "haiku"`. Brief it with exactly this prompt (substitute actual file paths):

> Read every `.feature.md` file in `docs/requirements/`. For each, produce a corresponding
> `.feature.tracing.json` sidecar following the template at
> `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/TRACING_TEMPLATE.md`. The sidecar has
> exactly one entry per `Scenario:` in its feature file — trace only those IDs, never read
> `docs/requirements/changes/`, and never write a `title` field or a top-level `generated` key.
> Keep any existing `rationale` value exactly as it is and never write one yourself. For each TOR
> ID's scenario, find the most specific matching section in
> `docs/product-vision-planning/product-vision.md` and the most specific scenario step in
> `docs/product-vision-planning/concept-of-operations.md`. Write paraphrases in your own words
> — do not copy source text. Read the `Tool Hygiene & Operability` and `UX Baseline` sections
> of `CLAUDE.md`. Scenarios under the `# Tool Hygiene & Operability` banner or the
> `# UX Baseline` banner trace to `CLAUDE.md` — record them under `traces_to.claude_md`,
> citing `section` (`Tool Hygiene & Operability` or `UX Baseline`) and copying the bold label
> verbatim into `line` (for Desktop conventions, `Desktop conventions — <bullet>`); never
> record them as `orphan_requirement`. Scenarios under the `# Safety` banner trace to the ConOps
> §8 `What Must Never Happen` table — record them under `traces_to.conops` with `scenario: "§8"`,
> `step: null`, and the hazard row paraphrased; never as `orphan_requirement`. The requirements
> listed below as `<TOR ID> — <boundary name>` are real-thing TORs written for faked boundaries:
> record each under `traces_to.claude_md` with `section: "Faked boundaries"` and `line` the
> boundary name verbatim, in addition to any vision or ConOps trace; never as
> `orphan_requirement`. <list the `<TOR ID> — <boundary name>` pairs from Step 1 item 0d, or "none">
> <static SPA only:> `<TOR ID>` is the backup round-trip TOR (Step 1 item 0e): record it under
> `traces_to.claude_md` with `section: "Tech Stack"` and `line` `bun-static-spa-stack.md — backup`,
> plus any vision or ConOps trace; never as `orphan_requirement`. If no credible
> trace can be found for a requirement, record it under `coverage_gaps` with
> `gap_type: "orphan_requirement"`. Also enumerate ConOps scenario steps and PV goals not
> covered by any TOR ID and record those under `coverage_gaps` with
> `gap_type: "uncovered_source"` in the most relevant feature file's sidecar. Do NOT modify
> any `.feature.md` file: if one holds a `# Note:` block (other than the
> `# Note: reference screen(s)` line under `# UX Baseline`) or an AMENDED / REVISED /
> SUPERSEDED / MODIFIED / CHANGE-CONTROL marker, list it by file and line in your report. Do NOT
> commit. After processing all files, report one line per feature file: filename, TOR count,
> gap count — then any marker lines found.

If the sub-agent reports a note or marker line, move its content into the matching tracing
entry's `rationale` (or drop it if it is change history — that belongs in a Change Record) and
delete the line from the feature file.

Wait for the sub-agent to complete before proceeding to Step 4.

---

## Step 3B: Brownfield — Delta Derivation

Adopt the same seasoned-PM persona as 3A. Differences from greenfield:

### 3B.1: Source the Deltas

1. **Exactly one unprocessed changelog found:** Read it. Its inputs for 3B.2 are:
   - **"New Capabilities Identified"** — new requirements (add, after L4).
   - **"What Changed" `Modified` rows** — each names a vision/ConOps section whose meaning
     changed. Find the merged requirements that trace to it (tracing sidecars, then a read of
     the feature files) and run the decision test (L3) on each one whose text must change.
   - **"What Changed" `Removed` rows** — each withdrawn capability. Its requirements are retire
     candidates (L5 choice 4).
   - **"What Changed" `Pending` rows** — a capability that may change, undecided. Its
     requirements get the L5 question with Record as pending recommended.
   - A `Modified` row whose summary starts `Wording only:` changes terms, not behavior: its
     requirements usually test reword-eligible (L3).
   - **`## UX Changes` rows** (from `/peak-workflow:mockup`) — `Added` screens are new inputs;
     `Modified` and `Removed` screens list the TORs citing that `S-NN`, which go through the
     decision test (Modified) or are retire candidates (Removed).
   The "Priority Signal" section guides requirement priority. Record the changelog path for
   archival in Step 6. A changelog whose "New Capabilities Identified" reads "None — UX
   concretization only" (written by `/peak-workflow:mockup`) is still consumed and archived.

2. **Two or more unprocessed changelogs found:** STOP. Do not attempt to merge silently. Inform
   the user:
   > Found {N} unprocessed discovery changelogs:
   > {list filenames}
   >
   > Please reconcile — delete superseded ones or merge their "New Capabilities" sections into a
   > single file, then re-run.

3. **Zero unprocessed changelogs and the request above is non-empty:** Treat it as the
   change description (the brownfield delta).

4. **Zero unprocessed changelogs and the request above is empty:** Fall back to git-diff analysis
   on the vision/ConOps docs since the last commit touching `docs/requirements/`:
   ```bash
   git log --oneline -1 -- docs/requirements/ 2>/dev/null
   git diff HEAD -- docs/product-vision-planning/
   ```
   Extract changed or added sections as the delta.

### 3B.2: Map Against Existing Requirements

Read all existing `.feature.md` files. For each input from 3B.1:
- **Already covered by an existing TOR?** → Skip. Note: "already covered by `TOR-NN-XXXXXXX`".
- **Changes, withdraws, or extends a merged requirement?** (L1) → Draft the change, run the
  decision test (L3), and ask the L5 question for that requirement. Record the answer; apply it
  per L5 after the 3B.3b gate approves (the citing-test run for a reword happens then too). When
  the requirement is **Disputed** (an open `pending` record), also ask Step 3C step 3's settle
  question and follow its renewal rule.
  There is no silent defer: a change the user does not want to make now is **Record as
  pending**.
- **Changes a requirement created on this branch?** → Edit it freely (L1).
- **Genuinely new?** → Run the re-litigation check (L4), then add it as a new TOR requirement
  per 3A.2 rules.
- **A boundary the new work fakes in tests?** → Step 1 item 0d: add its real-thing TOR unless one
  exists (with items 0, 0b and 0e, the same as in 3A.2).

**UX Baseline added after the baseline (UI projects only).** If
`ux_baseline_section_present = true` and no existing TOR traces to any `UX Baseline` line
(the project added the section after its first requirements capture), treat every active
TOR line of the section as part of the delta: derive TORs per Step 3A.2.2 and append them per
3B.3 under a `# UX Baseline` section banner in the first feature file, or in a new
`NN-ux-baseline.feature.md` if the user prefers at the 3B.3b gate. Lines already covered by an
existing TOR are skipped.

### 3B.3: Assign IDs for New Requirements

- New requirements added to an **existing feature file**: keep that file's `{NN}`, generate
  fresh 7-char suffixes per 3A.3 rules.
- New **functional area** with no existing file: assign `{NN}` = (highest existing feature
  number + 1), create a new `.feature.md` file.
- Append new `Scenario:` blocks at the **bottom** of the relevant feature file, under a new
  section banner (`FEATURE_TEMPLATE.md` "Brownfield Append Note"). A supersede successor goes in
  its predecessor's place instead (L5 choice 3). Never reorder scenarios; change a merged one
  only through L5.
- Write every successor in the outcome form (3A.2a): lift the block's quoted copy, procedure,
  unpromised counts, order, timings, and internal details, not only the one that prompted the
  change.

### 3B.3b: Brownfield Grouping Review Gate

Before writing any files, show the planned changes and ask for confirmation. Feature numbers
are stable once assigned and a merged TOR ID changes only through a Change Record — a wrong
grouping decision is expensive to reverse.

Present:
```
## Planned Requirements Changes

[For each existing file being extended:]
- Append {N} new TOR IDs to `docs/requirements/{NN}-{name}.feature.md`

[For each new file being created:]
- Create `docs/requirements/{NN}-{name}.feature.md` with {N} new TOR IDs

[For each L5 answer from 3B.2:]
- {Reword / Supersede / Retire / Record as pending}: `TOR-NN-XXXXXXX` — {title} → {successor ID(s) / removal = code|tests|none / owner}
```

Use `AskUserQuestion`:
- Question: `"Approve this requirements grouping, or tell me what to adjust?"`
- Options: `["Approve — write the requirements", "Adjust — I'll describe the change"]`

If the user chooses Adjust, incorporate the change, re-present once, and proceed.
One adjustment round maximum.

### 3B.4: Invoke Haiku Sub-Agent

Before invoking it, delete the tracing entries of every requirement retired or superseded in
3B.2 yourself (their sources are already copied into the records). Then brief the sub-agent as
in 3A.5 (its faked-boundary list names only the real-thing TORs this run wrote), but instruct it to **update only the affected `.feature.tracing.json` files**, to record
`uncovered_source` gaps only for sources this run's inputs touch (older gaps are listed in the
summary, not written), and: add
entries for new and successor TOR IDs at the bottom of the `requirements` array, keep every
other existing entry unchanged, and drop `coverage_gaps` entries naming an ID that is no longer
in the feature file. A whole-file retirement has no sidecar left to update. Skip the sub-agent
when this run added no new or successor ID (only rewords, retires, or pending records).

---

## Step 3C: TOR-ID Mode — Amend One Requirement

The request = `<TOR-ID> [<TOR-ID> …] [description]`. This mode changes one requirement (or
retires several for one reason, each step below applied to every ID, one record for all): one that changed
since it was verified (Re-verification path 1), one edited without a record, one recorded as
pending, or one the description asks to change. It reads no changelog and writes no
greenfield files.

1. **Look it up.** Run `tor-lifecycle titles <TOR-ID>`.
   - Exit 1 (unknown) → stop: `"<TOR-ID> is not a requirement in this project."`
   - Superseded or retired → stop and print the line: the ID is history; amend its successor
     instead.

   In either stop, if Step 0 created the branch, run `git checkout <base>` and
   `git branch -D docs/amend-<tor-id-lowercased>`.
2. **Read its state.** Run `tor-lifecycle states --json` and take this ID's row, and
   `tor-lifecycle check --base <base> --json` and take the findings naming it. Print the title,
   state, owning epic, and those findings in plain words.
3. **Pick the case** (first match):

   | Case | When | Old text (for L3) | New text |
   |---|---|---|---|
   | **Correction nobody approved** | The row has `unapproved_change` (an autopilot provisional run took a session's proposed correction; `/peak-workflow:status` lists it under Left for Later) | `tor-lifecycle text <replaced TOR> --json` is not available for a replaced ID: read the old text from the record named in `unapproved_change.record` (`text` under `[[changes]]`) | The current block, plus the description's change if one is given |
   | **Changed since verified** | Finding D, or state `Changed since verified` | `tor-lifecycle text <TOR> --verified --json` | The current block, plus the description's change if one is given |
   | **Edited without a record** | Finding A | `tor-lifecycle text <TOR> --rev <merged_commit> --json` (the finding's `detail.merged_commit`) | Same as above |
   | **Disputed** | State `Disputed` (an open `pending` record) | The current block | The description's change, if any (step 4 asks first whether it stands) |
   | **Requested change** | Anything else, with a description | The current block | The description's change |

   For the first two cases the old text may be the right one — the vision, the ConOps, or the
   description still says what the verified (or merged) text said. Then the fix is **Restore**:
   write the old block back in place, same ID, no record (`check` accepts a requirement returned
   to its text as first merged, and its saved fingerprint matches again). When the description
   asks for exactly the old text (new text = old text), skip L3 and step 4's question: offer
   only `Restore the verified text` and `"Meaning unchanged — re-verify instead"`.

   **Correction nobody approved** is decided before anything else, whatever other case also
   matches. Show the owner both texts in full — "As it read" (the record's old `text`) and "As it
   reads now" (the current block) — and the record's `reason`, then ask via `AskUserQuestion`:
   `"<TOR> was corrected during an autopilot provisional run and nobody has approved the correction
   yet. Keep it?"` with `["Keep the correction", "Change it", "Leave it for now"]`.
   - **Keep the correction** → run `tor-lifecycle keep <TOR> --by "<git config user.name>"`
     (it writes the record that says a person kept it), `tor-lifecycle validate` until `ok`,
     commit both on this branch, and go to Step 5. The requirement text does not change. When a
     description was also given, continue with it as a **Requested change** instead of stopping.
   - **Change it** → ask what it should say (or use the description) and continue as a
     **Requested change**: the new record is theirs, and the requirement leaves the list.
   - **Leave it for now** → write nothing; delete the branch Step 0 created; say it stays under
     Left for Later.

   A requested change with no description: stop and ask for one
   (`/peak-workflow:capture-requirements <TOR-ID> <what should change>`). A requirement that is
   not merged (L1) is edited freely — apply the description and skip to Step 5.
   When a requirement in the first two cases also has an open `pending` record, drop `Record as
   pending` from step 4's options (it is already pending) and do not offer `Uphold` — an uphold
   keeps today's text, which would endorse the unrecorded edit. A Restore writes no record, so say
   the dispute stays open: once the restore merges, `/peak-workflow:capture-requirements <TOR>`
   reaches the Disputed case, where Uphold closes it. After a
   Supersede or Reword, ask `"Does this change settle <CR-ID> (<its title>)?"` —
   `["Yes — it settles it", "No — the dispute still stands"]`. Yes: the new record's `refs` lists
   the pending record's ID. No: the new record does not ref it; also write a renewed `pending`
   record on the requirement that now carries the dispute (the successor for a supersede, the same
   ID for a reword) that refs the open one, copies its title, keywords, owner, and `tracker`, and
   keeps its reason with `Carried to <successor> by <new CR-ID>.` appended.
4. **Decide.** For **Disputed**, ask the owner question below first and run L3 only after
   `Change it`. Otherwise run the decision test (L3) on old vs new, then ask the L5 question with the
   "The requirement's text should change" row — except for a **Requested change** whose
   description withdraws the capability (skip L3; use the `Removed` row, Retire recommended) or
   raises a change without deciding it ("not sure", "maybe", "ops wants"; skip L3; use the
   `Pending` row) — and, for the first two cases, with these four
   options instead: `Restore the verified text` (recommended when the vision, ConOps, or
   description matches the old text), `Supersede` (or `Reword` when L3 found it reword-eligible),
   `Record as pending`, and `"Meaning unchanged — re-verify instead"` (when L3 found a meaning change, say first: "L3 found a meaning change (<detail>); re-verifying accepts it as same meaning"; it ends this mode: print
   `/peak-workflow:wrapup-epic <owning epic> reverify <TOR-ID>`, leave every file as it was, and
   delete the branch if Step 0 created it and nothing else is on it). For **Disputed**, show the
   open record's title, reason, owner, and age, then ask
   `"<TOR-ID> — <title> is disputed (<CR-ID>, <N> days): <reason>. What did the owner decide?"`
   with `["Uphold — it stands as written", "Change it", "Retire it", "Renew the pending record"]`
   (recommend from the description: none or "it is right" → Uphold). Drop **Renew** for a
   requirement under `# Safety`. **Change it** asks what it should say when there is no
   description, runs L3, and applies it without the L5 question — Supersede on a meaning change,
   Reword when reword-eligible. **Renew** writes a new `pending`
   record that refs the open one, copies its title with ` (renewed)` appended, its keywords (topped up to 3–6 from the new reason),
   owner, and `tracker`, with a fresh
   reason. After **Change it** applies a Supersede or
   Reword, ask the settle question from step 3 too; on No, follow its renewal rule.
5. **Apply** the answer per L5, with these specifics:
   - **Supersede (any case):** write the successor in the outcome form (3A.2a). Lift every
     quoted copy or label, every `procedure` (keys, clicks, focus moves), every `over-constrained`
     Then, and — only on the owner's answer — split every `bundled` second When/Then into its own
     TOR. Never leave one of these details in the successor because it was not what the owner
     asked about; name each lifted detail in the summary. Such a lift is never handed to
     quick-fix (L5).
   - **Changed since verified / Edited without a record:** the *old* text is the verified (or
     merged) version, not today's text. When the state row has `historical_records` (an edit
     before 3.0, recorded by the upgrade), the new record's `refs` lists them and, with no
     description, its `reason` starts from theirs. Otherwise, with no description, draft the
     record's `reason` from the commit that made the unrecorded edit — for Changed since
     verified, `<merged_commit>` is the `commit` from step 3's `text --verified --json`
     (`git log --no-merges --invert-grep --grep='^chore(upgrade)' --format='%h %s' <merged_commit>..HEAD -- docs/requirements/<feature file>`) and
     show it in the L5 question so the user can correct it. A supersede gives today's block (with any described
     change) the new ID in place and writes the record with the old text and its fingerprint
     from step 3; the owning Complete epic keeps the old ID. A reword records `from` = the old
     fingerprint, `to` = today's.
   - **Restore:** the block from step 3's old-text command goes back verbatim; no record and no
     tracing change. The code and tests may still follow the unrecorded edit — the requirement
     would then read Verified while the product does something else. List every citing test
     (`git grep -n -w <TOR> -- . ':!docs/'`) **and the code those tests exercise** that still
     does the edited behavior, and offer the code fix in Step 7.1.
   - **Disputed:** the record's `refs` lists the open `pending` record's ID — that is what
     resolves (or renews) it. After an **Uphold**, say what still applies: `<TOR> now reads
     <underlying state>` — for Verification failed, `fix the code with /peak-workflow:quick-fix,
     then /peak-workflow:wrapup-epic <epic> reverify <TOR>`; for Changed since verified, the
     reverify.
   - **Vision and ConOps:** if a vision or ConOps line states the detail this change replaced
     (e.g. "10 per page"), rewrite that line to the current state on this branch — no record, no
     changelog — and list it in the summary.
6. **Trace.** Delete the retired or superseded entry from the tracing sidecar yourself, then run
   the sub-agent as in 3B.4 for that one feature file (skip it for a reword, retire, renewal,
   restore, uphold, or pending record).
7. Continue at Step 4 with a one-row trace table (the TOR-ID and the description — or, with none,
   the owner's decision and record, e.g. `Owner decision: uphold (CR-…)`), then Steps 5
   and 7. Step 6 does not apply.

## Step 3D: Reword Batch — Many Over-Specified Requirements, One Review

For a set of merged requirements that say more than they need to (a doctor plan, or a list the
owner gives), so the owner reviews every new wording in one list and one branch applies them —
not one session per requirement. Two phases; each is a doctor plan step of its own (draft, the
owner's review, apply), each in a fresh context (a new session, or a new agent).

The request: `reword-batch <TOR> <TOR> …` or a doctor plan step `Reword over-specified
requirements — draft (plan <path>, step <id>)` (its entries list the requirements and their
kinds) starts the **Draft**; `reword-batch <review file>` or `… — apply (plan <path>, step <id>)`
starts the **Apply**. A plan step follows the Plan-step protocol of
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`.

**Delegated step** (the brief says `Delegated step`; that protocol's Delegated mode): this skill's
own agents — the Draft's independent check (item 4), a Split's verifier (Apply item 6) and the
tracing sub-agent — are each asked for with `NEEDS AGENT`, never done inline, each brief opening
with the protocol's trusted-agent paragraph. Judgment calls, each
recorded under the plan's "Choices made for you": a branch that already exists for this step →
continue on it; L4's "Reintroduce it anyway?" → Drop, the earlier decision stands; Step 7.1's
removal-epic offer → leave it for later. Owner only — park: a checklist at the Apply (item 3),
a Disputed requirement's decision, a correction nobody approved, and any `gh issue create`.

**Ship mode.** A plan step ships as the plan's answers say. A direct request (no plan) asks once
per phase, just before that phase's commit (never before a stop could end it), via
`AskUserQuestion`: `"Where should the <list | reworded requirements>
go once committed?"` — `["Solo — merge into <base> now", "Team — push the branch and open a pull
request", "Leave it on the branch"]`.

### Draft

1. **Who belongs.** Run `tor-lifecycle states --json` and `tor-lifecycle check --base <base>
   --json`. Only
   `check` findings about this batch's requirements matter here; `check` exiting 1 for others (a
   retired ID named in an old document, a Disputed requirement outside the batch) does not stop
   the Draft — note them in the list's Notes. Leave out, each with its route for the list's "Not
   in this list" line:
   - a `# Safety` requirement;
   - one that is Disputed, Changed since verified, Edited without a record or has
     `historical_records` (`/peak-workflow:capture-requirements <TOR>` first);
   - one whose owning epic is Implemented (after `/peak-workflow:wrapup-epic <id>`);
   - one no test names at all — not even a `tests/manual` checklist: no reword can be proven (a
     supersede, `/peak-workflow:capture-requirements <TOR>`). One named only by its checklist (an
     operator-observed requirement) stays in; its entry says `needs an observation`: the owner
     performs the checklist once at the Apply (item 3);
   - one already in an **open review list** — a `rewording-review-*.md` under
     `docs/doctor/doctor-cleanup/` or `docs/requirements/` that is not closed (`apply or close
     <that list> first`). A list is closed when it has an `Applied in …` or a `Closed unapplied —
     <why>` line at its top, or when a doctor plan header says `Closes <that list>, not applied`
     (a newer plan replaced the one it belonged to). The owner closes a list asked for directly by
     adding the `Closed unapplied` line. When only some are, leave those out and draft the
     rest; when every requirement asked for is in an open list (one or several), stop and name
     those lists instead of drafting another (Step 1's cleanup removes the empty branch).
2. **Draft each entry** — with more than about 20 requirements, one `general-purpose` sub-agent
   per feature file (or group), launched together, told to change nothing, given 3A.2a, L3 and
   `REWORD_REVIEW_TEMPLATE.md`. Per requirement: the proposed block in the outcome form, same ID;
   every clause removed or generalised; L3 step 4's narrowing verdict under the project's
   `generalised_when` setting; for a `bundled` one, whether the second promise repeats another
   live TOR, is worth dropping, or is behavior of its own. **Repeats** is judged on the other
   requirement's Given/When/Then (`tor-lifecycle text <TOR>`), never its title: its scenario must
   check the same thing on the same screen and in the same case. When it checks it elsewhere (on
   another screen, for another case), it does not repeat it — keep the clause or move it to a
   new requirement, and say why in the entry. Otherwise it is behavior of its own (a new requirement block with
   a placeholder ID `TOR-NN-NEWk`, and the tests of that part); the tests naming it
   (L3 step 3's citing tests) and whether each still checks every clause of the new block. The
   Draft runs no test, so its narrowing verdict is **provisional** — the Apply confirms it when
   those tests pass unchanged. A new requirement (a second promise of its own) gets its L4
   re-litigation check here, before the owner sees it; its entry records the result.
3. **Decisions.** Collect, for the list's Decisions section, every question only the owner can
   answer: each second promise that could be a requirement of its own, each entry the drafts did
   not settle, and — when any entry generalises a When and `docs/.peak-workflow.toml` does not set
   `generalised_when` yet — that setting, as the template's decision 1 (each such entry then also
   carries its "keeping the procedure" block).
4. **Independent check.** Start a fresh sub-agent with the Agent tool (`general-purpose`, never a
   fork) — the session that drafted the entries never checks them itself. Give it the list, L3
   step 4 and the requirements' current text; for every entry it:
   - says where a "narrowing: yes" adds, tightens or generalises anything, or widens the set of things a
   clause covers (L3 step 4's test, old set against new), naming each
     generalised When;
   - confirms every phrase missing from Proposed is listed under Removed;
   - reads each "repeats <TOR>" claim against that requirement's Given/When/Then (item 2), not
     its title;
   - confirms each citing test still checks every clause of Proposed.

   Correct the entries; record what it found in the list's Notes. A delegated step asks for this
   agent with `NEEDS AGENT` (the coordinator starts it). Otherwise, if no sub-agent can be started
   (a Draft run as a sub-agent cannot start one), write `Independent check: not run — <why>` in
   the Notes and say so in item 5's hand-off: the Apply runs it first.
5. **Write the list** from `REWORD_REVIEW_TEMPLATE.md` on the Draft's branch (Step 0), commit it
   alone (`docs(requirements): rewording review list <stamp> — <N> requirements`), and ship it
   (ship mode above; Solo merges it into the base) — the owner reviews it there. A plan step
   ticks its box in that commit. Then print where the list is, how to review it, and that the
   Apply step runs once it is reviewed. Write nothing else.

### Apply

1. **Read the reviewed list.** When its Notes say `Independent check: not run`, run Draft item 4
   now, on the list as reviewed, and leave out any entry it finds is not narrowing. Every
   Decision must be answered: an unanswered one leaves its entries out, listed. Per entry, the
   first that applies:
   - *skip* ticked → left out.
   - *change: …* written → the owner's wording, run through L3 step 4 again (no longer narrowing →
     left out with `/peak-workflow:capture-requirements <TOR> <their wording>`).
   - Decision 1 answered B and the entry generalises a When → *keep the procedure* ticked takes
     its "keeping the procedure" block; *supersede* ticked, or neither, is left out of this batch
     with `/peak-workflow:capture-requirements <TOR>` (its own run, in a fresh session). Set
     `generalised_when = "supersede"` in `docs/.peak-workflow.toml` in this branch's commit.
   - Otherwise (*approve*, or nothing ticked) → the proposed block.

   A block identical to the requirement's current text (a "keeping the procedure" block that
   changes nothing else, say) is `no change — skipped` (L3 step 1).
   Re-read each requirement's current text: one that changed since the list was drafted is left
   out (draft it again).
2. **Branch** (Step 0: `docs/reword-<stamp>` from the base, or the list's own branch when the
   list is not on the base) and confirm `git status --porcelain`
   shows no change outside `docs/`, so `HEAD` is the code the tests run on.
3. **Run the citing tests once**, at `HEAD`: every test file naming any entry's TOR, in as few
   runs of the test command `CLAUDE.md` lists as it allows — one name filter over the TOR IDs
   only when every citing test names its TOR in its title; a test that cites by a `// Cites`
   comment above it runs with its whole file. A
   requirement with a failing test is not narrowing-eligible: leave it out, listed. A test
   skipped on this platform is reported, not counted as passing; a requirement whose only tests
   skip here is left out until a run where they execute. For each entry marked `needs an
   observation`, print its checklist (`tests/manual/<TOR>.md`) and ask the owner via
   `AskUserQuestion` `"Perform the checklist for <TOR> — <title> once, on this build. Did every step
   pass?"` — `["Every step passed", "A step failed", "Not now"]`. Passed → that checklist counts
   as a passing citing test; failed or not now → the entry is left out, listed.
4. **Edit each block in place**, same ID. For a **Split**, write the new requirement after the
   original with a fresh ID (3A.3; L4 first), add a `// Cites <new TOR>` comment above each test
   of that part (the only test change this mode makes), and trace it (3B.4).
5. **One record.** Write one `reword` record (L5 choice 2) with one `[[changes]]` entry per
   reworded requirement — `from`, `to`, `removed` (the old words verbatim, the left side of each
   review-list "Removed" line), `text` — `[evidence]` `commit` = the `HEAD`
   of item 3, `result = "pass"`, `tests` = every citing file (each checklist the owner performed
   included), and an `equivalence` sentence that names any generalised When and each observation
   (`<checklist> performed by <owner> on <date>, every step passed`). `tor-lifecycle validate` until `ok`. Add `Applied in <CR-ID> on
   <date>; left out: <IDs or "none">.` as the review list's first line below its title, so a later
   Draft knows the list is closed.
6. **Splits under a Complete epic** join it as L5 choice 2 says: one fresh sub-agent per epic
   verifies its new requirements, then one `tor-lifecycle mark <epic> --append … --pass …` per
   epic. Splits of a requirement no epic owns get one `Adopt requirements` step, as 3E item 3's
   "No owning epic" says, in this commit.
7. Step 4.2's health check and Step 5's checks, then commit `docs(requirements): reword <N>
   over-specified requirement(s), keeping their IDs (<CR-ID>)` (singular when N is 1) (a plan step ticks its box in it),
   and ship it (ship mode above).
8. **Summary:** reworded (count and IDs), split (old → new ID), left out (each with its reason and
   route), and the record. No reverify follows: a narrowing reword stays Verified (reworded).

## Step 3E: Plan-step Add — Requirements a Doctor Decision Adds

A doctor plan step `Add requirements — <what> (plan <path>, step <id>)` (a decision's "Promise it"
answer: the owner chose to state behavior an orphan test already checks) adds requirements and
gets each one **verified by the epic that built it**. It follows the Plan-step protocol of
`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`, plus its Delegated mode under
`--all`: the tracing sub-agent of item 1 and the verifier of item 3 are each asked for with
`NEEDS AGENT`, never done inline; an existing branch → continue on it; L4's "Reintroduce it
anyway?" → Drop, the earlier decision stands (except the hit item 1 names); any `gh issue create` is owner only, parked.

Each entry reads `TOR-NN-NEWk — <behavior> — feature file <file> — test <path::name> — cited
before <TOR | none> — owning epic <id> (<slug>) | no owning epic`: the placeholder later plan steps
use, the behavior, the feature file, the test that checks it, the TOR that test cited before, and the
**owning epic** doctor found. The plan file on the base branch is the source; this skill asks none of its
questions again.

1. **Write each requirement.** For each entry: L4's check, then write it under the 3A.2 rules
   (state, one action, the promise; never wording or procedure) in the named feature file with a
   fresh ID (3A.3), and trace it (3B.4's sub-agent). L4's hit on the record that retired the TOR
   the test cited before, when the plan's decision names that record, is answered by the owner's
   "Promise it": skip its question (otherwise ask), keep the new
   ID and the `Reintroduces …` rationale (when the rationale below also applies, it joins both). The sub-agent traces vision and ConOps sources where there
   are any; for the rest this skill writes the entry's `rationale` itself (`Promised by the owner in
   doctor plan <stamp>, step <id>; checked by <path::name>`) and accepts the resulting
   `orphan_requirement` finding.
2. **Replace placeholders.** Replace every `TOR-NN-NEWk` the plan holds for the entries written
   (not a dropped one — see below) with the new ID, in the plan, in the same commit.
3. **Join the owning epic.** First put `// Cites <new TOR>` on the line above the test each entry
   names, whatever the epic's status, so a verifier finds it (replace a retired cite on that line, as
   Clearing retired citations does, rather than leave it). The epic is the one the entry names;
   an entry that names none is derived in this order — the epic that owns the TOR the test cited
   before, else the epic whose merge added the test (`git log --diff-filter=A --format=%h --
   <test file>`, then the merge that carries it), else none. By that epic's status:
   - **Complete:** one fresh verifier sub-agent per epic, with the brief of `quick-fix` Step 4
     item 2b (it checks each new requirement's Given/When/Then against the product and the
     citing test), then — only after every epic's verifier has returned — one `tor-lifecycle mark <epic> --append <new>… --pass <new>…` (or
     `--fail <new> "<reason>"`) per epic. On a FAIL or CANNOT VERIFY result this branch may change no
     code, so the options are only "Ship it marked unverified" (`--fail` with the reason) and "Stop"
     (delegated: the first, and the plan's `Done:` line names it).
   - **Not Started, In Progress or Paused:** add the ID to that epic's spec Requirements Anchors
     (and the title column when the table has one) and its sidecar's `requirements:` line; that epic
     verifies it.
   - **Implemented:** add a no-command step in the plan — after the epic's `wrapup-epic` step, else
     before the Hand edits step ("after `/peak-workflow:wrapup-epic <epic>`: a fresh agent, with `quick-fix` Step 4 item 2b's
     brief, verifies <TOR>, then `tor-lifecycle mark <epic> --append <TOR> --pass <TOR>`") — in this commit. With no
     plan (L5 Split outside a plan), print that step instead. Never edit an Implemented epic's spec or sidecar.
   - **No owning epic:** add one letter-ID step, right after this step, covering all the
     no-owner entries together, in this commit: `Adopt requirements — <what>`, its command `/peak-workflow:add adopt
     <TOR>, <TOR>… — <what> (plan <path>, step <id>)` in a fenced `text` block (cost: one epic
     written, one check of it). `/add`'s adopt form writes a Complete epic for them, verified by a
     fresh agent, and runs under `--all`. With no plan (L5 Split outside a plan), print
     `/peak-workflow:add adopt <TOR> — <what>` instead. One step per epic for Implemented.

   An entry L4 drops (`Drop it — the earlier decision stands`) writes nothing: in the same commit,
   turn each later step's entry for its placeholder (`(cite TOR-NN-NEWk)`) into an `(orphan; no TOR)`
   delete entry — or add that entry when none exists — in the next unticked Remove step (a
   letter-ID Remove step, as the template says for a convention answer, when none is left), and
   name it in the `Done:` line and under Coverage Gaps (`dropped — <CR-ID> stands`). When every
   entry is dropped, the step ticks its box in a `docs:` commit of the plan alone, saying why. A
   stop after a verifier's FAIL or CANNOT VERIFY leaves no half-written files: `git checkout -- docs/
   <the entries' test files>`, then remove the `docs/add-<stamp>` branch as Step 0 does.
4. `tor-lifecycle validate`, then Step 4.2's health check. Step 4's trace table does not run in
   this mode; of Step 5 the items TOR-ID mode keeps apply (ID format, Lifecycle Rules, sidecar,
   `validate`/`check`, and the outcome-form items for what item 1 wrote). Commit by path
   `docs(requirements): add <N> requirement(s) (plan <stamp>, step <id>)` with the plan's box
   ticked and its `Done:` line, `Refs #N` per the protocol, and ship it (ship mode as in 3D).
5. **Summary:** each new ID and how it joined (epic and verdict, or the step that will place it).

## Step 4: Self-Check — Trace Inputs to Outputs

Build an explicit trace table. Print it verbatim — it is part of the Step 7 summary, not
internal scratch.

```
## Self-Check: Input → TOR Trace

| # | Input (source:reference) | Captured as TOR ID(s) | Feature file | Explicit? (Y/N) | Ambiguous? (Y/N) | Over-specified? (Y/N) |
|---|--------------------------|------------------------|--------------|-----------------|-------------------|-----------------------|
| 1 | ConOps S1.3: "map loads ~3,000 suppliers as clustered pins" | TOR-03-Afs657G, TOR-03-Bcd2345 | 03-supplier-map.feature.md | Y | N | N |
| 2 | PV §6: "supports offline mode" | (not captured) | — | N | Y | — |
| 3 | ConOps S2.1: "user enters invalid credentials" | TOR-02-Xyz5678 | 02-auth.feature.md | Y | N | N |
| 4 | UX screens: S-01 empty | TOR-03-Ghk8812 | 03-supplier-map.feature.md | Y | N | Y — Then quotes "No suppliers yet" |
| 5 | ConOps S3.2: "user jumps to the end of a long stream" | TOR-10-IqaCBmf | 10-conversation.feature.md | Y | N | Y — procedure (When names Tab and Enter), over-constrained (Then counts parts sent), bundled (second When/Then for a short stream) — as found, before the lift; the final table shows its successor with `N` |
| 6 | PV §7: "verified by tests against recorded samples" | not a requirement: test convention → CLAUDE.md Verification & Quality Gates | — | — | — | — |
```

**What the columns mean:**
- **Explicit? Y** — a TOR's title or Then states the input's behavior; nothing is inferred.
- **Ambiguous? Y** — two engineers could build different **user outcomes** from the TOR and
  both pass it: different data, rules, numbers, who may act, what the user learns or can do
  next, or what a machine reads. Different wording, labels, control choice, or layout is **not**
  ambiguity — `ux/screens.md` and the wireframe settle those (3A.2a). A vague quality word with
  no check ("fast", "intuitive", "appropriate", "user-friendly") is ambiguous: replace it with a
  number from `CLAUDE.md` or the vision, or with an observable outcome.
- **Over-specified? Y** — the TOR fixes a detail 3A.2a keeps out and no row of 3A.2a's left
  column makes that detail the requirement (a business rule, machine-read interface, quality
  floor, screen name, platform convention, declared format, display format, command name, test
  data, owner- or regulation-fixed text, a keyboard path when the title is about the keyboard).
  Name the kind: **copy** (quoted copy, a control label, layout, the wording of an error or
  hint), **procedure** (keys, clicks, focus moves, or a control sequence in the Given or When),
  **over-constrained** (a count, order, timing, or internal detail in a Then that the title does
  not promise), or **bundled** (a second When/Then, or a Then about behavior the title does not
  state).

**Input sources to enumerate (be granular — one ConOps step that says "X and Y" is two rows):**
- Every numbered step in every ConOps Section 5 scenario
- Every row of the ConOps §8 `What Must Never Happen` table (a hazard row → its `# Safety` TOR; an
  assumption row marked `— confirmed by the owner` → the Coverage Gaps entry `hardware safeguard — outside the software, confirmed by the owner`)
- Every MVP goal, in-scope feature, and success criterion from PV Sections 5–6
- Every boundary Step 1 item 0d says tests will fake. Cite each as `Faked boundary: <name>`
  (e.g., `Faked boundary: email provider`); it maps to its real-thing TOR, and the sidecar traces it
  under `claude_md` with `section: "Faked boundaries"` (3A.5 lists the pairs for the sub-agent)
- Every item under "New Capabilities Identified" in the brownfield changelog (if consumed)
- User-stated priorities from the request above (if non-empty)
- **Every active (non-`N/A`) line in the `Tool Hygiene & Operability` section of `CLAUDE.md`,
  if `tool_hygiene_section_present = true`.** Cite each as `CLAUDE.md Tool Hygiene: {line label}`
  (e.g., `CLAUDE.md Tool Hygiene: Version exposure`). Each must map to at least one
  baseline TOR generated in Step 3A.2.1. **Project type** and **Version single source of
  truth** are declarations, not rows (3A.2.1).
- **Every active TOR line in the `UX Baseline` section of `CLAUDE.md`, if
  `ux_baseline_section_present = true`** (one row per **Desktop conventions** bullet). Cite
  each as `CLAUDE.md UX Baseline: {line label}` (e.g., `CLAUDE.md UX Baseline: Screen states`,
  `CLAUDE.md UX Baseline: Desktop conventions — single instance`). Each must map to at least
  one baseline UX TOR generated in Step 3A.2.2. **Design system** is not a row.
- **Every data-bearing screen's empty and error states, and every primary action, in
  `ux/screens.md`, if `screens_present = true`.** Cite each as
  `UX screens: S-NN <state|action>` (e.g., `UX screens: S-01 empty`,
  `UX screens: S-02 action — save the order`) — by the action, not the control text, so a label
  change leaves the row valid. A screen's loading and populated rows are not inputs of
  their own — they map to the 3A.2.2 Screen states TOR and to the domain TOR that renders the
  screen. The Application menu and Window rows trace through the Desktop conventions rows
  above, not here.

**Rules:**
- An input may map to multiple TOR IDs — list all.
- `Explicit? N` → gap. `Ambiguous? Y` → gap. `Over-specified? Y` → gap. A `not a requirement`
  row (below) has `—` in those columns and is no gap.
- Out-of-scope items: mark `N/A — deferred: {rationale}` in the Ambiguous column.
- **Not about the product.** An input whose subject is how the project is built or tested (a
  planning line such as "verified by tests against recorded samples", a test double, lint, the
  repository, the developer workflow) fails 3A.2's **About the product**: capture it as `not a
  requirement: <test convention | build | repository | workflow> → CLAUDE.md <section>` and carry
  the line into that `CLAUDE.md` section (Verification & Quality Gates or Important Reminders) as
  a hand edit printed in Step 7 — this skill never edits `CLAUDE.md`. Such a row is not a gap.
- **Tighten at the outcome level.** Resolve an Ambiguous gap by stating the missing rule,
  number, actor, or outcome — never by quoting copy or naming a control. If the open question is
  only which words or which control, the row is not ambiguous: the answer belongs in
  `ux/screens.md` and the wireframe (or a `/peak-workflow:mockup` run) — in the tests alone on a
  project with no screens. Resolve an Over-specified
  gap by lifting the TOR to the outcome form (3A.2a) and making sure the detail is in
  `ux/screens.md` or the wireframe (when the project has them). The two checks pull against each other on purpose: a row
  passes when the TOR pins every outcome and nothing else.
- For every gap: add or tighten the requirement, then re-run the affected row. A TOR added here after 3A.5 is traced by re-running the sub-agent on that one feature file, as in 3B.4. Tightening a
  merged requirement is a change like any other (L1 → L3 → L5). Do not present the summary with
  unresolved gaps (only explicit deferrals are acceptable).
- `Removed`, `Modified`, and `Pending` changelog rows are inputs too: one row each, captured as
  the record ID(s) the L5 answer wrote (or `Keep unchanged — <reason>`).
- **Brownfield:** an input this run's delta does not touch may be marked
  `N/A — predates this branch` (count them in the summary); fix only gaps this branch's inputs
  open. Pre-existing gaps are listed, not silently tightened. Over-specified merged TORs are
  assessed only in feature files this run edits, listed in Step 7 as `Outcome-form candidates
  (predating): <IDs>`, and not changed — a project-wide audit is `/peak-workflow:doctor`'s.

### 4.2: Health Check of This Branch

Run `tor-lifecycle validate` (every record in `changes/`), then
`tor-lifecycle check --base <base> --json`. Resolve, before Step 7:

- **Every record problem** `validate` prints.
- **Every finding with `own_branch: true`** (A–E introduced on this branch), with its fix:
  - **A / B** — a merged requirement was edited or deleted without a record on this branch:
    run L3 on it and apply the L5 answer (or restore the text from `<base>`).
  - **C** — an ID cited on this branch is neither live nor in a record: correct it to the live
    or successor ID, or remove the citation.
  - **D** — this branch changed a verified requirement's text with no passing reword chain: it
    needs a supersede (L5 choice 3) or a reword with evidence (choice 2).
  - **E** — a test or source line on this branch cites a retired or superseded ID: retarget it
    to the successor or delete it.
- **F findings this branch caused** — those naming an ID or record this run touched:
  `open-epic-retired` (a Not Started, In Progress, or Paused epic still lists an ID this run
  retired or superseded: apply the L5 swap; on an Implemented epic it is expected — its wrapup
  replaces or drops the anchor), `multiple-records`, `id-reused`, `feature-number-reused`, `multi-owner`. Two F kinds
  are expected and not fixed here: `disputed` for a `pending` record this run wrote, and
  `removal-missing` for a `removal = "code"` record (Step 7 offers its removal epic).

Re-run `check --base <base>` after each fix until no `own_branch` finding remains and the only F
findings tied to this run are the two expected kinds. A finding is **this run's** when the ID or
record it names belongs to a record this branch added
(`git diff --name-only --diff-filter=A <base> -- docs/requirements/changes/`) — `check` marks
those `own_branch: false` because the citation itself is old. **E** findings of this kind are
follow-ups (L5 choices 3 and 4), not old debt — list them with the epic that will clear them (or
`unassigned — see Step 7.1`). Findings that predate the branch are not this run's to fix —
list their count in the summary. Never edit a Complete or Implemented
epic's spec or sidecar to make a finding go away.

---

## Step 5: Quality Checks

Before presenting the summary, verify (in TOR-ID mode and Add mode only the ID-format, Lifecycle Rules,
tracing-sidecar, and `validate` / `check` items apply — nothing new was derived — plus the
`ux/screens.md` copy item and the outcome-form items below (no key/click/focus wording, no
unpromised count/order/timing/internal detail, one When/Then) when a successor or an Add-mode requirement is written; in Add mode the `orphan_requirement` item below is waived — the entry's `rationale` addresses it):

- [ ] Every TOR ID follows the format `TOR-{NN}-{XXXXXXX}` where `{NN}` matches the feature
  file's numeric prefix.
- [ ] Every `{XXXXXXX}` suffix is 7 alphanumeric characters, not all-digit.
- [ ] No TOR ID collisions across all feature files and all pre-existing IDs.
- [ ] Every `Scenario:` has at least one `Given`, one `When`, and one `Then` line.
- [ ] Every `Scenario:` title, after the `[TOR-NN-XXXXXXX]` tag, is a full sentence
  containing the word `shall` (e.g., `The tool shall …`, `The system shall …`). Reject
  fragments, bare noun phrases, and titles using `should` / `will` / `may` / `must` / `can`
  in the normative slot.
- [ ] No use of Gherkin features the template excludes: no `@tags`, no `Background:`,
  no `Rule:`, no `Scenario Outline` / `Examples:`. Use Doc Strings (`"""`) and Data Tables
  for multi-line literal content and tabular data where they aid readability.
- [ ] Every `Feature:` has the `As a … / I want … / So that …` triad.
- [ ] Every `.feature.tracing.json` sidecar exists for every `.feature.md` file.
- [ ] No `coverage_gaps` with `gap_type: "orphan_requirement"` remain unaddressed.
  (Orphan requirements must either gain a source trace — vision, ConOps, or a CLAUDE.md
  baseline line — or be removed.)
- [ ] If `tool_hygiene_section_present = true`: every active (non-`N/A`) line in
  `CLAUDE.md`'s `Tool Hygiene & Operability` section (excluding **Project type** and
  **Version single source of truth**) is covered by at least one TOR, placed under the
  `# Tool Hygiene & Operability` banner before any domain TOR. The trace appears in the
  Step 4 trace table with the source `CLAUDE.md Tool Hygiene: {line label}` and
  `Explicit? = Y`.
- [ ] If `ux_baseline_section_present = true`: every active (non-`N/A`) TOR line in
  `CLAUDE.md`'s `UX Baseline` section (excluding **Design system**) is covered by at least one
  TOR, placed under the `# UX Baseline` banner before any domain TOR. The trace appears in the
  Step 4 trace table with the source `CLAUDE.md UX Baseline: {line label}` and `Explicit? = Y`.
- [ ] If `screens_present = true` (brownfield: only screens Added in this run's UX Changes, or
  states whose meaning changed on this branch; list the rest as predating): every data-bearing
  screen's empty and error states are covered by a TOR whose Given/When/Then names the screen by
  `S-NN` and asserts what the state tells the user and the action it offers (3A.2a).
- [ ] If `screens_present = true`: every state, message, or control an
  outcome-form Then this run wrote has its exact text in
  that screen's `ux/screens.md` row or States block (the tests assert it there). If it does not —
  common in brownfield runs that skipped `mockup` — run `/peak-workflow:mockup` for that screen
  before Step 7, or add the text to `ux/screens.md` and the wireframe on this branch. (A project
  with no `ux/screens.md` — CLI, Service, Library, Embedded — has `screens_present = false`; its
  tests alone carry the exact text.)
- [ ] No TOR this run wrote quotes UI copy, names a control by its label, or fixes layout, unless
  any row of 3A.2a's left column puts the detail there (e.g. a business rule, machine-read
  interface, quality floor, screen name, platform convention, or owner-fixed text).

- [ ] No TOR this run wrote names keys, clicks, or focus moves in its Given or When, unless its
  title is about the keyboard or the owner ticked *keep the procedure* for it in a reword
  batch's review list: the When is one domain action.
- [ ] No TOR this run wrote asserts a count, order, timing, or internal detail its title does not
  promise; every Then follows from the title.
- [ ] Every TOR this run wrote has one When/Then, unless its title promises the second; a Then
  about behavior the title does not state is split into its own TOR or dropped.
- [ ] Each boundary that automated tests will fake (Step 1 item 0d) has a TOR for the real thing.
- [ ] No requirement this run wrote has the test suite, the build, the repository or the
  development process as its subject (3A.2, **About the product**).
- [ ] Static SPA: a backup round-trip TOR exists (Step 1 item 0e).

- [ ] No feature file holds a `# Note:` block (other than the `# Note: reference screen(s)`
  line), a change marker, a version tag, or a dated banner (`FEATURE_TEMPLATE.md` "Lifecycle
  Rules") — written by this run. A section banner that upgrade step 0002 kept (its first text
  line, which names the section) is pre-existing: leave it, and do not count it against this
  check. Rewording it is a section rename this run need not make.
- [ ] No tracing sidecar entry has a `title`, no sidecar has a top-level `generated`, and every
  sidecar has exactly one entry per Scenario in its feature file.
- [ ] Every Change Record this run wrote passes `tor-lifecycle validate`, and Step 4.2's
  `check --base` shows no `own_branch` finding.

---

## Step 6: Archive Changelog (Brownfield Only)

If Step 3B.1 consumed an unprocessed changelog, archive it by renaming:
```
docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md
  → docs/product-vision-planning/changelogs/discovery-changelog-{TIMESTAMP}.md.processed
```
Preserve the original timestamp. The `.processed` suffix prevents re-consumption on the next
`capture-requirements` run; `plan-project` on this same branch still reads its Priority Signal
(it looks for a changelog the branch archived).

---

## Step 7: Present Summary

```
## Capture Requirements — Complete

### Documents Written
[For each feature file:]
- `docs/requirements/{NN}-{name}.feature.md` — {N} TOR requirements
- `docs/requirements/{NN}-{name}.feature.tracing.json` — traceability sidecar
[For each Change Record written:]
- `docs/requirements/changes/{file}.toml` — {kind} {CR-ID}: {TOR-ID(s)} {→ successor(s)}
[Brownfield only:]
- Discovery changelog archived: {filename}.processed

### By the Numbers
- Functional areas (feature files): {N}
- Total TOR requirements: {K}
- Baseline tool-hygiene TORs: {H} [or "skipped — Tool Hygiene section absent"]
- Baseline UX TORs: {G} [omit row if not a UI project; "skipped — UX Baseline section absent" if a UI project without the section]
- ConOps scenario steps covered: {X} of {Y}
- Product Vision goals/scope items covered: {A} of {B}
- Tool Hygiene lines covered: {T} of {U} [omit row if section absent; Project type and Version single source of truth are declarations and do not count]
- UX Baseline lines covered: {V} of {W} [omit row if not applicable; each non-`N/A` Desktop conventions bullet counts as its own line]
- Tracing gaps resolved: {M}
- Change Records: {R} ({n} reword, {n} supersede, {n} retire, {n} pending, {n} uphold) [omit when 0]
- Not requirements (moved to `CLAUDE.md` as hand edits): {k} [omit when 0]
- Health check (`check --base <base>`): 0 own-branch findings; {k} expected from this run's records (pending, removal epic, citations to retarget); {P} predate this branch

[Brownfield, when any:] Outcome-form candidates (predating): <IDs in feature files this run edited
that quote UI copy> — convert with /peak-workflow:quick-fix or audit all with /peak-workflow:doctor.
A candidate with a `procedure`, `over-constrained`, or `bundled` detail is never a quick-fix:
convert it with `/peak-workflow:capture-requirements <TOR>` (a Supersede), and list it as
`Outcome-form candidates (procedure / over-constrained / bundled): <IDs>`.

### Coverage Gaps (explicitly deferred)
[List any out-of-scope deferrals with rationale, or "None"]

### Self-Check (final passing table)
[Paste the full trace table from Step 4 here — every row must show Explicit=Y, Ambiguous=N, and
Over-specified=N, or have an explicit N/A deferral]

### Next Step
[Greenfield / Brownfield:]
Run `/peak-workflow:plan-project` to derive the implementation plan from these requirements.
Epic specs will reference TOR IDs as their Requirements Anchors — the TOR Given/When/Then
becomes the acceptance criterion and verification procedure.
[Brownfield, when this run added no new requirement and no unassigned successor — only Change Records, plus any
`/add` epics from 7.1:]
plan-project has nothing new to plan. Review the diff, commit it on this branch, and merge it into
<base> (solo or team PR) — the merge approves the Change Records.
[TOR-ID mode:]
Review the diff, commit it on this branch (`docs(requirements): <outcome> <TOR-ID> (<CR-ID>)`, `<outcome>`
one of `supersede`, `reword`, `retire`, `record pending`, `renew`, `uphold`; a Restore, which writes no record: `docs(requirements): restore <TOR-ID>`; plan files `/add` wrote go in a separate `docs(plan): add epic <id> (<slug>)` commit), and merge it into <base> (solo or team PR) — the
merge approves the Change Record. Solo: `git checkout <base> && git merge --no-ff <branch> -m
"docs(requirements): merge <branch> — <outcome> <TOR-ID>" && git branch -d <branch>`. Tests or
source still citing a replaced ID (Follow-ups) show as `check` finding E on <base> until the
successor's epic retargets them — expected.
```

In Add mode, replace "Documents Written" and "By the Numbers" with:

```
## Capture Requirements — <N> requirement(s) added

- Added: <each new ID — title — feature file>
- Joined: <each ID → epic <id> (<slug>) — <Verified | Verification failed | added to its spec | step <id> will place it>>
- Health check: 0 own-branch findings; <P> predate this branch
```

The Next Step block is the plan step's orientation block (or, delegated, its report): the merge
of the branch approves the requirements. Coverage Gaps lists only a dropped entry; Self-Check
(Step 4) is omitted; Step 7.1's offers do not apply.

In TOR-ID mode, replace "Documents Written" and "By the Numbers" with:

```
## Capture Requirements — <TOR-ID> amended

- Outcome: <Restored / Superseded by … / Reworded / Retired / Recorded as pending / Renewed / Upheld> — <CR-ID or "no record">
- Files: <feature file, tracing sidecar, record, epic specs and sidecars swapped>
- Vision / ConOps lines rewritten: <list, or none>
- Lifted details: <the copy, procedure, over-constrained or bundled details the successor removed, and any bundled behavior dropped or split off, or none>
- Other requirements on <S-NN> that quote copy: <IDs, or none>
- Follow-ups: <citing tests to retarget and the epic that will (or "unassigned"); code still following an unrecorded edit → quick-fix>
- Health check: 0 own-branch findings; <k> this run's; <P> predate this branch
```

### 7.1: Follow-up Offers

After printing the summary, offer the work the records this run wrote still need, on this same
branch, in one `AskUserQuestion` (one question per item, at most four; list the rest in the
summary):

- **Each unassigned supersede successor** (L5 choice 3 — no open epic took it):
  - Question: `"<successor ID> (<title>) replaces <old ID> and no epic owns it yet. Plan it now with /peak-workflow:add?"`
    When the old ID's epic is Complete and the code may already do what the successor says (the
    TOR-ID mode's first two cases), add: `"The code may already satisfy it, so the epic can be
    small — verify and retarget the tests."`
  - Options: `["Run /peak-workflow:add now", "Leave it for /peak-workflow:plan-project", "I'll do it later"]`
- **Each `removal = "code"` retire record**:
  - Question: `"<CR-ID> retires <TOR-ID(s)>, but the code is still there. Plan a removal epic now with /peak-workflow:add?"`
  - Options: `["Run /peak-workflow:add now", "Leave it for /peak-workflow:plan-project", "I'll do it later"]`

- **Each `removal = "tests"` retire record** — no question: print `/peak-workflow:quick-fix Clear
  the citations of <TOR(s)> retired by <CR-ID>` to run after this branch merges, and each
  `CLAUDE.md` line that should now hold the rule (a hand edit).

- **After a Restore whose code or tests still follow the unrecorded edit**:
  - Question: `"<TOR-ID> is back to its verified text, but <files> still do <edited behavior>. Fix the code with /peak-workflow:quick-fix after this branch merges?"`
  - Options: `["Print the quick-fix and reverify commands", "I'll handle it"]` — print
    `/peak-workflow:quick-fix <TOR-ID>: make the code match the restored requirement (<detail>)`,
    then `/peak-workflow:wrapup-epic <epic> reverify <TOR-ID>` to run after it merges (a Restore
    writes no record, so nothing else will remind anyone);
    it runs on `develop` after this branch merges, so never dispatch it from here.

On "Run /peak-workflow:add now", invoke `Skill({ skill: "peak-workflow:add", args: "<args>" })`
with `<args>` = `"<successor ID(s)> — <title>"` for a successor, or `"removal epic for <CR-ID>:
<record title>"` for a removal. Offer "Leave it for /peak-workflow:plan-project" only when
plan-project runs next (greenfield / brownfield); in TOR-ID mode drop it. An answer other than
running `/add` leaves the item visible: `/peak-workflow:status` lists the successor as an
unplanned requirement, and `check` reports a missing removal epic (finding F).

**Do NOT commit.** Greenfield / brownfield: the full planning sequence (`discover` → optional `mockup` →
`capture-requirements` → `plan-project` → optional `add`) runs on the `docs/` branch before
the user merges. The merge (solo or team PR) is the approval gate for the entire requirements
and plan as a unit. TOR-ID mode: nothing else follows; the user commits and merges — except a
**plan step** (Add mode's commits in 3E item 4 are one), which commits its files by path on its `docs/amend-…` (Add: `docs/add-…`) branch with the plan's tick
(`docs(requirements): <what> (<CR-ID>)`, `Refs #N`), ships as the plan's answers say, and closes
with the orientation block (or, delegated, its report).
