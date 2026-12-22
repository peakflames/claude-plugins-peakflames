# capture-requirements — Lifecycle Rules L1–L5

Read when a step cites L1–L5. `start-epic`, `wrapup-epic` and `quick-fix` read it for their
amendment paths. Sections it cites by number are in files beside it: 3A.2, 3A.2a, 3A.3 in
`WRITING_RULES.md`; 3B.2 in `BROWNFIELD.md`; 3B.4 in `TRACING_STEPS.md`; Step 3C in
`AMEND_MODE.md`; Step 3D in `REWORD_BATCH_MODE.md`; Step 3E in `ADD_MODE.md`; Steps 4–7 in
`SKILL.md` (7's summaries and 7.1 offers in `SUMMARY.md`).

Contents: Lifecycle Rules (used by Steps 3A, 3B, 3C, and 4) · L1: Where the rule starts · L2: Fingerprints · L3: The decision test (one merged requirement, old text vs new text) · L4: Re-litigation check (before adding any requirement) · L5: The choices for a changed merged requirement

---

## Lifecycle Rules (used by Steps 3A, 3B, 3C, and 4)

Every rule here is stated once; this skill's steps point at it by number. The helper is always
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
   Step 3E item 3's rule (the one definition of joining, in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/ADD_MODE.md`): a fresh sub-agent verifies it, then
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
Supersede — `a new requirement with a new ID replaces it; open epics switch to the new ID now, and
the <n> tests naming the old one move when its epic is built, then it is checked again`; Split — `same ID for the main promise; the second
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
