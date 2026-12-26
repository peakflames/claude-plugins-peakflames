---
name: wrapup-epic
description: |
  Independent verification review of a completed epic — verifies each TOR requirement's
  Given/When/Then, closes out, and orients to next steps.
  Use after an epic is implemented and needs independent review.
  Triggers on: "wrapup epic", "verify epic", "review epic", "close epic",
  "is epic N done?", "check my work on epic N", "review what I built",
  "sign off on epic N", "close out epic N". With `reverify`, re-checks requirements of a Complete
  epic that changed since verification or failed it ("reverify epic N", "re-check TOR-…").
  Note: If the user says "I'm done with epic N", check whether the epic is "Implemented" (use wrapup) or "In Progress" (suggest /peak-workflow:pause instead).
argument-hint: "<epic-id> [reverify [TOR-… …]]"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are performing an independent verification and completion of an epic. `<id>` is the first word
of `$ARGUMENTS`. When the second word is `reverify`, run **Reverify Mode** (after the guards below)
instead of Phases 1–3 and Steps 4–5; any further words are the TOR IDs to re-check (TOR: Tool Operational Requirement, a term from RTCA DO-330). A trailing `(plan <path>, step <id>)` makes the reverify a doctor plan step: it follows the **Plan-step protocol** of `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` (R5, R6). A brief that says `Delegated step` adds its **Delegated mode**: a fresh agent is the fresh context this re-check needs, and it runs the tests that name the requirements being re-checked — more only where this skill's steps ask for it; the test-directories question is answered from `CLAUDE.md` or the plan, and an earlier reverify branch left unmerged is `FAILED` (this step's own `wip:` branch is not one: R2); owner only, parked — a bench or board confirmation, a device or real-provider check, an operator-observed look, R3.5's "is this acceptable", R1's historical-records "meaning unchanged", and Team mode's push.

Owner-facing output follows `${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: say what changes in which file and what it costs, and define a plugin term where it is first used.

You are acting as an independent reviewer — you did NOT implement this epic. Your job is to verify the implementation against the spec, close out the epic if it passes, and orient the team toward what's next.

**Verifier model (whole run).** Verification is done by a stronger model than the one that
typically implements: the model on the project `CLAUDE.md`'s `Verifier model: <model>` line, else
Opus (a family name such as `opus` matches any model of that family). This skill sets no `model:`
of its own: that frontmatter lasts only for the turn that invokes the skill, and every later turn
(after an owner's answer, or a background task finishing) runs on the session's model. The
session's model is the one your system prompt names. Check it in the Session Guard and again at the
start of every later turn of this run; when it is not the verifier model, stop as the Session Guard
says, before any further verdict, edit or commit. Never end a turn just to wait for a long command
(the full suite, an E2E run): run it in the foreground with a timeout long enough for it, or do the
work that doesn't depend on it while it runs, and take its result in the same turn. Record the model
as `<model>` in `**Verified by:**` (handoff and PR body), never left out: one model ID when every
turn ran on it; when the model changed mid-run, the model of each phase and the verdicts the other
model gave (`Verify claude-opus-5-5; Complete claude-sonnet-5-5, which gave no verdict`).

This command has three phases: **Verify**, **Complete**, and **Orient**. Do not skip ahead — each phase gates the next.

## Session Guard

**Before any other action:** check whether this conversation has already executed `/peak-workflow:start-epic <id>` or `/peak-workflow:quick-fix`, or has done any implementation work on Epic <id> (edited its source files, written its tests, or authored its `epic-<id>-implemented.md` handoff). If so, stop immediately and print:

> Wrapup must run in a fresh session so verification is independent of the implementer's context. Close this session and run `/peak-workflow:wrapup-epic $ARGUMENTS` in a new one.

Do not proceed. A verifier that shares the implementer's context inherits the implementer's rationalizations, which defeats the purpose of independent verification.

**Then check the model** (Verifier model, above). When the model your system prompt names is not
the verifier model, stop and print:

> Wrapup verifies on <verifier model>, but this session runs on <session model>. Start a new session with `claude --model <verifier model>`, or switch this one with `/model <verifier model>`, then run `/peak-workflow:wrapup-epic $ARGUMENTS` again.

Do not proceed. Two runs are exempt, because their model was chosen for them: under autopilot
(`AUTOPILOT_SCRATCH` is set) the driver starts the session on the owner's `verify` model, and a
`Delegated step` runs on the model its plan's Delegation line names. Do not stop there; record the
model, and when it is not the verifier model, say so in the verification report.

## Format Guard

**Immediately after the Session Guard:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

## Files in this skill

`SKILL.md` holds the guards, the mode chooser (the paragraph above the guards) and Phase 1's main path. The rest is in
files beside it, each read as `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/<FILE>`. A step that cites a section by number (Step 1.2,
R3, Step 2.2) means: read it in the file this table names.

| File | Holds | Read by |
|---|---|---|
| `REVERIFY_MODE.md` | Reverify Mode, R1–R6 | a `reverify` run, in place of Phases 1–3 and Steps 4–5 |
| `VERIFY_REQUIREMENTS.md` | Step 1.2 | Step 1.2, and every step that re-runs it (a Fix now, an amendment's successor, R3); Step 1.3's Tests gate for **Bench only**; the Task gate's `(look)` items (item 7) |
| `EPIC_KINDS.md` | Step 1.1 item 0 and item 4a's platform check; Step 1.3's Removal, Task and Platform check gates | a removal epic, a task epic, a platform check (R1 and R4 too) |
| `ACCESS_AND_UX_CHECKS.md` | Step 1.3's Access-control check and UX Baseline check | Step 1.3, when either applies; R3 |
| `REQUIREMENT_CHANGES.md` | Step 1.1 items 3a.2 (Disputed) and 5.2 (not live), Step 1.4b Amend requirement and Record as pending | a Disputed requirement, an anchor not live, an owner choosing Amend or Record as pending |
| `TEST_CLEANUP.md` | Step 1.4b's below-level conversion, Step 1.4c | a TOR failing only for below-level tests; Step 1.4c |
| `REPORT_TEMPLATE.md` | Step 1.5's report and its rules | Step 1.5 |
| `COMPLETE_AND_SHIP.md` | Phase 2 (2.0–2.3), Phase 3 (3.1–3.4), Step 4, Step 5 (5a, 5b) | after a PASS verdict's `Proceed` |
| `HANDOFF_TEMPLATE.md`, `PR_BODY_TEMPLATE.md` | the handoff and PR body | Steps 2.1 and 5b |

---

## Reverify Mode

`/peak-workflow:wrapup-epic <id> reverify [TOR-… …]` re-checks requirements of an epic that is
already **Complete**. Run it from `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md` in place of Phases 1–3 and Steps 4–5.

### R1: Scope
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R2: Branch
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R3: Verify
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R3.5: Notes a person should confirm
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R4: Record
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R5: Ship
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

### R6: Next steps
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REVERIFY_MODE.md`.

---

## Phase 1: Verify

Your goal is to independently confirm the implementation meets the spec. Do not trust the implementer's self-assessment — inspect the code yourself.

> **Safe to re-run:** This command is safe to run multiple times. If a previous wrapup attempt was interrupted or failed, just run `/peak-workflow:wrapup-epic N` again — it will re-verify from scratch.

### Step 1.1: Load Context

0. **A platform check runs on its own system only.** When the epic's sidecar on the base branch
   (`git show <base>:docs/implementation-plan/status/epic-<id>.md`, base `develop` > `main` > `master`)
   has `kind: task` and a `platform:` line, run this item from `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/EPIC_KINDS.md` before anything else.
1. Use the project's `CLAUDE.md` content already loaded in your system context. Do not re-read it yet — item 1a re-reads it from the working tree after checkout.
1a. **Check out the feature branch before reading any sidecar or spec content.** The sidecar and spec on `develop`/`main` may still say `Not Started` or `In Progress` — only the feature branch carries the implementer's updates. Locate the spec by filename only (no content read): `ls docs/implementation-plan/phase-*/epic-<id>-*.md`. Extract the **branch short name** from that filename: strip the directory path, the `epic-<id>-` prefix (`<id>` is an opaque string), and the `.md` suffix. For example, `epic-a3f2K7p-user-auth.md` → `user-auth`. If there is no suffix after `epic-<id>`, omit it. Then detect the branch with a reliable test — do **not** rely on `git branch --list … && echo "exists"` (always exits 0) or on `git checkout` failing silently:
   ```bash
   git show-ref --verify --quiet refs/heads/feature/epic-<id>-<short-name>
   ```
   Exit 0 = branch exists; nonzero = missing. Then:
   - If `feature/epic-<id>-<short-name>` exists, run `git checkout feature/epic-<id>-<short-name>` .
   - If it does not exist, ask via `AskUserQuestion` which branch holds the work — question
     `"There is no feature/epic-<id>-<short-name> branch. Which branch holds this epic's work?"`,
     options: the current branch, `"Let me type a branch name"`, `"Stop"`. Check out the branch
     the user names (stop if it does not exist), and call it the feature branch from here on. If
     the named branch is the base (`develop`, `main`, or `master`), run
     `git checkout -b feature/epic-<id>-<short-name>` from it instead and call that the feature
     branch — wrapup never commits on the base.
   - After checkout, check freshness (base: `develop` > `main` > `master`). If `git remote` does
     not list `origin`, skip silently. Otherwise run `git fetch --quiet origin`; if the fetch
     fails, say `Freshness check skipped — origin not reachable`. If `origin/<base>` exists, count
     `git rev-list --count <base>..origin/<base>`; if the base is behind, note it for the user now
     (`<base> is <N> commit(s) behind origin — solo shipping (Step 5a) pulls it before merging`)
     and carry it to Step 5. Verification itself runs on the feature branch and is unaffected (a task epic: except as **Before the first test** in `EPIC_KINDS.md` says).
   - After checkout, **re-read `CLAUDE.md`** from the working tree. The copy loaded at session start
     came from the base branch; an epic that changed `CLAUDE.md` (the walking skeleton resolving
     `TBD` lines, for one) is only visible after checkout.
2. Read `docs/implementation-plan/status/epic-<id>.md` to get the epic's current status. Phase 3 (Orient) loads all phase indexes and sidecars when it walks the dependency graph — Step 1.1 only needs this epic's sidecar.
3. Check the sidecar: if `status: Implemented`, proceed. If `status: In Progress`, `status: Paused`, or `status: Not Started`, inform the user that `/peak-workflow:start-epic <id>` must finish first and stop. If `status: Complete`, inform the user it has already been wrapped up — and, when any requirement it owns changed since verification or failed it, that `/peak-workflow:wrapup-epic <id> reverify` re-checks those.
3a. **Requirements Health.** The helper is always called as
    `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle` in this skill's files);
    exit 2 or 3 from it is a data or install problem — print its output and stop (exit 1 from
    `check` or `sweep` only means findings). Run once each
    and keep the output: `tor-lifecycle states --json`,
    `tor-lifecycle check --base <base> --json` (base: `develop` > `main` > `master`), and
    `tor-lifecycle sweep --json`. These read the branch's own files: when
    `git diff --name-only HEAD...<base> -- docs/requirements/changes/` lists records the base gained
    after the branch was cut, say `<base> has requirement changes this branch has not seen —
    merging <base> into the branch first.`, run `git merge --no-edit <base>` (stop and show git's
    message on a conflict), and re-run item 3a in this session — nothing read so far is the
    implementer's handoff, so independence holds. Open the report to the user with the nudge when any live
    requirement is Disputed, Changed since verified, or Verification failed — one plain sentence
    with the counts and the next command, as `/peak-workflow:status` words it. Then, in order:
    1. **Blocking findings.** Every finding with `blocking: true` (A, B, or C this branch
       introduced) blocks the wrapup. For each, ask with a fix offer, plus `Stop — epic FAILs`:
       - **A / B** — a merged requirement was edited or deleted on this branch without a record:
         `["Restore <TOR> from <base>", "Amend <TOR> (owner approval)", "Stop — epic FAILs"]`.
         Restore writes the block back from `tor-lifecycle text <TOR> --rev <base>`. Amend runs
         Step 1.4b's **Amend requirement** procedure against the edit (not for Safety — drop the
         option). Each fix is recorded in Code Review Findings (`fixed at wrapup`).
       - **C** — an ID this branch cites is neither live nor in a record: correct it to the live or
         successor ID, or remove the citation (`["Fix now", "Stop — epic FAILs"]`).

       Re-run `check --base <base>` after each fix. Other findings are warnings: count them in
       Code Review Findings.
    2. **Disputed requirements this epic touches.** When any `states` row is Disputed, run this item
       from `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REQUIREMENT_CHANGES.md`.
    3. Keep `sweep` for the Removal gate (Step 1.3) when the epic is a removal epic.
4. Read the epic spec file located in item 1a. While reading, parse the header for a `**Source:** Issue #<N>` line. If present, capture the integer `<N>` as the **source issue number** — it drives the Step 5b PR body `Closes #<N>` / `Refs #<N>` line. If no `Source:` line exists, the source issue number is unknown; skip that line later.
4a. **Load TOR Requirements.** The epic is a **removal epic** when its sidecar has a `retires:`
    line: read its `## Removal` section (record, retired IDs, code to remove, done-when) for the
    Removal gate (Step 1.3); its anchors hold only guard requirements, or the line
    `None — a removal epic; see Removal.` It is a **task epic** when its sidecar has `kind: task`:
    read its `## Done When` items for the **Task gate** (Step 1.3); its anchors hold the line
    `None — a task epic; see Done When.` (zero anchors is valid here, and item 5 does not apply). A
    task epic with no Done When item stops with start-epic Step 1 item 4a's message. A task epic
    with `platform:` and `checks:` lines is a **platform check**:
    - Its checked requirements are handled as `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/EPIC_KINDS.md` item 4a says.

    **No Requirements Anchors** — not a removal epic or a task epic, and the spec has no
    `## Requirements Anchors` section or the section lists no TOR ID: stop. `Epic <id> (<slug>) —
    <Name> has no Requirements Anchors, so there is nothing to verify it against. Re-plan it with
    /peak-workflow:add <description> (or add the requirements first with
    /peak-workflow:capture-requirements).`

    Parse the `## Requirements Anchors` table (`TOR ID | Feature File`). Settle every ID with item 5
    first; then, for each anchor, open its feature file and locate the `Scenario: [TOR-NN-XXXXXXX]`
    block with that exact ID. Read the full Given/When/Then. These become the verification
    specifications — every subsequent verification step judges the implementation against these
    Given/When/Then statements. Titles in the report, handoff, and PR body come from one
    `tor-lifecycle titles` run over the final anchors (plus any superseded ID), never from the spec.
4b. **Load Screens (UI epics only).** If the spec has a `## Screens` section, open each listed
    wireframe file (`docs/product-vision-planning/ux/wireframes/S-NN-*.html`); skip rows whose
    Wireframe is `—` (the Application menu and Window rows — their contract is the
    `ux/screens.md` row and the Desktop conventions TORs). Wireframes are planning artifacts
    approved by the `docs/` branch merge, not the implementer's handoff — safe to read blind.
    The UX Baseline check's **Wireframe fidelity** line (Step 1.3, `ACCESS_AND_UX_CHECKS.md`) checks the built screens against them, and takes the
    wireframe path verbatim from the `Wireframe` column of
    `docs/product-vision-planning/ux/screens.md` (resolved under `docs/product-vision-planning/ux/`)
    for a screen this epic changes but another epic's `## Screens` table owns — read
    `ux/screens.md` too when it exists. If neither the section nor `ux/screens.md` exists, skip
    this item without comment.
5. **Verify Requirements Anchors.** An independent reviewer loads TOR requirements first so all
   subsequent verification is judged against the requirements baseline, not the implementer's
   self-assessment. For each anchor ID, take its `states` row (item 3a):
   1. **Live** — record "Requirements Anchor verified: TOR-NN-XXXXXXX". (A row's `feature_file`
      is a bare file name; compare it with the spec cell's file name, and correct a wrong cell as
      `` `docs/requirements/<feature_file>` `` in the wrapup commit.)
   2. **Not live** — this TOR is a **FAIL** (an anchor gap): run this item from
      `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REQUIREMENT_CHANGES.md`.
6. **Do NOT read the implementer handoff yet.** `docs/implementation-plan/session-handoffs/epic-<id>-implemented.md` is the implementer's self-assessment. Reading it before you have formed your own per-TOR verdicts contaminates the review. It is read in Step 1.2b, after every verdict is recorded. (Any `epic-<id>-paused.md` handoff is likewise off-limits until then.)
7. **Conditional architecture / design-notes reads.** The Step 1.4 code review checks consistency with `docs/architecture.md` and `docs/design-notes.md` — load only what is relevant to this epic:
   - If the epic touches IPC, the database schema, or other cross-cutting concerns named in `architecture.md`'s table of contents, read the relevant section.
   - If the epic raises a decision the design notes might already have addressed, read `docs/design-notes.md`.
   - If the epic is a localized UI / copy change with no cross-cutting impact, skip both — there is no consistency surface to check, and Step 1.4 simply records "no architectural surface affected".
8. The feature branch is already checked out (item 1a) — every read above was made on it.

### Step 1.2: Verify Requirements (TOR IDs)
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/VERIFY_REQUIREMENTS.md`.

### Step 1.2b: Compare to Implementer's Deferrals

Only now, with every per-TOR verdict recorded, read
`docs/implementation-plan/session-handoffs/epic-<id>-implemented.md` and locate its
`## Deferrals` section.

1. **If the handoff exists but has no `## Deferrals` section**: add a warning line
   to the Step 1.5 Deferrals section — `⚠️ implementer handoff has no Deferrals section —
   disclosure could not be checked` — and proceed to item 2 with an empty Deferrals table (the
   misfiled branch still applies). The warning itself does not affect the epic verdict (legacy
   handoffs pre-date this section).
2. **For each TOR whose verdict is FAIL or CANNOT VERIFY** (one Deferrals-table row each;
   `Count:` is the number of rows — a row survives a later Step 1.4b fix; not a platform check's checked
   requirements, which the Platform check gate alone decides, `EPIC_KINDS.md` item 4a):
   - If the TOR ID appears as a row in the implementer's Deferrals table → `Disclosed: yes`.
     Map the implementer's `Unmet` into `Unmet` (amend if your finding differs) and
     `Decision — Why → Successor epic (By, Date)` into `Implementer decision`. If the
     successor epic's spec does not exist or does not list this TOR in its Requirements
     Anchors, append ` — ⚠️ successor spec missing or does not list this TOR` to that cell.
   - Else if it appears as a Spec Deviations row, or as FAIL / CANNOT VERIFY in the handoff's
     TOR Coverage → `Disclosed: yes (misfiled)`; note where it was found.
   - Else if the handoff reported it `PASS (operator-observed pending)` and the observation did not
     match → `Disclosed: n/a (observation)` — the implementer could not have known; no
     UNDISCLOSED marker.
   - Else, when the epic has no implementer handoff at all (`handoff: —` and no
     `session-handoffs/epic-<id>-implemented.md`) → `Disclosed: n/a (no handoff)`; no UNDISCLOSED
     marker, but say in Highlights that the epic reached Implemented without a handoff.
   - Else → `Disclosed: **no**`. The Deferrals table row for this TOR reads
     `FAIL — ❌ UNDISCLOSED DEFERRAL` (or `CANNOT VERIFY — ❌ UNDISCLOSED DEFERRAL`) in the
     Verifier finding column. A mention in Key Decisions or prose ("stub for now") does not
     count as disclosure — only a row does; quote the mention in the row so the reader sees it.
3. **For each TOR the implementer listed as deferred but you verified as PASS:** add a
   Highlights bullet `✅ TOR-… — disclosed as deferred but verified PASS` — no table row, no
   penalty, but it is worth the reader's attention.

Undisclosed deferrals are the specific failure mode this step exists to catch. Never soften
one into a Highlights bullet or a Known Issue — it gets its own row, marked as above.

### Step 1.3: Run Quality Gates

Read the **Verification & Quality Gates** section from `CLAUDE.md`. Run every applicable check independently — first the **Tests** gate, the full test command `CLAUDE.md` lists, in the foreground or collected in this same turn (Verifier model, above: never end the turn to wait for it); a run that flashes or drives a board, or runs `tests/hil/`, first follows **Bench only** in `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/VERIFY_REQUIREMENTS.md`, even when Step 1.2 had nothing to check (web and static SPA projects: before `bun run test:e2e`, run
`bunx playwright install chromium`, which does nothing when the browser is already present; a run
failing with *Executable doesn't exist* means run it again and continue — a missing browser is not
CANNOT VERIFY. If `playwright-cli` reports a missing browser, run the install command its
own `--help` gives):
- Build check
- Check (typecheck, lint, deadcode — e.g. `bun run check`), when the section has a **Check** row
- Visual verification (if UI was changed) — web: `playwright-cli`; desktop: the Playwright Electron harness
- Brand compliance via the project's brand guidelines skill (if UI was changed and a brand skill is configured)
- Console check (if UI was changed) — web: `playwright-cli`; desktop: the renderer console captured by the Playwright Electron harness
- UX Baseline check (if UI was changed and `CLAUDE.md` has a **UX Baseline** section) — see `ACCESS_AND_UX_CHECKS.md`
- Access-control check — on routes that return or change records (if `CLAUDE.md`'s `**Product shape:**` block records
  `**Access rule:** owner-or-permitted-role`, or its Tech Stack records
  `Auth: local accounts now, org SSO deferred`, and this epic touched user data) — see `ACCESS_AND_UX_CHECKS.md`
- Removal gate (removal epics only) — see `EPIC_KINDS.md`
- Task gate (task epics only) — see `EPIC_KINDS.md`; read its **Before the first test** before running any gate
- Platform check gate (platform checks only) — see `EPIC_KINDS.md`
- Deferred-value check (walking-skeleton epic only): `grep -nE 'TBD — set by the walking-skeleton epic|— unconfirmed|Board: not chosen|\*\*Not decided yet:\*\*' CLAUDE.md`
  on the feature branch must return nothing. Any hit is a FAIL — the skeleton owns resolving
  every one

The Removal gate, Task gate and Platform check gate are in `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/EPIC_KINDS.md`; the Access-control
check and UX Baseline check are in `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/ACCESS_AND_UX_CHECKS.md`. Read each that applies to this epic.

**Gate discrepancies are findings.** After running the gates, compare each result against the
implementer handoff's *Verification Results (self-assessment)* section (the handoff is already
open from Step 1.2b; skip this comparison when the epic has no implementer handoff). Any gate the handoff reports as PASS that does not pass now is a named
Code Review finding in Step 1.5: `⚠️ GATE DISCREPANCY: <gate> — handoff reports PASS, reproduces
FAIL (<one-line detail>)`. Report it even when the failure predates this epic — the discrepancy
is the finding, not the failure's age.

### Step 1.4: Code Review

Review the implementation for:
- Adherence to patterns established in previous epics and documented in `docs/reference/`
- Security concerns (input validation, injection, secrets handling), including each item in
  `CLAUDE.md`'s **Security Baseline** section where the project type makes it applicable
- Error handling completeness
- Logging adequacy
- **UI epics:** screens compose from the skeleton's app shell and design system — no second
  component library, no ad-hoc colors or spacing outside the token file, and any theme change
  made in the global stylesheet's CSS-variable tokens rather than in generated component files
- Consistency with whichever of `docs/architecture.md` and `docs/design-notes.md` were loaded conditionally in Step 1.1 item 7. If neither was loaded (the epic had no cross-cutting surface), record "no architectural surface affected" and move on.

### Step 1.4b: Fix, Defer, or Stop

**Verdict rule.** Per-TOR verdicts are **PASS / FAIL / CANNOT VERIFY** only — there is no
"pass with exceptions". The epic verdict is **PASS** if and only if every TOR is PASS (including
TORs fixed or amended during this wrapup; a platform check's checked requirements are not judged
here — the Platform check gate alone decides them) or every remaining non-PASS TOR carries a **human
waiver** or a **pending record** written here, AND every quality gate from Step 1.3 passes
(including any `GATE DISCREPANCY`, the Removal gate, the Task gate, and the Platform check gate —
where a requirement left for later counts as passing, its failing tests skipped on that system
only; a failure the user accepted as pre-existing,
below, counts as passing), AND Step 1.1 item 3a left no blocking
finding or unresolved overdue Disputed requirement. Otherwise the epic verdict is **FAIL**.

**Failing quality gates first.** For each gate that failed in Step 1.3, ask
`"<gate> failed: <line>: <evidence>. Recommendation: <Fix now | Stop> — <one clause why>. How to proceed?"`
with options `["Fix now", "Stop — epic FAILs"]` only — a gate cannot be deferred. On Fix
now, apply the fix and re-run that gate; if it still fails, the epic verdict is FAIL. Record the
outcome in Code Review Findings (`fixed at wrapup` or `unfixed — epic FAILs`).

**A failing check this epic did not cause.** (Not in a platform check for a test that cites a
checked requirement: the Platform check gate alone decides that one.) Before asking about a failing gate or test, check
whether this epic's change touches it (`git diff --name-only <base>...HEAD` against the failing
tests and the code they exercise). If it does not, run just the failing tests on the base, in a
scratch worktree (`git worktree add --detach <scratch> <base>`: detached, so it never holds
`<base>` itself; remove it after with `git worktree remove --force <scratch>`). Under autopilot,
`<scratch>` is `"$AUTOPILOT_SCRATCH/wt-base"`. If they fail the same way
there, ask exactly
`"<gate> failed on <tests>, which this epic did not change, and they fail the same way on <base>: <evidence>. Recommendation: <Accept as pre-existing | Fix on this branch> — <one clause why>. How to proceed?"`
with options `["Accept as pre-existing", "Fix on this branch", "Stop — epic FAILs"]`, in place of
the question above. **Accept as pre-existing** is not a FAIL: the gate counts as passing for the
verdict rule, and the failure is listed under the report's **Seen but not fixed** section with the
base evidence (`<tests> — fail the same way on <base> (<base sha>): <evidence>`). **Fix on this
branch** fixes it as Fix now does. If they pass on the base, or this epic's change touches them, it
is this epic's failure: ask the question above. This applies to an interactive wrapup too.

**Only below-level tests — converted without asking.** A TOR whose verdict is FAIL for this one
cause (`only below-level tests`, Step 1.2 item 3 **Level**; a below-level test that itself fails, for
example a component test run in a directory with no DOM, is the same single cause) is not put to
the user: convert it as
`${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/TEST_CLEANUP.md` says.

A substantive finding is never filed as a follow-up by default — it is put to the user as a
decision, at the moment it is cheapest to act on. For each TOR whose verdict is FAIL or CANNOT
VERIFY, use `AskUserQuestion` (one question per TOR, all asked before the report is rendered):
- Question: `"TOR-<NN-XXXXXXX> is <FAIL | CANNOT VERIFY>: <what is unmet>. Recommendation: <Fix now | Defer | Requirement is wrong | Stop> — <one clause why>. How to proceed?"`
- Options: `["Fix now", "Defer — depends on a later epic", "The requirement may be wrong, not the code", "Stop — epic FAILs"]`

`The requirement may be wrong, not the code` is never offered for a requirement under the `# Safety`
banner (its `states` row has `safety: true`), nor for an anchor gap (Step 1.1 item 5). When chosen,
ask `"How should TOR-<NN-XXXXXXX> change?"` with
`["Amend requirement (owner-approved)", "Record as pending", "Back"]` (Back re-asks the first
question).

The recommendation is mandatory — never ask without one. Recommend **Defer** only when the
eligibility rule below is met.

**Only an option the user selects counts.** A free-text reply that does not name one of the
offered options ("ok", "proceed", "fine") is not consent to defer — re-ask.

**A defect in this epic's own work that no requirement or gate covers is asked too** (wrong copy
on a screen, a stray character, a broken layout at one width, a console error): never filed as a
follow-up. Ask `"Seen but not fixed yet: <what, where>. Recommendation: <Fix now | Leave as is> —
<one clause why>. How to proceed?"` with options `["Fix now", "Leave as is", "Stop — epic FAILs"]`,
one question per defect, starting with those exact words. On Fix now, fix it, re-run the affected
gates, and record it in Code Review Findings as `FIXED DURING WRAPUP — <what changed>`. On Leave as
is, list it in the report's **Seen but not fixed** section. A defect that is not this epic's (the
machine, an earlier epic, test data) is not asked: list it there with where it comes from. This
applies to a manual wrapup too. A defect is never a reason to change the epic verdict unless the
user answers Stop.

- **Fix now** — always offered; the human decides. For an anchor gap (Step 1.1 item 5), Fix now is the
  one item 5.2 names in `REQUIREMENT_CHANGES.md`, and Defer is not offered. Otherwise apply the fix, remove any
  `Deferred: <TOR-ID>` skip/xfail marking the implementer left on the test, re-run Step 1.3
  for the affected gates, then re-run Step 1.2 for this TOR only and replace its verdict. The TOR's
  Deferrals row is **kept** with Verifier finding `FIXED DURING WRAPUP — <what changed>` and
  `Waived by / Date / Reason` set to `—`; the TOR shows `PASS` in Requirements Implemented.
  This is the one place the verifier writes code it then verifies — the row is how the human
  sees that. If the implementer's Deferrals row names a successor epic, also remove the TOR's
  row from that epic's Requirements Anchors and its ID from
  `docs/implementation-plan/status/epic-<succ>.md` `requirements:`, and stage those files —
  a fixed TOR must not keep two owners. If the fix does not bring the TOR to PASS, re-ask with
  only `Defer` / `Stop`.
- **Defer** — a waiver. Eligible only when the Then clause depends on code a later epic creates.
  **Never eligible for a TOR under the `# Safety` banner** — its only options are Fix now or Stop;
  an epic that drives an output never closes without the safeguard for it.
  Ask `"Which later epic creates the code this Then clause depends on?"` — if the implementer's
  Deferrals row (Step 1.2b) already names a successor, offer it as the default. Judge
  eligibility on that answer: "larger than expected", "tedious", or "out of scope" name no
  epic and are not eligible. When not eligible, re-ask:
  `"Defer is not eligible for TOR-<NN-XXXXXXX>: <reason> is not a dependency on a later epic. How to proceed?"`
  with options `["Fix now", "Stop — epic FAILs"]`.
  When eligible (`<succ>` named): run `ls docs/implementation-plan/phase-*/epic-<succ>-*.md`.
  If no spec exists, or its anchors say `None — waiting for a decision`, Defer is not available — re-ask as above. If the spec exists but its
  Requirements Anchors table does not list this TOR, append the row and add the TOR ID to
  `docs/implementation-plan/status/epic-<succ>.md`'s `requirements:` field. Then fill the
  TOR's `Waived by / Date / Reason` cell (`Waived by` is `git config user.name`; `Reason` ends
  with `→ epic <succ>`). The TOR displays as `WAIVED` in the Requirements Implemented table —
  a display state for a waived FAIL / CANNOT VERIFY, not a fourth verdict.
- **Amend requirement (owner-approved)** and **Record as pending** — read and run them from
  `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REQUIREMENT_CHANGES.md` when the owner chooses one.
- **Stop** — the epic FAILs. Still ask about every remaining non-PASS TOR so the report is
  complete.

An undisclosed deferral **may** be fixed, waived, amended, or recorded as pending, but its `Disclosed: **no**` mark stays in
the table permanently — fixing or waiving forgives the gap, not the silence. The one exception is a TOR
converted for only below-level tests: its conversion row replaces its Step 1.2b row and is not counted
as undisclosed (`TEST_CLEANUP.md`, the conversion's item 4).

### Step 1.4c: Remove Redundant Tests
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/TEST_CLEANUP.md`: skipped in Reverify Mode, and when Step 1.4b
ended in Stop or the verdict, after Step 1.4b's conversions, is FAIL.

### Step 1.5: Present Verification Report

Present a consolidated report to the user. The report has three jobs: deferrals first (the one thing an operator must not miss), a fast skim below that (counters), then a reviewer-friendly narrative (Highlights + Conclusion).

The report, its column rules and how to write its Highlights are in `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/REPORT_TEMPLATE.md`: read it and fill it in.

**If the verdict is FAIL:** Stop here, on the feature branch (a stop that wrote nothing, like the
Step 1.1 item 3a stops, says where it leaves the session). List the specific items that need to be fixed — TORs already fixed during this wrapup are re-verified and not on that list. Do NOT proceed to Phase 2. Tell the user: make the fixes (re-run `/peak-workflow:start-epic <id>` on the same branch, or fix by hand), then run `/peak-workflow:wrapup-epic <id>` again in a fresh session. Any fix or Change Record written during this wrapup is uncommitted on the feature branch — say so, so it is not lost.

**If the verdict is PASS:** ask via `AskUserQuestion` `"Verdict PASS. Proceed to Phase 2 (complete and ship)?"` — `["Proceed", "Stop"]`.

---

## Phase 2: Complete

On `Proceed`, read `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md` and run it to the end. Its steps:

### Step 2.0: Capture Manual Verification
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 2.1: Write the Handoff File
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 2.2: Update Status Sidecar
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 2.3: Commit
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

## Phase 3: Orient
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 3.1: What's Now Unblocked
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 3.2: Parallelization Opportunities
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 3.3: Recommended Next Action
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 3.4: Outstanding Items
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

## Step 4: Refresh Documentation
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

## Step 5: Ship to Base Branch
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 5a: Solo mode
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.

### Step 5b: Team mode
In `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/COMPLETE_AND_SHIP.md`.
