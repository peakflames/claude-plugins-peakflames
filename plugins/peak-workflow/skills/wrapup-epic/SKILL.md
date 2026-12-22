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
instead of Phases 1–3 and Steps 4–5; any further words are the TOR IDs to re-check (TOR: Tool Operational Requirement, a term from RTCA DO-330). A trailing `(plan <path>, step <id>)` makes the reverify a doctor plan step: it follows the **Plan-step protocol** of `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` (R5, R6). A brief that says `Delegated step` adds its **Delegated mode**: a fresh agent is the fresh context this re-check needs, and it runs the tests that name the requirements being re-checked — more only where this skill's steps ask for it; the test-directories question is answered from `CLAUDE.md` or the plan, and an earlier reverify branch left unmerged is `FAILED`; owner only, parked — a bench or board confirmation, a device or real-provider check, an operator-observed look, R3.5's "is this acceptable", R1's historical-records "meaning unchanged", and Team mode's push.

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

---

## Reverify Mode

`/peak-workflow:wrapup-epic <id> reverify [TOR-… …]` re-checks requirements of an epic that is
already **Complete** — after a requirement changed since it was verified (finding D), after a
failed reverify (Verification failed) once the code is fixed, to give the look a requirement was
merged without (its `states` row has `not_observed`; `/peak-workflow:status` lists it under Left
for Later), to have a person confirm what a reviewer or the final check noted as not proven
(an `unconfirmed-…:` line in the sidecar; `states` row `unconfirmed`, or `unconfirmed_epics`),
or to record that an earlier PASS was wrong. It never reopens the epic: the sidecar's `status:` line does not change.

The Session Guard and Format Guard above apply unchanged (verification stays independent: a
fresh session, blind to the implementer handoff — reverify never reads one). The helper is called
as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle`); exit 2
or 3 is a data or install problem — print its output and stop (exit 1 from `check` only means it
has findings). Run these steps instead of Phases
1–3 and Steps 4–5.

### R1: Scope

1. Read `docs/implementation-plan/status/epic-<id>.md` on the base branch (`develop` > `main` >
   `master`, after `git checkout <base>` and — if `origin/<base>` exists —
   `git pull --ff-only origin <base>`).
   - Not `status: Complete` → stop: `Reverify is for Complete epics. Epic <id> is <status> —
     reverify applies only after /peak-workflow:wrapup-epic <id> has completed it.`
   - `requirements: —` → stop: `Epic <id> lists no requirements, so there is nothing to
     re-verify. Re-plan the work with /peak-workflow:add.` — unless the epic is a **platform
     check** (`kind: task` with `platform:` and `checks:` lines): then read **Platform check** below.
2. Run `tor-lifecycle states --json`. The **scope** is the TOR IDs given after `reverify`, else
   every requirement this epic owns (`epic` = `<id>`) whose state is **Changed since verified**
   or **Verification failed** (a Disputed one counts by its `underlying_state`).
   - A named ID the epic does not list in `requirements:`, or lists but waives → stop and say
     which epic owns it (`states` row `epic`).
   - A named ID that is not live → stop with its `tor-lifecycle titles` line: superseded or
     retired requirements are history — the successor is re-checked through its own epic.
   - **Notes to confirm.** Every requirement of this epic whose row has `unconfirmed` is in
     scope as **note only** when it counts as verified, whether it was named or not: R3 does not
     re-check its verdict (unless the person asks for that); R3.5 handles its note. A
     requirement that has a note and is also Changed since verified or Verification failed is
     re-checked as usual, and R3.5 follows. An entry for this epic in `unconfirmed_epics` is
     handled in R3.5 too and needs no requirement in scope.
   - Default scope empty and no note to confirm → stop: `Every requirement Epic <id> owns is verified — nothing to
     re-check.` (Run the sidecar C check below first; when it fires, print its message instead.)
   - A named ID that is Verified is allowed: re-checking it records a past false PASS as data.
   - A scoped ID whose `states` row has `historical_records` → say `<TOR> was edited before 3.0
     (<CR-IDs>) without test evidence; a PASS accepts that edit as same meaning` and ask via
     `AskUserQuestion` `["Meaning unchanged — re-verify", "Stop — decide it with
     /peak-workflow:capture-requirements <TOR>"]` (skip the question when capture-requirements' "Meaning unchanged — re-verify
     instead" was chosen for that TOR — in this session, or as the command the user is running).
   - A Disputed requirement in scope → say it is known to be wrong (`<CR-ID>`, `<N>` days) and
     that a PASS does not resolve the dispute.
   - Run `tor-lifecycle check --json`. A scoped ID with an **A** finding (edited without a Change
     Record) → stop: `<TOR> was edited without a Change Record — decide whether its meaning changed
     with /peak-workflow:capture-requirements <TOR> first; a reverify PASS would ratify the edit.`
     (Name the other scoped IDs so the user can re-run with just those.)
   - A **C** finding whose `path` is this epic's sidecar (a non-ID entry in `requirements:`) →
     stop and print its message: `tor-lifecycle mark` refuses that sidecar, so R4 could not record
     the verdicts. Re-run reverify after that `docs/` branch merges (when the named IDs or the
     default scope still hold a requirement that is not Verified).
3. Print the scope as `TOR-… — <title> (<state>)` from one `tor-lifecycle titles` run, with the
   epic as `<id> (<slug>) — <Name>`.

**Platform check.** A platform check owns no requirement: it re-checks other epics' requirements
on one system and keeps the results in its own `checked-TOR-…:` lines. In place of item 2:
- This computer must be that system — the same comparison as Step 1.1 item 0; otherwise stop
  with its message.
- Run `tor-lifecycle checks <id> --json`. The scope is the TOR IDs given after `reverify` (each
  must be one of its `requirements` rows — otherwise stop and say what this epic checks), else
  every row whose `state` is `failed`, `passed (stale)` or `not checked`. Empty → stop:
  `Every requirement Epic <id> checks passed on <platform> at its current text — nothing to re-check.`
- The `check` A finding and `historical_records` rules of item 2 apply; the Disputed, note and
  C-finding rules do not.

R3 runs as written (on this computer). A requirement whose tests here are still skipped with
`Deferred: <TOR> on <platform>` is a FAIL (`its test is still skipped here`): the fix switches
them back on. In R4, record with `mark <id> --checked-pass <TOR> … --checked-fail <TOR> "<what
differs>"` (no `--reverified`). A FAIL goes through Step 1.3's **Platform check gate** questions
first, without Fix now (reverify fixes nothing; code fixes go through `/peak-workflow:quick-fix`),
and is recorded only when the owner leaves it for later — then put the `Deferred: <TOR> on
<platform>` skip back on its failing tests here, the one test change reverify makes (committed in
R5); "Stop" records nothing. When the earlier
`checked-TOR-…:` reason carries `(#<N>)`, keep that number and do not offer a new issue. When a PASS replaces
a `FAIL … (#<N>)` line, R6 asks `"TOR-… now passes on <platform>. Close issue #<N>?"` with
`["Close it", "Leave it open"]` (not under autopilot) and on Close runs `gh issue close <N>
--comment "Passes on <platform>: re-checked by /peak-workflow:wrapup-epic <id> reverify."`.

### R2: Branch

Create `hotfix/verify-epic-<id>-<short-name>` from the base (`<short-name>` from the spec file
name, as in Step 1.1 item 1a). If it already exists with commits the base does not have
(`git rev-list --count <base>..<branch>` > 0), stop: `An earlier reverify of Epic <id> is not merged
yet (<branch>) — merge or delete it first.` An existing branch with no such commits is a leftover:
delete it and create it fresh.

### R3: Verify

- Load each scoped requirement's Given/When/Then with `tor-lifecycle text <TOR>`, and resolve
  `<test-directories>` as Step 1.2 item 2 does. In Step 1.2, read "the Requirements Anchors" as
  this scope, and its "re-run `/peak-workflow:wrapup-epic <id>`" as
  `/peak-workflow:wrapup-epic <id> reverify <scope>`.
- Run **Step 1.2** for each (tests by grep, mirror check, run, source inspection, UI and device
  rules) — no other Phase 1 step. Record PASS / FAIL / CANNOT VERIFY.
- Run the **Tests** gate from Step 1.3 (the full test command `CLAUDE.md` lists), and the **UX
  Baseline check** only when a scoped requirement names a screen (`S-NN`) or sits under the
  `# UX Baseline` banner — checked on the `S-NN` screens the scoped requirements name, not every
  screen of the epic. No code review, no docs refresh, no test removal (Step 1.4c), no Fix now — reverify records results;
  code fixes go through `/peak-workflow:quick-fix`.

### R3.5: Notes a person should confirm

Skip when neither a scoped requirement has `unconfirmed` nor `unconfirmed_epics` names this
epic. Otherwise, for each note (several notes on one line are separated by ` | `): say in plain
words what was noted and why no test could settle it, show what the person can look at to judge
it (the file, the screen, the data the note names; when the note names a `look.html`, send that
page with `SendUserFile` when the tool exists, otherwise name its path), and ask via `AskUserQuestion`:
`"<the note>. Is this acceptable as it is?"` with `["Yes — acceptable", "No — it needs work",
"I can't judge this now"]`.
- **Yes** for every note on that line → R4 adds `--confirmed <TOR>` (or `--confirmed epic`).
- **No** on a requirement's note → that requirement is a FAIL in R4, with the person's reason;
  add `--confirmed <TOR>` as well (the failure now carries it). **No** on an epic's note → the
  note stays; say the next step is `/peak-workflow:triage <the note, and what they said>`,
  which sizes the work.
- **I can't judge this now** → the note stays; nothing is recorded for it.

### R4: Record

Run `mark` once, repeating the flag per ID — `--pass` for each PASS, `--fail <TOR> "<reason>"` for
each FAIL or CANNOT VERIFY (a CANNOT VERIFY reason starts `CANNOT VERIFY:`):

```bash
sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" mark <id> --pass TOR-A --pass TOR-B --fail TOR-C "<reason>" --reverified
```

- **PASS** writes the requirement's `verified:` line at its current fingerprint and drops any
  `unverified:` line. **FAIL** removes its `verified:` line and writes
  `unverified: TOR: <today> <reason>`. `reverified:` is set to today either way.
- A scoped requirement whose `states` row had `not_observed`, and that the person here still
  cannot look at (wrong machine, no device, no account): do not record it as CANNOT VERIFY. Keep
  what it is — `--fail <TOR> "NOT OBSERVED — <what a person must still do>"` — so it stays under
  Left for Later with the same next step, not under "fix the code first". A look that was done
  and shows the Then is not met is an ordinary FAIL.
- A failed Tests gate makes every scoped requirement whose tests failed a FAIL.

Before running it, note each scoped requirement's previous sidecar line (its `unverified:` date and
reason, if any) for the handoff's **Was** column — `mark` replaces it. Then write
`docs/implementation-plan/session-handoffs/epic-<id>-reverified-<today>.md`; if that file already
exists (a second reverify today), append a `---` line, then the full block below again (heading included) — never overwrite it:

```markdown
# Epic <id>: <Name> — Reverified <today>

**Verified by:** `/peak-workflow:wrapup-epic <id> reverify` (model: <model>, fresh session)

| TOR ID | Title | Was | Verdict | Evidence |
|--------|-------|-----|---------|----------|
| TOR-… | <title> | Changed since verified | PASS | tests/test_x.py:12, src/x.py:40 |
| TOR-… | <title> | Verification failed (<old date>: <old reason>) | FAIL | <one-line reason> |

Tests gate: PASS / FAIL (<summary>). UX Baseline: <PASS / N/A — no UI requirement in scope>.
<per Disputed requirement in scope:> Disputed: <TOR> (<CR-ID>, <N> days) — this PASS does not resolve it.
```

### R5: Ship

Commit the sidecar and the reverified handoff:
`chore(epic-<id>): reverify <TOR-list> — <N> PASS, <M> FAIL`. A plan step also ticks its
sub-box for each re-checked TOR in the plan file (and the step's own box once every sub-box is
ticked) in this commit, with the plan's `Refs #N` / `Closes #N` line. Then ship exactly as
`/peak-workflow:quick-fix` Step 4 item 6 does — ask solo or team (neutrally, every time — with no `origin` remote, skip the question: `No remote — shipping solo (local merge).`; a plan step uses the plan's answer instead); solo
merges `--no-ff` into the base (message `chore(epic-<id>): merge <branch> — reverify <TOR-list>`)
and deletes the branch, team pushes and opens a PR (title
`verify(epic-<id>): <TOR-list>`, body = the handoff's table plus `🤖 Generated via
/peak-workflow:wrapup-epic reverify`). Never push in solo mode.

### R6: Next steps

- For each FAIL: `The code does not meet <TOR>: fix it with /peak-workflow:quick-fix <request>,
  then reverify again in a fresh context (a new session, or a new agent)` — or, when the requirement (not the code) is what is
  wrong: `/peak-workflow:capture-requirements <TOR>`.
- For each Disputed requirement in scope: `<TOR> is still disputed (<CR-ID>) — settle it with
  /peak-workflow:capture-requirements <TOR>` (after a PASS, **Uphold** closes it when the
  requirement stands).
- `Run /peak-workflow:status to see the updated Requirements Coverage.`
- A plan step: the orientation block of the plan template, read from the plan file after its tick.

---

## Phase 1: Verify

Your goal is to independently confirm the implementation meets the spec. Do not trust the implementer's self-assessment — inspect the code yourself.

> **Safe to re-run:** This command is safe to run multiple times. If a previous wrapup attempt was interrupted or failed, just run `/peak-workflow:wrapup-epic N` again — it will re-verify from scratch.

### Step 1.1: Load Context

0. **A platform check runs on its own system only.** Read the epic's sidecar on the base branch
   (`git show <base>:docs/implementation-plan/status/epic-<id>.md`, base `develop` > `main` >
   `master`). When it has `kind: task` and a `platform:` line, compare that system with this
   computer's before anything else (no checkout, no merge). The `platform:` words name Windows
   (`Windows`, `Win11`), macOS (`macOS`, `Mac`, `OS X`) or Linux (`Linux`, or a distribution:
   Ubuntu, Debian, Fedora, Arch, Mint, RHEL, CentOS); `uname -s` gives `Darwin` (macOS), `Linux`,
   or `MINGW…`/`MSYS…`/`CYGWIN…` (Windows; so does `$OS` = `Windows_NT`). Different, or words
   naming none of the three: stop with `Epic <id> (<slug>) — <Name> is a platform check on
   <platform>; this computer runs <OS>. Verify it on a <platform> computer — a result from
   another system is not this check's.`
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
     and carry it to Step 5. Verification itself runs on the feature branch and is unaffected.
   - After checkout, **re-read `CLAUDE.md`** from the working tree. The copy loaded at session start
     came from the base branch; an epic that changed `CLAUDE.md` (the walking skeleton resolving
     `TBD` lines, for one) is only visible after checkout.
2. Read `docs/implementation-plan/status/epic-<id>.md` to get the epic's current status. Phase 3 (Orient) loads all phase indexes and sidecars when it walks the dependency graph — Step 1.1 only needs this epic's sidecar.
3. Check the sidecar: if `status: Implemented`, proceed. If `status: In Progress`, `status: Paused`, or `status: Not Started`, inform the user that `/peak-workflow:start-epic <id>` must finish first and stop. If `status: Complete`, inform the user it has already been wrapped up — and, when any requirement it owns changed since verification or failed it, that `/peak-workflow:wrapup-epic <id> reverify` re-checks those.
3a. **Requirements Health.** The helper is always called as
    `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle` below);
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
    2. **Disputed requirements this epic touches.** (A platform check does not touch a checked
       requirement by adding its `Deferred: <TOR> on <platform>` skip: an overdue dispute on one
       is listed in the report, not asked.) It *touches* a requirement when its sidecar
       `requirements:` lists it, or the branch changed a test that cites it
       — a line the branch added cites it:
       `git diff -U0 <base>...HEAD -- <test-directories> | grep '^+' | grep -oE 'TOR-[0-9]{2}-[A-Za-z0-9]{7}' | sort -u`
       (`<test-directories>` as in Step 1.2 item 2).
       For each touched requirement whose `states` row is Disputed:
       - **Safety** (`dispute.safety: true`) — stop, epic FAILs: `<TOR> is a Safety requirement
         known to be wrong (<CR-ID>). This branch touches it, so it cannot ship until the
         requirement is resolved on a docs/ branch: /peak-workflow:capture-requirements <TOR>.`
         Renewal does not lift this, and no in-branch amendment is offered. No report is rendered
         and nothing is written; run `git checkout <base>`. If the branch only cites it in passing,
         removing that citation in an implementer commit and re-running wrapup in a fresh session
         also clears this.
       - **Overdue** (`dispute.overdue: true`) — ask
         `"<TOR> — <title> has been disputed for <N> days (<CR-ID>: <record title>). It must be settled before this epic ships."`
         with `["Uphold it — the requirement stands as written", "Amend it on this branch (owner approval)", "Renew the pending record", "Stop — epic FAILs"]`.
         **Uphold** writes an `uphold` record (`capture-requirements` L5 choice 6, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`; the
         `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md` uphold shape) with `approved_via = "wrapup"`, `approved_by` =
         `git config user.name`, `refs = ["<open CR-ID>", "epic <id>"]`, `fingerprint` from
         `tor-lifecycle text <TOR> --json`, `title` = what stands (one line), the open record's
         `keywords` plus 1–3 from the reason, a `CR-` suffix generated as in Step 1.4b Amend item 2,
         and the reason — ask `Why does <TOR> stand as written? (one sentence — it becomes the
         record's reason)`. Validate it. The dispute closes and the feature file is untouched;
         an uphold verifies nothing, so when this branch changed a test citing it, add
         `/peak-workflow:wrapup-epic <owning epic> reverify <TOR>` to Step 3.4.
         **Amend** runs Step 1.4b's **Amend requirement** procedure with the pending record's
         ID in the new record's `refs`. **Renew** writes a new `pending` record (the
         `CHANGE_RECORD_TEMPLATE.md` pending shape): `refs = ["<open CR-ID>", "epic <id>"]`, `owner`
         = the open record's owner unless the user names another, `approved_by` = `git config
         user.name`, `approved_via = "wrapup"`, `fingerprint` from `tor-lifecycle text <TOR>
         --json`, `title` = `<open title> (renewed)`, the open record's `keywords` topped up to 3–6
         from the reason, and the `reason` the owner gives; validate it. Each is listed in Requirement Changes.
       - **Under the threshold** — a warning: list it in the report's Requirement changes section
         and the PR body (`Disputed: <TOR> (<CR-ID>, <N> days, due after <threshold> days)`).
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
    - Item 0 has already confirmed this computer is the system its `platform:` line names.
    - Run `tor-lifecycle checks <id> --json`; exit 1 → stop with each of its `problems`. Its
      `requirements` rows are the **checked requirements**: Step 1.2 verifies each of them on this
      computer exactly as it verifies an anchor (read "the anchors" there as this list), and the
      **Platform check gate** (Step 1.3) decides what a FAIL means. They belong to their owning
      epics: no Amendment, deferral, waiver or pending record here, and their owners' files are
      never edited. A checked requirement's FAIL is decided only by the Platform check gate: Step
      1.2b's comparison and Step 1.4b's per-TOR question skip it, and it never gets a Deferrals row.
    - **No Requirements Anchors** — not a removal epic or a task epic, and the spec has no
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
    Step 1.3's **Wireframe fidelity** line checks the built screens against them, and takes the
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
   2. **Not live** — this TOR is a **FAIL** (an anchor gap); run `tor-lifecycle titles <TOR>` and
      put it to Step 1.4b with the matching **Fix now**:
      - **Superseded** (`superseded in CR-… by TOR-…`; follow the chain to live successors) —
        `Fix now` = **replace with successor** (recommended): put the successor(s) in its place in
        this epic's spec anchors and sidecar `requirements:` line (unless a successor's `states`
        row names another epic — then Fix now is unavailable: say so and offer Stop), then run
        Step 1.2 against the successor and record it as `FIXED DURING WRAPUP — anchor replaced:
        <old> → <successor> (<CR-ID>)`.
      - **Retired** (`retired in CR-…`) — `Fix now` = drop it from the anchors and `requirements:`
        (`FIXED DURING WRAPUP — retired anchor dropped (<CR-ID>)`). If no anchor would remain and
        this is not a removal epic, Fix now is unavailable — Stop with `Every requirement Epic <id>
        delivers was retired after it was built (<CR-IDs>). Nothing is left to verify, so this
        epic cannot be completed. Its code is removal work for /peak-workflow:add removal epic for
        <CR-ID>.` (capture-requirements refuses such a retire while the epic is Implemented, so this
        arises only from a retire written before that rule.)
      - **Unknown** (exit 1, finding C) — `Fix now` = correct the ID to the requirement the epic
        built (then verify that one) or drop it.

      These edits touch only this epic's own spec and sidecar. A Defer is never offered for an
      anchor gap.
6. **Do NOT read the implementer handoff yet.** `docs/implementation-plan/session-handoffs/epic-<id>-implemented.md` is the implementer's self-assessment. Reading it before you have formed your own per-TOR verdicts contaminates the review. It is read in Step 1.2b, after every verdict is recorded. (Any `epic-<id>-paused.md` handoff is likewise off-limits until then.)
7. **Conditional architecture / design-notes reads.** The Step 1.4 code review checks consistency with `docs/architecture.md` and `docs/design-notes.md` — load only what is relevant to this epic:
   - If the epic touches IPC, the database schema, or other cross-cutting concerns named in `architecture.md`'s table of contents, read the relevant section.
   - If the epic raises a decision the design notes might already have addressed, read `docs/design-notes.md`.
   - If the epic is a localized UI / copy change with no cross-cutting impact, skip both — there is no consistency surface to check, and Step 1.4 simply records "no architectural surface affected".
8. The feature branch is already checked out (item 1a) — every read above was made on it.

### Step 1.2: Verify Requirements (TOR IDs)

**Bench only (products that drive anything that moves or heats — mains power, a heater, a motor, a valve, an actuator).** Before any command that flashes the
board, runs it, or runs anything under `tests/hil/` — in this step's item 4, item 7, or the Step 1.3 Tests gate — ask the user in one plain question to confirm the bench setup: the equipment
unplugged from mains and any motor or actuator uncoupled from its mechanism, the output wired to an indicator lamp or dummy load instead of the real load; end stops and limit switches are
triggered by hand or a bench fixture, never by driving into the real ones. If they do not
confirm, do not run it. `HIL_BENCH=1` goes on that one command line only, right after the user
confirms for this run (e.g. `HIL_BENCH=1 <harness command>`) — never exported, never written into
`CLAUDE.md`, a script, or a config file, and never set without the confirmation. Ask it once at the start of this step when
the epic has `tests/hil/` TORs, and again only if the user changes the setup.

For each TOR ID in the epic spec's Requirements Anchors table (after Step 1.1 item 5), independently verify the
requirement is satisfied by the implementation. You are the independent reviewer — you did NOT
implement this epic. Do not trust the implementer's self-assessment.

**For each TOR ID:**

1. **Read the Given/When/Then** (loaded in Step 1.1 item 4a).
2. **Locate the test(s)** for this TOR ID by grep only:
   ```bash
   for d in <test-directories>; do grep -rl --exclude-dir=bin --exclude-dir=obj --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=out --exclude-dir=build --exclude-dir=__pycache__ --exclude-dir=.pytest_cache --exclude-dir=.venv "<TOR-ID>" "$d"; done
   ```
   where `<test-directories>` is every directory listed under **Test directories** in
   CLAUDE.md's Verification & Quality Gates section, space-separated (e.g., `tests/api tests/e2e`; if
   the line is absent, the single test directory that section names). If no directory can be
   derived (a legacy Tests row like `pytest` names none), ask once via `AskUserQuestion`:
   - Question: `"Which directories hold tests? (space-separated, E2E last)"`
   - Then offer to write the answer as the `**Test directories:**` line of the Verification &
     Quality Gates section. If the user declines, replace the loop with
     `git grep --untracked -l "<TOR-ID>" -- ':!docs'` (`--untracked` so a test file created by a
     Step 1.4b Fix now is found on the re-run).
   Also list the other `tests/*` directories that are not on that line or under one that is
   (`ls -d tests/*/`, ignoring `__pycache__`, `tests/manual` and `tests/hil`) and grep them the same way: a TOR cited only there is not "no test names TOR" — judge each
   matching test's level by item 3 **Level** (often a leftover below-level directory such as
   `tests/components`, which then follows the below-level rules rather than the FAIL below). Read the matching files.
   **Operator-observed TORs.** A TOR whose feature-file scenario carries the comment
   `# Verification: operator-observed` is traced by a checklist instead of an automated test:
   also grep `tests/manual/` (and `tests/hil/` when present) for it, whether or not those are on
   the Test directories line. The checklist names the TOR ID and restates the Given / When / Then
   as steps a person performs and what they should see. Items 3–4 apply to the checklist (it
   mirrors the Gherkin), item 7 replaces item 4 for the part only a person can observe, and any
   automated part the TOR also has (a Safety TOR's command and timing through `tests/hil/`) still
   runs under item 4.
   If the grep returns nothing in any listed directory, no test traces to this requirement —
   the TOR's verdict is **FAIL** ("no test names TOR-…"), even if source inspection finds the
   behavior implemented. Do not go looking
   in the handoff for a test. **Do not open the implementer handoff before finishing this
   step** for every TOR; it is read only in Step 1.2b.
3. **Verify the test mirrors the Gherkin structure:**
   - Given → test arranges the described preconditions
   - When → test performs the described action
   - Then → test asserts the described observable outcome. A Then about what UI text says
     (outcome form) is mirrored only by an assertion of the exact copy in that screen's
     `ux/screens.md` States block or wireframe (placeholders filled with the Given's test data);
     when the project has no `ux/screens.md` (CLI, Service, Library, Embedded, or a UI that skipped
     `mockup`), the test's own pinned text is the mirror — judge only that it asserts what the
     TOR means;
     where the TOR itself quotes text, the TOR wins. This exact-copy rule is a **gap** only for an
     assertion the work under review added or changed — by diff hunk in the epic branch's diff
     against the base, or, in reverify mode, in commits after the epic's last `verified:` change; a
     hunk that only swaps TOR IDs does not count. An older assertion of a fragment or paraphrase
     is a Code Review finding, not a gap (in reverify mode, which runs no code review, note it
     beside that requirement's evidence).
   - **Level.** A test that drives a component or function in isolation (`render(`, Testing
     Library, a DOM shim, importing the product's own modules to call one function — the block's
     **No unit tests** bullet) is a **below-level**
     test (`${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`, "Requirements-based
     tests"; the directory name is only a hint — judge by what the test drives). It is **not
     evidence**: only a system-level test, a `tests/manual/<TOR>.md` checklist or a `tests/hil`
     test counts toward PASS. When every test citing this TOR is below level, whoever wrote them,
     the verdict is **FAIL** (`only below-level tests`), which Step 1.4b converts. A below-level
     test beside a system-level one is not a FAIL: Step 1.4c removes it when the work under review
     added or changed it (same diff-hunk measure as the exact-copy rule: a hunk that only swaps TOR
     IDs does not count); an older one is a Code Review finding in Step 1.5 (in reverify mode,
     which runs no code review, note it beside that requirement's evidence).
   A test that does not faithfully mirror the Gherkin is a gap regardless of whether it passes.
4. **Run the test** yourself: the test command CLAUDE.md lists for that directory, followed by
   the specific test. The test must pass — a skipped, xfail, or xpass result is not a pass
   (the runner exits 0 on these; read the per-test outcome).
5. **Independently inspect source code** — read the implementation file to confirm the code
   actually realizes the Given/When/Then behavior. A passing test that exercises the wrong code
   path is a FAIL.
6. **For UI TOR IDs:** Web app: `playwright-cli` against the running app with real data (see
   "Local Environment" in `CLAUDE.md`) — start the backend first, then the frontend. Do NOT
   mock API responses unless the backend genuinely cannot start. Desktop app: the project's
   Playwright Electron harness (`@playwright/test` with `_electron.launch`, in the last entry
   on the Test directories line — setup lists the E2E directory last); `playwright-cli`
   cannot attach to an Electron window.
7. **For device TOR IDs and every operator-observed TOR.** A device TOR is one tested in
   `tests/hil/` — on Embedded, every real-thing, `# Safety` and device Tool Hygiene TOR (the
   **Levels** bullet of the "Requirements-based tests" block), plus any TOR this epic also tests
   there — or one whose Then is observed on physical hardware. An Embedded epic whose TORs are all
   verified in `tests/host` has no device TOR and needs no board.
   - *Device:* run the project's hardware-in-the-loop harness under `tests/hil/` against the
     connected board for everything it can capture. If the board is not connected, ask the user
     to connect it. For anything that moves or heats, first ask the user to confirm
     the bench setup — equipment unplugged, motors uncoupled, output driving an indicator lamp or
     dummy load — and do not run
     until they do.
   - *Named provider sign-in:* the round-trip needs the real provider's credentials configured
     and the app running where its callback URL points. If they are not set up, ask the user to
     set them up.
   - *Any other real-boundary TOR* (a scheduled digest sent through the real email provider, a
     payment or third-party API): it needs the real service configured and the app running
     against it. If it is not set up, ask the user to set it up.
   - Whatever is missing — board, credentials, a person able to observe — if the user cannot
     provide it now, **end the session with no verdicts recorded** and tell them to re-run
     `/peak-workflow:wrapup-epic <id>` once they can. That is neither CANNOT VERIFY nor FAIL, and
     never an undisclosed deferral.
   - For each operator-observed TOR, walk the user through its checklist in plain words, ask them
     to perform the When and describe what they see, and judge it against the Then. Record the evidence as `operator-observed: <their words>`; that annotation
   is carried into the Step 1.5 report's Highlights so the human sees every verdict that rests on
   an observation rather than a test.

Report each TOR ID:
- **PASS** — a test that mirrors the Given/When/Then (item 3) passes AND implementation
  inspection confirms the behavior is realized. Cite: `test file:line` and `impl file:line`.
  For an operator-observed TOR: the checklist mirrors the Gherkin, implementation inspection
  confirms the behavior, AND the operator's described observation matches the Then. Cite the
  checklist file, `impl file:line`, and `operator-observed: <their words>`. An observation that
  does not match is FAIL; one the user cannot make now ends the session (item 7). A `# Safety`
  TOR also needs an automated `tests/hil/` test naming it that passes — without one it is FAIL,
  whatever its tag; the observation confirms only the physical part.
- **FAIL** — test fails, OR no test mirrors the Then (e.g., the test only checks a flag is
  accepted when the Then names an outcome), OR test passes but implementation does not realize
  the requirement (describe specifically what is wrong), OR every test citing it is below level
  (item 3, **Level**).
- **CANNOT VERIFY** — only when the test environment cannot start after a genuine attempt, or
  when the check requires an environment that does not exist locally (e.g., Kubernetes, CI/CD).
  Never use this for checks that can be run against the live local API, and never because a
  fixture would be large, a test is missing, or the check is tedious — write a throwaway probe
  (do not commit it) or run the CLI directly; if the behavior is still unobservable, FAIL.

Record every verdict before moving on. Step 1.2b may annotate these verdicts but never changes
them; the only thing that can replace a verdict is a Step 1.4b **Fix now** followed by a re-run
of this step for that TOR.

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
   `Count:` is the number of rows — a row survives a later Step 1.4b fix):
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

Read the **Verification & Quality Gates** section from `CLAUDE.md`. Run every applicable check independently — first the **Tests** gate, the full test command `CLAUDE.md` lists, in the foreground or collected in this same turn (Verifier model, above: never end the turn to wait for it) (web and static SPA projects: before `bun run test:e2e`, run
`bunx playwright install chromium`, which does nothing when the browser is already present; a run
failing with *Executable doesn't exist* means run it again and continue — a missing browser is not
CANNOT VERIFY. If `playwright-cli` reports a missing browser, run the install command its
own `--help` gives):
- Build check
- Check (typecheck, lint, deadcode — e.g. `bun run check`), when the section has a **Check** row
- Visual verification (if UI was changed) — web: `playwright-cli`; desktop: the Playwright Electron harness
- Brand compliance via the project's brand guidelines skill (if UI was changed and a brand skill is configured)
- Console check (if UI was changed) — web: `playwright-cli`; desktop: the renderer console captured by the Playwright Electron harness
- UX Baseline check (if UI was changed and `CLAUDE.md` has a **UX Baseline** section) — see below
- Access-control check — on routes that return or change records (if `CLAUDE.md`'s `**Product shape:**` block records
  `**Access rule:** owner-or-permitted-role`, or its Tech Stack records
  `Auth: local accounts now, org SSO deferred`, and this epic touched user data) — see below
- Removal gate (removal epics only) — see below
- Task gate (task epics only) — see below
- Platform check gate (platform checks only) — see below
- Deferred-value check (walking-skeleton epic only): `grep -nE 'TBD — set by the walking-skeleton epic|— unconfirmed|Board: not chosen|\*\*Not decided yet:\*\*' CLAUDE.md`
  on the feature branch must return nothing. Any hit is a FAIL — the skeleton owns resolving
  every one

**Removal gate.** A removal epic's definition of done (Step 1.1 item 4a); a quality gate like the
others — Fix now or Stop, never deferred. Report PASS / FAIL per line with the evidence:

- **No citations left** — `tor-lifecycle sweep <retired IDs>` exits 0. Each hit is a FAIL (this
  is the one case where `check` finding E blocks): a test or source line still citing a retired ID.
- **Code gone** — every symbol the Removal section's **Code to remove** names returns nothing
  from `git grep -n -w <symbol> -- . ':!docs/'` other than lines that assert its absence (a test
  checking the symbol no longer exists); list each such line as evidence. A file the section names
  with no symbol no longer exists.
- **Guard requirements pass** — every anchor's Step 1.2 verdict is PASS (none → `N/A — no guard
  requirements`).

**Task gate.** A task epic's definition of done (Step 1.1 item 4a); a quality gate like the others
— Fix now or Stop, never deferred. Report PASS / FAIL per line with the evidence:

- **Each Done When item** — check it yourself; the handoff's claims are not evidence. `(command)`:
  run it and compare with the stated result. `(file)`: open it. `(look)`: ask the user to look,
  as for an operator-observed requirement (Step 1.2 item 7) — what they say is the result,
  recorded `operator-observed: <their words>`; when nobody can look now, end the session with no
  verdict recorded, as Step 1.2 item 7 does. A `(look)` item that restates an operator-observed checked requirement of a
  platform check takes that requirement's Step 1.2 item 7 observation: do not ask twice.
- **No new behavior** — read `git diff <base>...HEAD -- . ':!docs/'`. A change to anything a user
  or another system can observe (a screen, a message, an output, an API response, an exit code, a
  file the product writes) that no live requirement states is a FAIL: `<file:line> changes <what>,
  which no requirement states — it needs a requirement first (/peak-workflow:capture-requirements).`
  Fix now means taking that change out. A change to how the product is built, run, tested or
  structured passes.
- **Regression floor** — the Tests gate (the full suite) passes: every live requirement still holds.

In a platform check, a Done When item about the checked requirements' tests or the quality gates
counts a requirement the Platform check gate left for later as met: its tests are skipped on
`<platform>` only, with `Deferred: <TOR> on <platform>`.

**Platform check gate.** A platform check's result (Step 1.1 item 4a): each checked requirement's
Step 1.2 verdict on `<platform>`. Decide it before judging the Tests gate and the Task gate: a
failing test that cites a checked requirement is decided here only, and after the answers the
Tests gate is run again — that run is the one judged. A test the build already skipped here with
`Deferred: <TOR> on <platform>` (its handoff's Platform differences) is not a pass: that
requirement is a FAIL of this gate like any other. PASS lines need nothing more. For each FAIL (CANNOT VERIFY
counts as FAIL here — the environment is the thing being checked), ask
`"<TOR> fails on <platform>: <evidence>. Recommendation: <Fix now | Leave it for later | Stop> — <one clause why>. How to proceed?"`
with options `["Fix now", "Leave it for later — ship with the failure recorded", "Stop — epic FAILs"]`:
- **Fix now** — fix the code (never the requirement; switch back on any test skipped here with
  `Deferred: <TOR> on <platform>`, never skip one), re-run
  its Step 1.2 here, and run the full suite here. The suite was not run on the system where the
  owner verified the requirement: say so on the report's line, with that system's **Tests:**
  command as the check to run there before merging. Recorded `FIXED DURING WRAPUP` on its
  Platform check line and in Code Review Findings, never as a Deferrals row. If it still fails, ask again without Fix now.
- **Leave it for later** — skip each of its tests that fails here (or keep the build's skip), on
  `<platform>` only, with the reason `Deferred: <TOR> on <platform> — <what differs>` (the test framework's skip-on-platform
  form; under autopilot, record why in `.autopilot/test-changes.jsonl` as for any test changed
  here), so the suite passes here and still runs the test everywhere else. The gate line passes
  as `LEFT FOR LATER — <what differs>; skipped here: <path:name, …>`; Step 2.2
  records it in a `checked-TOR-…:` line and `/peak-workflow:status` lists it under Left for Later until a
  `wrapup-epic <id> reverify <TOR>` here passes. The requirement's own state is not touched — it
  stays verified where its owner verified it. When the project is on GitHub (`gh repo view`
  succeeds) and this session is not under autopilot (`AUTOPILOT_SCRATCH` is unset), ask
  `"Open a GitHub issue for <TOR> failing on <platform>?"` with `["Open an issue", "No issue"]`.
  On **Open an issue**, run `gh issue create --title "<TOR> fails on <platform>: <what differs, short>"
  --body "<the requirement's title and Given/When/Then, what differs and the evidence, that its
  tests are skipped on <platform> with Deferred: <TOR> on <platform> (the fix switches them back
  on), and: found by platform check <id> (<slug>) — <Name>>"` and keep its number `#<N>`: the recorded reason ends
  `(#<N>)`. Otherwise (no issue, not on GitHub, or under autopilot) it ends `(no issue yet)`.
- **Stop** — the epic verdict is FAIL; nothing is recorded. When the requirement itself is what is
  wrong on `<platform>` (a rule that cannot hold there), say the next step is
  `/peak-workflow:capture-requirements <TOR>`, then a new `/peak-workflow:wrapup-epic <id>`.

**Access-control check.** A quality gate, not a code-review note, on any epic that adds or changes
user data in a project with sign-in — named provider or deferred. Record PASS / FAIL per line with the
evidence, and treat a FAIL like any other failed gate — Fix now or Stop, never a Known Issue:

- **No sign-in bypass.** Grep the diff and the auth configuration for a development-only login,
  an anonymous fallback, or a current user taken from a request header, query parameter, or
  environment variable. Any hit is a FAIL. Tests signing in through the auth layer's own test
  helper are not a bypass.
- **Owner on every new table.** Each table this epic added carries an owner column. FAIL if one
  does not.
- **Every new read and write goes through the access rule.** Each route this epic added calls the
  project's single access rule rather than re-deriving access inline or relying on a front-end
  check. FAIL on any that does not.
- **Role checks are server-side.** If roles are declared, the permission decision happens on the
  server. A role read only from client state is a FAIL.

**UX Baseline check.** This is a quality gate, not a code-review note. Web app: `playwright-cli`
against the running app with real data. Desktop app: the project's Playwright Electron harness
(`@playwright/test` with `_electron.launch`, in the last entry on the Test directories line —
setup lists the E2E directory last); `playwright-cli` cannot attach to an Electron window. Open
every screen this epic adds or changes and confirm each active line of the UX Baseline holds
on it:

- **Screen states** — loading, empty, error, and populated states each render with visible
  text. Force each one with the skeleton's test-only fault / latency switch (or an empty dataset for the empty state).
- **Keyboard & focus** — every interactive element is reachable by Tab in a sensible order
  with no trap; Enter / Space activate; Escape closes dialogs and menus; focus is visibly
  indicated at each stop and not hidden behind sticky UI; a modal keeps focus inside and
  returns it to the invoker on close.
- **Forms** — every field has an associated label; a failed submission names the problem and
  the fix next to the field, and focus moves to the first invalid field.
- **Destructive actions** — an irreversible action asks for confirmation with the safe option
  as the default and Escape cancelling.
- **Progress feedback** — an operation longer than a second shows progress within a second;
  one longer than ten seconds can be cancelled.
- **Layout floor** — the screen is usable at 320 px and 200% zoom (web) or the declared
  minimum window size (desktop) with no clipped controls and no horizontal page scroll.
- **Contrast** — body text at least 4.5:1, control boundaries and focus indicators at least 3:1.
- **Reduced motion** — with the OS reduce-motion preference set, non-essential animation is off.
- **Navigation** — unique page or window title, one visible H1 matching it, current item
  marked in the primary navigation.
- **Desktop conventions** (desktop apps only) — new commands appear in the application menu
  with accelerators; file choices use native dialogs; window state and single-instance
  behavior still hold.
- **Wireframe fidelity** (only when `ux/screens.md` exists — Step 1.1 item 4b) — check every
  screen this epic adds or changes, taking the wireframe path from the `Wireframe` column of
  `ux/screens.md` when the screen is owned by another epic's `## Screens` table: the screen's
  regions, control texts, and four states match its wireframe. This line never yields FAIL — report
  `PASS (deviations noted)` and record each deviation in Code Review Findings; a deviation a
  TOR's Then requires is not a deviation.
- Any project-specific line the section declares (Responsiveness budget, Undo) when not `N/A`.

The skeleton epic's baseline UX TORs proved these behaviors once on the reference screen; this
gate checks that the new screens kept the pattern. Report one of these per line:
- `PASS`
- `PASS (deviations noted)` — Wireframe fidelity only; each deviation goes to Code Review Findings
- `FAIL — <baseline line>: <screen>: <one-line detail>`
- `N/A — <baseline line>: no <form / irreversible action / long operation / file operation> on
  the screens this epic adds or changes (<screens checked>)` — must name the screens checked
  and does not fail the gate. N/A is never valid for Screen states, Keyboard & focus, Layout
  floor, Contrast, Reduced motion, or Navigation.

A FAIL is handled in Step 1.4b as a failing gate (Fix now / Stop) — it cannot be deferred. A
configured `frontend-design` or brand skill does not replace this check.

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
cause (`only below-level tests`, Step 1.2 item 3 **Level**; a below-level test that itself fails,
for example a component test run in a directory with no DOM, is the same single cause) is not put to the user: the testing
rule is the project's (`${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`,
"Requirements-based tests"), not a judgment call. Convert it, in this order:
1. Write the system-level test that mirrors the TOR's Given/When/Then, with the TOR ID in it.
2. Re-run Step 1.2 for this TOR only. A pass replaces the verdict; if the new test fails because
   the implementation does not satisfy the Then, that is an ordinary FAIL — ask as above and keep
   the old tests.
3. Only then delete the below-level tests it replaces (the coverage guard of Step 1.4c holds),
   and the helpers only they used, apply Step 1.4c items 4–5 to those deletions (dead exports,
   emptied-directory tooling, the deadcode gate), then re-run the **Tests** gate (Step 1.3).
4. Record one Deferrals row: Disclosed `n/a (converted)`, Verifier finding
   `FIXED DURING WRAPUP — converted: <TOR> had only below-level tests; <level> test <path:line>
   now covers it; removed <old paths>`, `Waived by / Date / Reason` `—`; Unmet and Implementer decision are `—` (as on every
   redundant row below). The row counts in `Count:` and `fixed at wrapup` only, and the TOR shows `PASS` in Requirements Implemented. Write each
   deleted file's reason to the session's test-change record, as Step 1.4c item 7 says.

A TOR whose FAIL has another cause as well is asked as usual; once Fix now brings it to PASS, any
remaining below-level tests are handled by Step 1.4c.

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

- **Fix now** — always offered; the human decides. Apply the fix, remove any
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
  If no spec exists, Defer is not available — re-ask as above. If the spec exists but its
  Requirements Anchors table does not list this TOR, append the row and add the TOR ID to
  `docs/implementation-plan/status/epic-<succ>.md`'s `requirements:` field. Then fill the
  TOR's `Waived by / Date / Reason` cell (`Waived by` is `git config user.name`; `Reason` ends
  with `→ epic <succ>`). The TOR displays as `WAIVED` in the Requirements Implemented table —
  a display state for a waived FAIL / CANNOT VERIFY, not a fourth verdict.
- **Amend requirement (owner-approved)** — the owner's answer is the approval the record cites.
  Ask what the requirement should say (draft it from the finding, and check its literals against
  the Given; write it in the outcome form — capture-requirements 3A.2a (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`): no quoted copy or
  labels, no procedure of keys or clicks, no count, order, timing or internal detail the title
  does not promise, and one When/Then), then decide and write it as `capture-requirements` states it once (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`,
  "Lifecycle Rules": L3 decision test, L4 re-litigation check, L5 choice 3; `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`):
  Where these steps differ from L5 choice 3, these win: this epic is edited although Implemented,
  its tests are retargeted, and the tracing entry is replaced here. As L5 says, also swap the old ID
  in any other Not Started / In Progress / Paused epic that lists it. Ask the owner for one line on
  why the requirement is wrong (the record's `reason`); write `title` and 3–6 `keywords` from it.
  1. Run L3 on the current block vs the proposed one. **Reword-eligible** → the wording is not what
     failed: say so and re-ask the first question without this option. **Meaning change** →
     continue.
  2. Run L4 for the successor. Generate its ID in the same feature number — generate each 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — and write its
     block in place of the old one, in the outcome form (3A.2a: state plus one domain action, a
     Then that asserts only what the title promises, no procedure, no unpromised count, order or
     timing, no bundled second When/Then — a second behavior the old block carried is split off
     only on the owner's answer). Write a `supersede` record (`CR-` suffix generated the same
     way) with `approved_via = "wrapup"`, `approved_by` = `git config user.name`, `refs` =
     `["epic <id>"]` plus the open `pending` record's ID when the requirement is Disputed, the old
     `text` and `fingerprint` from `tor-lifecycle text <TOR> --rev <base> --json`, and the old
     tracing entry's sources as `traced_to`. Run `tor-lifecycle validate <record>` until it prints
     `ok`.
  3. In the tracing sidecar, replace the old entry with the successor's (same `traces_to`,
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`).
  4. If this epic lists the old ID, swap the successor into its spec anchors and sidecar
     `requirements:` line; otherwise (a Disputed requirement this branch only touches) the
     successor is unassigned — list it for `/peak-workflow:add` in Step 3.4. Retarget the tests
     that cite the old ID to the successor.
  5. Re-run Step 1.2 for the successor and use its verdict. The Deferrals row reads
     `AMENDED AT WRAPUP — <CR-ID>: <old> → <successor>; successor <verdict>`. A successor that is
     not PASS goes back to the first question, without `The requirement may be wrong, not the code`.
     A successor brought to PASS by Fix now keeps that one row:
     `AMENDED AT WRAPUP — <CR-ID>: <old> → <successor>; successor PASS after FIXED DURING WRAPUP — <what changed>`,
     counted in both `amended` and `fixed at wrapup`.
- **Record as pending** — the owner agrees the requirement is wrong but not how to fix it. Write a
  `pending` record (L5 choice 5: the feature file is not touched; `reason` = the owner's one line
  on why it is wrong, with `title` and 3–6 `keywords` written from it; `fingerprint` = the current
  one; `owner` = `git config user.name`; `approved_via = "wrapup"`; `approved_by` = `git config
  user.name`; `refs` = `["epic <id>"]`; offer a tracking issue when `gh` is available and the
  repository is on GitHub), and validate it. The TOR displays as
  `PENDING (<CR-ID>)`; the Deferrals row reads `RECORDED AS PENDING — <CR-ID>`, and Step 2.2
  writes its `unverified:` line. This is also the choice for an owner who cannot yet say whether
  the requirement or the code is right. It reads Disputed
  from now on, and an epic that later touches it is held to the Disputed rules (Step 1.1 item 3a).
- **Stop** — the epic FAILs. Still ask about every remaining non-PASS TOR so the report is
  complete.

An undisclosed deferral **may** be fixed, waived, amended, or recorded as pending, but its `Disclosed: **no**` mark stays in
the table permanently — fixing or waiving forgives the gap, not the silence.

### Step 1.4c: Remove Redundant Tests

Skipped in Reverify Mode (which only notes below-level tests, Step 1.2 item 3) and when Step 1.4b
ended in Stop or the verdict, after Step 1.4b's conversions, is FAIL — nothing is removed from work that did not pass. The kinds
(`orphan`, `below-level`, `duplicate-case`, `same-level`, `overlap`), the convert-then-delete
order and the coverage guard are defined once in
`${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`, "Requirements-based tests"; this step
applies them to this epic's own tests. Judge a distinct case by reading the tests: a test name
mirrors its Given/When/Then, and an extra test that checks a different case is kept.

1. **Scope.** The tests this branch added or changed, by diff hunk against the base
   (`git diff <base>...HEAD -- <test-directories>`, tracked test files changed in the working tree
   (`git diff HEAD -- <test-directories>`, e.g. by a Step 1.4b Fix now), untracked test files, and
   any other `tests/*` directory Step 1.2 item 2 listed). Older tests are
   left alone; below-level ones among them are already Code Review findings (Step 1.2 item 3).
2. **Classify and delete** each in-scope test that is `below-level`, `duplicate-case`,
   `same-level` or `overlap`, and apply the `orphan` rule cite-first (helpers for setup, support,
   fixtures and doubles are not tests and are never orphans; nor is a helper check, which goes
   only with its helper), exactly as the block's `orphan` kind says — cite every live TOR it
   checks (`(in part)` for a partial match), a duplicate of an already-citing case is
   `duplicate-case`, and only an orphan matching no live TOR is deleted (with the block's
   capture suggestion when it applies). A **convention check** (as the block's `orphan` kind defines it) is
   not deleted here: list it under Code Review notes for the owner. Delete the test
   (or the whole file when every test in it goes).
3. **Coverage guard.** Apply the block's **Coverage guard**, as it stands there, to every live TOR
   the deleted test cites — what counts as cover (a checklist only for an operator-observed TOR,
   never an `(in part)` cite or a helper check) and the `# Safety` TOR's last `tests/hil` test. A
   deletion that would fail it is not made (the TOR needs the Step 1.4b conversion first).
4. **Dead exports and tooling** (also after Step 1.4b's conversion deletions). When the deletions
   empty a test directory, remove its tooling as doctor Step 4 lists it, and name any
   `CLAUDE.md` Test directories / Tests line to change in the report as a hand edit. Remove an export, or a helper, that no remaining test or code (its own helper checks aside) imports once
   the deleted tests are gone — in this epic's diff, or older when the deadcode gate (item 5)
   reports it; leave any other older code alone. (A helper is
   never an orphan; it is removed only as dead, and its helper checks go with it.)
5. **Re-check.** Re-run the project's deadcode gate when it has one and remove what it now reports
   (an export only the deleted tests imported, older ones included; drop just the `export` keyword
   when the symbol is still used in its own file). Re-run the **Tests** gate (Step 1.3) and the per-TOR grep (Step 1.2 item 2) for
   every TOR that kept or lost a test. Restore any deletion that breaks either (`git checkout
   HEAD -- <path>`, which also works after `git rm`) and leave that test in place. An untracked
   test file has nothing in `HEAD` to restore: move it to a temporary directory instead of
   deleting it, and remove it there only once this item passes.
6. **Test Reference.** Correct each affected Requirements Implemented `Test Reference` entry to a
   kept test (`path:line`) so no entry cites a deleted one.
7. **Record.** Every removal and every cite is a `FIXED DURING WRAPUP` row in the Deferrals table, so the human
   sees it:
   - one row per TOR that lost tests: TOR ID as the key, Unmet `—`, Implementer decision `—`, Disclosed `n/a (redundant)`, Verifier
     finding `FIXED DURING WRAPUP — redundant: <TOR> already covered by <kept test path:line>;
     removed <path[:name]>, …`. A TOR that already has a row (a Step 1.4b conversion or fix)
     keeps that one row, with `; redundant: … removed …` added to its Verifier finding; a cite of
     a TOR that has a row is added to it the same way (`; cited: <path:name>`);
   - one row per orphan test deleted: TOR ID `—`, Unmet `—`, Disclosed `n/a (redundant)`,
     Verifier finding `FIXED DURING WRAPUP — redundant: orphan (cites no TOR); removed <path[:name]>`;
   - one row per orphan test cited: TOR ID the cited TOR (several separated by `, `), Unmet `—`,
     Disclosed `n/a (cited)`, Verifier finding `FIXED DURING WRAPUP — cited: <path:name> now
     cites <TOR>[, <TOR>…]`.

   These rows are counted in the Step 1.5 `Count:` and in `fixed at wrapup` **only** — never add
   a new key to that line: autopilot's merge check (`driver.mjs`, "no-waivers") requires `Count:`
   to equal `fixed at wrapup` and every other key on the line to be 0.

   Under autopilot (`AUTOPILOT_SCRATCH` is set), also append one line per deleted file —
   including files this epic added — to `.autopilot/test-changes.jsonl`:
   `{"path":"<file>","reason":"redundant: <kind>; <TOR> kept by <path:line>"}` (an orphan:
   `redundant: orphan, cites no TOR`; a cited test, though not deleted: `cited: <TOR>[, <TOR>…]`), and
   commit that file with the deletions; the closing screen
   lists each deleted test with this reason. Step 1.4b conversions append their deletions with
   `"reason":"converted: below-level; <TOR> now covered by <path:line>"`.

### Step 1.5: Present Verification Report

Present a consolidated report to the user. The report has three jobs: deferrals first (the one thing an operator must not miss), a fast skim below that (counters), then a reviewer-friendly narrative (Highlights + Conclusion).

```
# Epic <id>: [Name] — Verification Report

## Deferrals
Count: N (undisclosed: M, waived: W, fixed at wrapup: F, amended: A, pending: P)

| TOR ID | Unmet | Disclosed | Implementer decision | Verifier finding | Waived by / Date / Reason |
|--------|-------|-----------|----------------------|------------------|---------------------------|
| TOR-02-Xyz5678 | negative-path (invalid token) rejection | yes | defer — needs auth middleware → epic B9xQr2z (tschavey, 2026-09-04) | FAIL — confirmed unmet | tschavey / 2026-09-04 / auth middleware lands in → epic B9xQr2z |
| TOR-03-Mno9012 | returns 201 on create | **no** | — (handoff Key Decisions: "201 can wait") | FIXED DURING WRAPUP — status code changed to 201, test updated | — |
| TOR-03-Pqr3456 | rejects empty name | **no** | — | FAIL — ❌ UNDISCLOSED DEFERRAL | — |

(If Count is 0: write `None` in place of the table. Prepend the Step 1.2b warning line if the
implementer handoff had no Deferrals section. `Count:` is the number of rows; a fixed TOR keeps
its row.)

## Counts
- TOR Requirements: X/Y PASS, Z FAIL, C CANNOT VERIFY (V waived, F fixed at wrapup, A amended, P pending) [a platform check counts its checked requirements, `on <platform>`, with L left for later; a task epic writes `N/A — a task epic; see Task`]
- Quality Gates: X/Y PASS (N/A gates are excluded from Y and listed after the count)
- Tests: X passed, Y skipped, Z failed (R removed as redundant, C converted)

(The parenthesis after Tests lists the Step 1.4c removals and the Step 1.4b conversions — R is
every test deleted by Step 1.4b or 1.4c, conversions included, C the number of TORs converted;
omit it when both are 0. In the TOR Requirements line, F counts TORs brought to PASS by a fix,
conversions included; a removal that changed no verdict is not counted there, though it is a
Deferrals row — so F is a count of TORs, while `fixed at wrapup` in the Deferrals `Count:` line
is a count of rows, and the two can differ. Y is the final anchors — a SUPERSEDED row is not counted; Z includes pending TORs. P counts Step 1.4b pending records only; renewals from Step 1.1 item 3a appear under Requirement
Changes. X includes TORs fixed at wrapup; Z and C include waived TORs; xfail/skip results count as
skipped.)

## Requirements Anchor Reconciliation
- [One of: "All TOR IDs are live requirements — no discrepancies" /
  each anchor gap from Step 1.1 item 5 with its outcome (replaced with <successor> (<CR-ID>),
  dropped (<CR-ID>), corrected, or unfixed — FAIL)]

## Requirement Changes
- [Every Change Record this branch adds — committed ones from
  `git diff --name-only --diff-filter=A <base>...HEAD -- docs/requirements/changes/`, plus those
  written in this session and not committed yet
  (`git ls-files --others --exclude-standard docs/requirements/changes/`) — one line each:
  `<CR-ID> <kind> — <TOR(s), old → new for a supersede> — <record title> (approved via <approved_via>, by <approved_by>)`;
  then `Disputed: <TOR> — <title> (<CR-ID>, <N> days)` for each touched Disputed requirement under
  the threshold (one renewed or resolved here is listed once, by its record line); or "None"]

## Task (task epics only — omit otherwise)
Done When:
- <item>: PASS (<evidence>) / FAIL — <what was seen> / NOT OBSERVED
- No new behavior: PASS / FAIL — <file:line changes what>
- Regression floor: PASS (full suite) / FAIL

## Platform check (platform checks only — omit otherwise)
On <platform> (this computer: <uname -s>), re-checking <N> requirement(s) of <owning epic labels>:
- <TOR> — <title>: PASS / FIXED DURING WRAPUP / LEFT FOR LATER — <what differs> (#<N> | no issue yet)

## Removal (removal epics only — omit otherwise)
Retires <CR-ID> — <record title>
- No citations left: PASS (sweep <retired IDs> exit 0) / FAIL — <path:line, …>
- Code gone: PASS (<absence-test lines, if any>) / FAIL — <path:line, …>
- Guard requirements: PASS / N/A — no guard requirements / FAIL — <TOR, …>

## Verification Narrative

### Highlights
- ✅ TOR-01-Afs657G — version flag implemented and tested (tests/test_cli.py:42, src/cli.py:118)
- ✅ TOR-01-Bcd2345 — help flag implemented and tested (tests/test_cli.py:67, src/cli.py:124)
- ⚠️ TOR-02-Xyz5678 — waived: negative-path test (invalid token) missing (waived by tschavey, 2026-09-04 → epic B9xQr2z)
- 🔧 TOR-03-Mno9012 — fixed during wrapup: returned 200, Then requires 201; deferral was undisclosed
- ❌ TOR-03-Pqr3456 — empty name accepted; deferral undisclosed
- 🔧 TOR-01-Cde3456 — only a component test; converted to a CLI test, 2 below-level tests removed; 1 orphan test removed (see Deferrals)

### Conclusion
<2–3 sentences explaining why this verification is sufficient for the epic's TOR requirements,
or — if FAIL — what specifically needs to be addressed before re-run>

## Design
Design skills used: <copied from the implementer handoff's Key Decisions line> (UI epics only — omit otherwise)

## Code Review Findings
- [list any concerns, or "No issues found"]

## Seen but not fixed
- [each defect left as is or not this epic's, one line with where it is, or "none"]

## Design choices the requirements didn't dictate
- [each one line: <the choice> — <where in the code, path:line> — serves <TOR ID>; or "none"]

## Verdict: PASS / FAIL
```

**Design choices the requirements didn't dictate.** List each choice the code makes that no
requirement's Given/When/Then decides and a reader would want to know was a choice: a timeout or
limit, how a partial failure is handled, which source of truth wins, a default, an order, a
retry. One line each: the choice, where it is in the code (`path:line`), and the requirement it
serves. Do not judge them and do not ask about them: this is a list for a person to review, and
it never changes a verdict. A choice the implementer's handoff names under Key Decisions is
listed too. Write `none` when the requirements decide everything the code does.

**Design line (UI epics only).** Copy the handoff's `Design skills used:` line verbatim (write
`not recorded` if the handoff has none). It is not a gate. If it says `none installed` but this
session's available-skills or deferred-tool list shows a design skill or `mcp__shadcn__*` tools,
add the non-gating note `ℹ️ design tooling is installed but the implementer recorded none — check
the session was restarted after install`. The verifier does not invoke design skills; its checks
stay independent of them.

**Requirements Implemented table** (always included below the Verdict):

```
## Requirements Implemented

| TOR ID | Title | Feature File | Verdict | Test Reference |
|--------|-------|--------------|---------|----------------|
| TOR-01-Afs657G | Tool shall report its version | docs/requirements/01-cli.feature.md | PASS | tests/test_cli.py:42 |
| TOR-01-Bcd2345 | Tool shall print help | docs/requirements/01-cli.feature.md | PASS | tests/test_cli.py:67 |
| TOR-02-Xyz5678 | Expired token is rejected | docs/requirements/02-auth.feature.md | WAIVED | tests/test_auth.py:91 |
| TOR-03-Mno9012 | Create returns 201 | docs/requirements/03-parts.feature.md | PASS | tests/test_parts.py:15 |
| TOR-03-Pqr3456 | Empty name is rejected | docs/requirements/03-parts.feature.md | FAIL | tests/test_parts.py:28 |
```

Titles come from the one `tor-lifecycle titles` run (Step 1.1 item 4a). An amended requirement
shows its successor (with its own verdict) plus a row for the old ID reading
`SUPERSEDED → <successor> (<CR-ID>)`, whose Title is the `titles` line as printed and whose Test
Reference is `—`; a pending one reads `PENDING (<CR-ID>)`. A removal epic with no guard
requirements writes `None — a removal epic with no guard requirements`. A task epic writes `None — a task epic`. Feature File is the path
as `docs/requirements/NN-name.feature.md` in the report, handoff, and PR body alike.

The Verdict line follows the rule in Step 1.4b. The Deferrals table, Counts, and Requirements
Implemented table are lifted verbatim into the completion handoff and PR body — keep their
column sets exactly as shown.

**Authoring the Highlights list:**

- Highlights are **selective**, not comprehensive — 3–6 bullets is typical, not one bullet per item. Lead the reviewer to the substantive checks; skip trivialities.
- Author them from what was actually run in Steps 1.2–1.4.
- Lead each bullet with a literal Unicode emoji — ✅ for pass (and for a dispute closed here: `<TOR> — dispute <CR-ID> closed by uphold <CR-ID>`), ⚠️ for waived or recorded as pending, 🔧 for fixed or amended during wrapup, ❌ for fail. Do **not** use shortcodes like `:white_check_mark:` — they don't render in git commits or many markdown viewers.
- When Step 1.4b converted a TOR or Step 1.4c removed tests, one 🔧 bullet says so in one line
  (how many tests removed, which TORs converted) — the rows themselves are in the Deferrals table.
- Deferrals never appear *only* in Highlights — they are already in the Deferrals table at the top. Highlights may reference them but must not be the sole record.

**If the verdict is FAIL:** Stop here, on the feature branch (a stop that wrote nothing, like the
Step 1.1 item 3a stops, says where it leaves the session). List the specific items that need to be fixed — TORs already fixed during this wrapup are re-verified and not on that list. Do NOT proceed to Phase 2. Tell the user: make the fixes (re-run `/peak-workflow:start-epic <id>` on the same branch, or fix by hand), then run `/peak-workflow:wrapup-epic <id>` again in a fresh session. Any fix or Change Record written during this wrapup is uncommitted on the feature branch — say so, so it is not lost.

**If the verdict is PASS:** ask via `AskUserQuestion` `"Verdict PASS. Proceed to Phase 2 (complete and ship)?"` — `["Proceed", "Stop"]`.

---

## Phase 2: Complete

Your goal is to close out the epic by writing the permanent record and updating project tracking.

### Step 2.0: Capture Manual Verification

Before writing the handoff or PR body, ask the user whether they performed any manual verification beyond the automated gates from Phase 1. Claude cannot infer this — it must come from the human.

Use `AskUserQuestion`:

- Question: `"Did you perform any manual verification beyond the automated gates I ran?"`
- Options: `["Yes — I performed manual verification", "No — only automated gates were run"]`

**If Yes:** follow up with a free-text request — "Briefly describe what you manually checked (one or two sentences)." Store the user's verbatim answer for use in Step 2.1 and Step 5b.

**If No:** store the literal string `No` as the manual-verification value.

This is a disclosure, not a gate — `No` is a perfectly acceptable answer. The point is the disclosure, not ceremony.

### Step 2.1: Write the Handoff File

Write the completion handoff to `docs/implementation-plan/session-handoffs/epic-<id>-complete.md` .

Use the template at `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/HANDOFF_TEMPLATE.md`. Read that file once, copy its template body verbatim into the handoff file, and fill in placeholders from the Step 1.5 verification report and the Step 2.0 manual-verification disclosure.

### Step 2.2: Update Status Sidecar

Update `docs/implementation-plan/status/epic-<id>.md`:
1. Change `status: Implemented` to `status: Complete` (leave any `owner:` line as it is — it
   records who implemented the epic)
2. Set `completed: <today>` (YYYY-MM-DD)
3. Set `handoff: session-handoffs/epic-<id>-complete.md` 
4. If any TOR was waived in Step 1.4b, add (or replace) a
   `waived: TOR-… → <succ>, TOR-… → <succ>` line after `requirements:`, where `<succ>` is the
   successor epic ID recorded in the waiver. `/peak-workflow:status` treats a waived TOR as not
   satisfied by this epic — its coverage comes from the successor. Omit the line when nothing
   was waived.
5. Record the results: run `tor-lifecycle mark <id> --pass <TOR> <TOR> … --fail <TOR> "RECORDED AS PENDING — <CR-ID>: <unmet>"`
   — `--pass` for every TOR whose final verdict is PASS (fixed and amended ones included), one
   `--fail` per TOR recorded as pending; waived and superseded TORs are left out. It writes one
   `verified:` line per PASS from the current fingerprint (never type a fingerprint) and an
   `unverified:` line per pending TOR — without one, a failed requirement would read as verified
   underneath its dispute. Skip it when there is nothing to record (a removal epic with no guard
   requirements, a task epic).
6. **Platform check only:** record its results in its own `checked-TOR-…:` lines —
   `tor-lifecycle mark <id> --checked-pass <TOR> … --checked-fail <TOR> "<what differs> (#<N> | no issue yet)"`,
   `--checked-pass` for every checked requirement that passed here, one `--checked-fail` per
   requirement left for later. Never `--pass` or `--fail`: these requirements are not this epic's.

Then locate the epic spec file — `grep -rl "epic-<id>" docs/implementation-plan/phase-*/epic-<id>-*.md` (or the glob `docs/implementation-plan/phase-*/epic-<id>-*.md` directly) — and rewrite its `**Status:**` header line to `**Status:** Complete — <today>` (same date just written to `completed:`), so the spec stays in sync with the sidecar.

### Step 2.3: Commit

Automatically commit all changes made during verification and completion without
asking the user for permission:

1. Stage the handoff file, updated `docs/implementation-plan/status/epic-<id>.md`, the updated epic spec file, any Change Record written here with the feature file and tracing sidecar it changed, and any other files modified during verification (specific file paths, not `git add -A`). Stage the test deletions of Steps 1.4b and 1.4c too (`git rm --cached -q --ignore-unmatch -- <deleted path>` for each — it stages a deletion whether the file was removed with `git rm` or from disk), with the removed exports' edits and, under autopilot, `.autopilot/test-changes.jsonl`
2. Commit message format:
   ```
   chore(epic-<id>): verify and complete — <brief summary>

   Deferrals: <deferral-count>, waived: <waived-count>, fixed at wrapup: <fixed-count>.
   Amended: <A>, pending: <P>. Requirement changes: <CR-ID kind TOR, …, or "none">
   Tests removed: <n>; converted: <c>
   Refs #<N>
   ```
   `<deferral-count>` / `<waived-count>` / `<fixed-count>` come from the Step 1.5 Deferrals `Count:` line. `<n>` / `<c>` are the Step 1.5 Counts figures R and C (`0` when none). Include the `Refs #<N>` line only if a source issue number was captured in Step 1.1 item 4. Files changed by a Step 1.4b fix are part of this commit — stage them by path.

Do NOT push to the remote yet.

---

## Phase 3: Orient

Your goal is to help the user decide what to work on next. Glob `docs/implementation-plan/phase-*/index.md` and read all phase indexes; glob `docs/implementation-plan/status/epic-*.md` and read all sidecars. (Step 1.1 item 2 only loaded this epic's sidecar.) Assemble the full dependency graph from the phase indexes and look up all epic statuses from the sidecars. Then present:

### Step 3.1: What's Now Unblocked

List any epics whose dependencies are now fully satisfied thanks to this epic's completion. For each, include:
- Epic ID and name
- Its dependencies (and whether they're all met)
- A one-line summary of what it involves

### Step 3.2: Parallelization Opportunities

If multiple epics are now unblocked, call out which ones can be worked on in parallel.

### Step 3.3: Recommended Next Action

If exactly one epic is ready, recommend it with a brief rationale. If several are, list them and say that choosing is the team's decision (as `/peak-workflow:status` does) — never pick one.

### Step 3.4: Outstanding Items

This section is a record, not a decision point. It may list only:
- TORs already waived in Step 1.4b, each with its successor epic (`TOR-… → epic <succ>`)
- Pending records written here (`TOR-… — recorded as pending in <CR-ID>; resolve with
  /peak-workflow:capture-requirements TOR-…`) and unassigned successors (`TOR-… — plan it with
  /peak-workflow:add`)
- A task epic's after-merge check from its Description (`After pushing: <what to check>`)
- A platform check's requirements left for later (`TOR-… — fails on <platform>: <what differs>;
  on <platform>, fix it with /peak-workflow:quick-fix and switch its skipped tests back on, then
  /peak-workflow:wrapup-epic <id> reverify TOR-…`)
- Non-TOR observations from the Step 1.4 code review (tech debt, refactors) — never a defect a
  user would see in this epic's work, which is a Step 1.4b "Seen but not fixed yet" question

It must not originate a deferral. If a substantive finding first surfaces here, go back to the
Step 1.4b question for it — do not file it as a follow-up.

Present this as a clear summary the user can act on:

```
## Next Steps

### Unblocked Epics
- Epic X: [Name] — [one-line summary] (all dependencies met)
- Epic Y: [Name] — [one-line summary] (all dependencies met)

### Recommended Action
[Your recommendation and why]

### Outstanding Items (non-blocking)
- TOR-… — waived: <gap> → epic <succ>
- <non-TOR code-review observation>
```

After presenting the orientation summary, remind the user:

> Run `/peak-workflow:status` to see the updated Requirements Coverage dashboard — it shows
> which TOR IDs are now satisfied across all complete epics, and what percentage of the
> requirements baseline has been verified.

---

## Step 4: Refresh Documentation

After presenting the orientation summary, automatically refresh `docs/architecture.md` and
`docs/design-notes.md` to reflect the as-built codebase. Delegate this to a subagent using
the Haiku model so the main session stays focused.

Use the Agent tool with model `haiku` (the shorthand resolves to the current Haiku version automatically). Brief the subagent with:

> Execute the `/peak-workflow:refresh-docs` skill (no arguments — refresh both documents).
> At Step 5 (Gap Analysis), print the gap tables in your output and proceed to Step 6 without
> waiting for confirmation — you have no user to ask.
> When you reach Step 8 (Commit), auto-commit without asking the user for permission.
> Commit message format: `docs: refresh architecture and design notes — <brief summary of changes>`
> Do NOT push to the remote.

**Wait for the subagent to complete before proceeding.** The refreshed documents must be
committed on the feature branch before it is merged into the base branch. When it has committed,
read its diff (`git show --stat HEAD` and the changed lines): correct any statement that contradicts
a Phase 1 verdict or the code inspected in Steps 1.2–1.4 (e.g. a Known Issue for a requirement that passed) and commit the correction
before Step 5.

---

## Step 5: Ship to Base Branch

After Phase 3 orientation is complete and the Step 4 doc refresh subagent has
committed on the feature branch, run `tor-lifecycle check --base <base>` once more: a finding
marked `[this branch, blocking]` stops the ship (the doc refresh or a late fix introduced it) —
fix it as in Step 1.1 item 3a and commit before continuing. An **E** finding marked
`[this branch]` (a citation of a superseded or retired ID this branch added — often in the
refreshed docs) is fixed the same way: cite the successor or the record instead. Then ship the branch. Ask the user which mode to use
via `AskUserQuestion`. Present both options neutrally — do **not** auto-detect a
default, do **not** recommend one mode over the other. There is no reliable signal
to determine which mode is correct for the user's context (repo permissions, team
conventions, project phase, and personal preference all vary), so this choice must
be made by the user every invocation.

- Question: `"Ship mode — solo (merge locally to the base branch) or team (push the branch and open a pull request)?"`
- Options: `["Team — push and open PR", "Solo — local merge only"]`
- If `git remote` does not list `origin`, skip the question: say `No remote — shipping solo (local
  merge).` and use Solo.

### Step 5a: Solo mode

1. Note the current feature branch name (the feature branch from Step 1.1 item 1a).
2. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if it exists, then `main`, then `master`.
3. `git checkout <base-branch>`, then — if `origin/<base-branch>` exists —
   `git pull --ff-only origin <base-branch>`, so the merge lands on the team's latest base rather
   than a stale local copy. If the pull fails for any reason, stop, show git's message, and tell
   the user to reconcile `<base-branch>` first; the feature branch and its wrapup commit are intact.
4. `git merge <branch> --no-ff -m "epic(<id>): merge <branch> — <brief summary>"`
5. `git branch -d <branch>`
6. Confirm with `git log --oneline -5`
7. Report to the user:
   > Branch `<branch>` has been merged into `<base-branch>` and deleted.
   > Changes have not been pushed — run `git push` when ready.

   (With no `origin` remote, say instead: `No remote is configured — the merge is local only.`)

   If `CLAUDE.md`'s `**Remote:**` line records branch protection, add: *"`<base-branch>` is
   protected — the push goes through only for a repository administrator. Without admin rights,
   use team mode instead."*

### Step 5b: Team mode

1. Note the current feature branch name.
2. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if it exists, then `main`, then `master`.
3. `git push -u origin <branch>`
4. `gh pr create --base <base-branch> --title "epic(<id>): <epic name>" --body "<body>"`

   The body follows the template at `${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/PR_BODY_TEMPLATE.md`. Read that file once, copy its template body verbatim into the `--body` argument, and substitute placeholders from the Step 1.5 verification report and the Step 2.0 manual-verification disclosure. Reuse the "What Was Built" content **already in memory** from Step 2.1 — do not re-read the handoff file from disk.

   The issue-link line is driven by the spec's `**Source:** Issue #<N>` header captured in Step 1.1 item 4 and by the Step 1.5 Deferrals **waived count** (`W`). If no source issue is known, omit the line entirely (existing integer-IDed epics without a `Source:` line render cleanly this way). If `W` is 0, write `Closes #<N>` — rows marked `FIXED DURING WRAPUP` are delivered and do not block closing. If `W` is greater than 0, write `Refs #<N>` — a waived TOR means the issue's requirement is not fully delivered, so merging must not auto-close it. Only the PR body may close the issue; the start-epic and wrapup commits always use `Refs`.

5. **Announce PR on the GitHub issue** (conditional) — run only if a source issue number was captured in Step 1.1 item 4 **and** `gh auth status` succeeds:
   ```bash
   gh issue comment <N> --body "PR opened for Epic <id>: <PR url>. Awaiting review."
   ```
   If the waived count `W` is greater than 0, use this body instead:
   ```bash
   gh issue comment <N> --body "PR opened for Epic <id>: <PR url>. <W> TOR(s) waived to a later epic — see Deferrals in the PR body. This issue stays open until the successor epic ships."
   ```
   Capture the PR URL from the `gh pr create` output in item 4. If `gh auth status` fails or the comment command errors, print a warning (`gh issue comment failed — PR is still open, manual issue update may be desired`) and continue; the PR itself is the essential deliverable, the comment is a courtesy. Skip this step entirely in solo mode (Step 5a) — nothing external to link to.
6. Do **NOT** run `gh pr merge`. Merging is the reviewer's responsibility.
7. Do **NOT** delete the feature branch. GitHub auto-delete (if enabled) or manual cleanup handles it after merge.
8. Report to the user:
   > PR opened: `<url>`. Feature branch `<branch>` pushed. Await review; do not merge locally.
