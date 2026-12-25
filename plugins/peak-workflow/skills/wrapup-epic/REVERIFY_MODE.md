# wrapup-epic — Reverify Mode (R1–R6)

Read when the second word of the arguments is `reverify`; it runs instead of Phases 1–3 and Steps 4–5. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: Reverify Mode · R1: Scope · R2: Branch · R3: Verify · R3.5: Notes a person should confirm · R4: Record · R5: Ship · R6: Next steps

---

## Reverify Mode

`/peak-workflow:wrapup-epic <id> reverify [TOR-… …]` re-checks requirements of an epic that is
already **Complete** — after a requirement changed since it was verified (finding D), after a
failed reverify (Verification failed) once the code is fixed, to give the look a requirement was
merged without (its `states` row has `not_observed`; `/peak-workflow:status` lists it under Left
for Later), to have a person confirm what a reviewer or the final check noted as not proven
(an `unconfirmed-…:` line in the sidecar; `states` row `unconfirmed`, or `unconfirmed_epics`),
or to record that an earlier PASS was wrong. It never reopens the epic: the sidecar's `status:` line does not change.

The Session Guard and Format Guard (`SKILL.md`) apply unchanged (verification stays independent: a
fresh session, blind to the implementer handoff — reverify never reads one). The helper is called
as `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle`); exit 2
or 3 is a data or install problem — print its output and stop (exit 1 from `check` only means it
has findings). Run these steps instead of Phases
1–3 and Steps 4–5.

### R1: Scope

1. Read `docs/implementation-plan/status/epic-<id>.md` on the base branch (`develop` > `main` >
   `master`, after `git checkout <base>` and — if `git rev-parse --verify -q origin/<base>` finds
   the local tracking ref — `git pull --ff-only origin <base>`: it only reads from the remote, so a
   run told not to push still does it. A run told not to contact the remote at all skips it and says
   the base may be behind).
   - Not `status: Complete` → stop: `Reverify is for Complete epics. Epic <id> is <status> —
     reverify applies only after /peak-workflow:wrapup-epic <id> has completed it.`
   - `requirements: —` → stop: `Epic <id> lists no requirements, so there is nothing to
     re-verify. Re-plan the work with /peak-workflow:add.` — unless the epic is a **platform
     check** (`kind: task` with `platform:` and `checks:` lines): then read **Platform check** below;
     or unless `states` (item 2) lists the epic in `unconfirmed_epics`: then its notes are the whole scope.
2. Run `tor-lifecycle states --json`. The **scope** is the TOR IDs given after `reverify`, else
   every requirement this epic owns (`epic` = `<id>`) whose state is **Changed since verified**
   or **Verification failed** (a Disputed one counts by its `underlying_state`).
   - A named ID the epic does not list in `requirements:`, or lists but waives → stop and say
     which epic owns it (`states` row `epic`).
   - A named ID that is not live → stop with its `tor-lifecycle titles` line: superseded or
     retired requirements are history — the successor is re-checked through its own epic.
   - **Notes to confirm** (R3.5). With IDs named: the notes of those requirements, which are re-checked
     as usual first. With none named: every note of the epic, an entry for it in `unconfirmed_epics`
     included; a requirement outside the default scope whose row has `unconfirmed` joins as **note
     only**, and R3 does not re-check it.
   - Default scope empty and no note to confirm → stop: `Every requirement Epic <id> owns is verified — nothing to
     re-check.` (Run the sidecar C check below first; when it fires, print its message instead.)
   - A named ID that is Verified is allowed: re-checking it records a past false PASS as data.
   - A scoped ID whose `states` row has `historical_records` → ask via `AskUserQuestion`
     `"<TOR> was edited before 3.0 (<CR-IDs>) without test evidence; a PASS accepts that edit as same
     meaning. Meaning unchanged?"` with `["Meaning unchanged — re-verify", "Stop — decide it with
     /peak-workflow:capture-requirements <TOR>"]` (skip the question when capture-requirements' "Meaning unchanged — re-verify
     instead" was chosen for that TOR — in this session, or as the command the user is running).
   - A Disputed requirement in scope → say it is known to be wrong (`<CR-ID>`, `<N>` days) and
     that a PASS does not resolve the dispute.
   - Run `tor-lifecycle check --json`. A scoped ID with an **A** finding (edited without a Change
     Record) → stop: `<TOR> was edited without a Change Record — decide whether its meaning changed
     with /peak-workflow:capture-requirements <TOR> first; a reverify PASS would ratify the edit.`
     (Name the other requirements to re-check, not the note-only ones, so the user can re-run with just those.)
   - A **C** finding whose `path` is this epic's sidecar (a non-ID entry in `requirements:`) →
     stop and print its message: `tor-lifecycle mark` refuses that sidecar, so R4 could not record
     the verdicts. Re-run reverify after that `docs/` branch merges (when the named IDs or the
     default scope still hold a requirement that is not Verified).
3. Print the scope as `TOR-… — <title> (<state>)` from one `tor-lifecycle titles` run, with the
   epic as `<id> (<slug>) — <Name>` (`<slug>` is the spec's filename without `epic-<id>-` and `.md`).

**Platform check.** A platform check owns no requirement: it re-checks other epics' requirements
on one system and keeps the results in its own `checked-TOR-…:` lines. In place of item 2:
- This computer must be that system — the same comparison as Step 1.1 item 0; otherwise stop
  with its message.
- Run `tor-lifecycle checks <id> --json`. The scope is the TOR IDs given after `reverify` (each
  must be one of its `requirements` rows — otherwise stop and say what this epic checks), else
  every row whose `state` is `failed`, `passed (stale)` or `not checked`. Empty, and no entry for
  this epic in `states`' `unconfirmed_epics` → stop:
  `Every requirement Epic <id> checks passed on <platform> at its current text — nothing to re-check.`
- The `check` A finding and `historical_records` rules of item 2 apply; the Disputed and
  C-finding rules do not. With no ID named, its `unconfirmed-epic:` notes are settled in R3.5 as usual, and R4 removes them in a
  `mark` call of their own (`--checked-…` takes no other flag).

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

Create `hotfix/verify-epic-<id>-<short-name>` from the base (`<short-name>` is R1's
`<slug>`). If it already exists with commits the base does not have
(`git rev-list --count <base>..<branch>` > 0), stop: `An earlier reverify of Epic <id> is not merged
yet (<branch>) — merge or delete it first.` The one exception: a delegated step re-run with the owner's
answer continues on its own branch, whose tip is its `wip: step <id> parked — …` commit. An existing branch with no such commits is a leftover:
delete it and create it fresh.

### R3: Verify

Skip this step when only notes are in scope: no requirement is re-checked.

- Load each scoped requirement's Given/When/Then with `tor-lifecycle text <TOR>`, and resolve
  `<test-directories>` as Step 1.2 item 2 does. In Step 1.2, read "the Requirements Anchors" as
  this scope, and its "re-run `/peak-workflow:wrapup-epic <id>`" as
  `/peak-workflow:wrapup-epic <id> reverify`, with the TOR IDs this run was given, if any.
- Run **Step 1.2** for each (tests by grep, mirror check, run, source inspection, UI and device
  rules) — no other Phase 1 step. Record PASS / FAIL / CANNOT VERIFY.
- Run the **Tests** gate from Step 1.3 (the full test command `CLAUDE.md` lists), and the **UX
  Baseline check** only when a scoped requirement names a screen (`S-NN`) or sits under the
  `# UX Baseline` banner — checked on the `S-NN` screens the scoped requirements name, not every
  screen of the epic. No code review, no docs refresh, no test removal (Step 1.4c), no Fix now — reverify records results;
  code fixes go through `/peak-workflow:quick-fix`.

### R3.5: Notes a person should confirm

Skip when R1 found no note to confirm. Otherwise read the notes from the sidecar: each `unconfirmed-<TOR>:` or `unconfirmed-epic:`
line holds one or more, separated by ` | ` and numbered from 1. Settle them one at a time; some may
stay. For each note: say in plain
words what was noted and why no test could settle it; check whether it has been dealt with since
(read the code it names, run the test or command that would show it) and say what you found; show what the person can look at to judge
it (the file, the screen, the data the note names; when the note names a `look.html`, send that
page with `SendUserFile` when the tool exists, otherwise name its path); and ask via `AskUserQuestion`:
`"<the note>. Is this acceptable as it is now?"` with `["Yes — acceptable", "No — it needs work",
"I can't judge this now"]`. The answer gives the note its outcome:
- **Yes** → **fixed** when your check showed that what the note asks for has been done, else
  **accepted**. R4 removes the note.
- **No** on a live requirement's note → **failed**: that requirement is a FAIL in R4, with the
  person's reason, and R4 removes the note (the failure now carries it). **No** on any other note →
  **still open**: the note stays, and R6 names its next step.
- **I can't judge this now** → **still open**: the note stays.

### R4: Record

Run `mark` once, repeating the flag per ID — `--pass` for each PASS, `--fail <TOR> "<reason>"` for
each FAIL or CANNOT VERIFY (a CANNOT VERIFY reason starts `CANNOT VERIFY:`), and `--confirmed-note <TOR|epic> <n>` for each
note R3.5 removes (`<n>` as R3.5 numbered it; the other notes on the line keep their text and dates):

```bash
sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" mark <id> --pass TOR-A --pass TOR-B --fail TOR-C "<reason>" --confirmed-note epic 2 --reverified
```

With no verdict and every note still open there is nothing to record: skip the rest of R4 and R5,
`git checkout <base>`, delete the branch, and go to R6.

- **PASS** writes the requirement's `verified:` line at its current fingerprint and drops any
  `unverified:` line. **FAIL** removes its `verified:` line and writes
  `unverified: TOR: <today> <reason>`.
- **`--reverified`** sets the sidecar's `reverified:` line to today, which is also the date in the
  record's filename (below), so the status file leads to the verdicts and note outcomes. Pass it on
  every `mark` here, one for notes only included (a platform check's never: R1).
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

Tests gate: PASS / FAIL (<summary>) / not run — notes only. UX Baseline: <PASS / N/A — no UI requirement in scope>.
<per Disputed requirement in scope:> Disputed: <TOR> (<CR-ID>, <N> days) — this PASS does not resolve it.

## Notes

| Note | About | Outcome | Evidence |
|------|-------|---------|----------|
| <the note, without its date> | the epic | fixed | <file:line, or the command and its result> |
| <the note, without its date> | TOR-… — <title> | accepted | <what the person was shown, and their words> |
| <the note, without its date> | the epic | still open | <why, and what would settle it> |
```

Leave out what does not apply: the verdict table and the lines under it when no requirement got a
verdict, and `## Notes` when R3.5 was skipped. A requirement its note's **No** failed has a row in both (`Was`: its
state before).

### R5: Ship

Commit the sidecar and the reverified handoff (and, for a platform check, any test file whose
`Deferred: <TOR> on <platform>` skip R4 put back):
`chore(epic-<id>): reverify <TOR-list> — <N> PASS, <M> FAIL` (`<TOR-list>`: the requirements given
a verdict), with the body line `Notes: <k> fixed, <j> accepted, <o> still open` when R3.5 ran. With
no verdict, the subject is `chore(epic-<id>): reverify notes — <k> fixed, <j> accepted` (and `, <o>
still open` when some are), and `notes` stands for `<TOR-list>` in the merge message and PR title below. A plan step also ticks its
sub-box for each re-checked TOR in the plan file (and the step's own box once every sub-box is
ticked) in this commit, with the plan's `Refs #N` / `Closes #N` line. Then ship exactly as
`/peak-workflow:quick-fix` Steps 2 and 4 item 6 (`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/SKILL.md`) do — ask solo or team (neutrally, every time — with no `origin` remote, skip the question: `No remote — shipping solo (local merge).`; a plan step uses the plan's answer instead, and so does a run whose brief names the mode); solo
merges `--no-ff` into the base (message `chore(epic-<id>): merge <branch> — reverify <TOR-list>`)
and deletes the branch, team pushes and opens a PR (title
`verify(epic-<id>): <TOR-list>`, body = the handoff's tables plus `🤖 Generated via
/peak-workflow:wrapup-epic reverify`). Never push in solo mode.

### R6: Next steps

- For each FAIL: `The code does not meet <TOR>: fix it with /peak-workflow:quick-fix <request>,
  then reverify again in a fresh context (a new session, or a new agent)` — or, when the requirement (not the code) is what is
  wrong: `/peak-workflow:capture-requirements <TOR>`.
- For each Disputed requirement in scope: `<TOR> is still disputed (<CR-ID>) — settle it with
  /peak-workflow:capture-requirements <TOR>` (after a PASS, **Uphold** closes it when the
  requirement stands).
- For each note that got a **No** and is still open: `/peak-workflow:triage <the note, and what the
  person said>`, which sizes the work. For the other open notes: `<o> note(s) stay under Left for
  Later in /peak-workflow:status; run /peak-workflow:wrapup-epic <id> reverify, naming no TOR, when someone can judge them.`
- A platform check whose PASS replaced a `FAIL … (#<N>)` line: the close-issue question in R1's
  **Platform check** paragraph.
- `Run /peak-workflow:status to see the updated Requirements Coverage.`
- A plan step: the orientation block of the plan template, read from the plan file after its tick.
