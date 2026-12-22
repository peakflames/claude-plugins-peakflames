---
name: quick-fix
description: |
  Lightweight path for trivial items — bugs, copy changes, small enhancements (~2 hours or less).
  Creates a `hotfix/` branch, plans and implements the fix with applicable quality gates (plus an
  owner-approved amendment path for one wrong requirement, or a copy lift across every requirement
  that quotes changed UI text), and
  ships via prompted solo mode (local merge) or team mode (push + `gh pr create`).
  A quick-fix adds no tests: UI fixes are confirmed with before/after screenshots kept outside the
  repo, and only the candidate tests run. It also applies `/peak-workflow:doctor`'s
  redundant-test removal and test-conversion batches.
  Quick-fixes are commit-level records — they do NOT get epic IDs, do NOT update
  `implementation-plan/index.md`, and do NOT write epic handoff files.
  Use when `/peak-workflow:triage` returned TRIVIAL, or when you know the request is too small
  to justify a full epic spec.
  Triggers on: "quick fix", "hotfix", "small fix", "trivial bug", "one-liner", "small tweak".
argument-hint: "<issue-number | free-text description>"
---

**Standing rules (whole run).** If this skill's text was cut short (a compaction note says
so), read the full file at `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/SKILL.md` before the next
step. The person watching may not see your tool results: before your first step, say in a line
what you are about to do. As each step ends, say what you found and what's next in the same
message as your next tool call, so the update doesn't end your turn. Close with a short recap
that stands on its own: what was done, what was found, what needs the person, and the next
command.

You are implementing a small fix via the lightweight quick-fix path. Requirements are TORs (Tool Operational Requirements, a term from RTCA DO-330). Unlike `/peak-workflow:start-epic`, this path does **not** create an epic spec, does **not** touch `docs/implementation-plan/index.md`, and does **not** write a handoff file. The commit message (and optional PR) is the permanent record.

Everything this skill prints to the owner follows
`${CLAUDE_PLUGIN_ROOT}/references/plain-words.md`: say what changes in which file and
what it costs, and define a plugin term (lift, supersede, reword, convert, cite) where it is
first used.

A quick-fix **adds no tests** and commits no screenshots. Requirements-based testing — levels, doubles, citing, and the coverage guard — is defined once, in the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; this file cites it. The only tests a quick-fix writes are the system-level tests of a doctor *convert* batch (Test-Batch Mode below).

The user's request: $ARGUMENTS

Everything below refers to it as **the request above** — read it there; it is never repeated.

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.

---

Follow these steps exactly:

## Step 1: Load Context and Resolve the Request

1. Read `CLAUDE.md` at the repo root — extract the **Verification & Quality Gates** section (build, tests, lint, UI checks) that apply to this fix.
2. Read `docs/architecture.md` for system context (if it exists).
3. Interpret the request above (first strip a trailing `— amends <TOR-ID>[, <TOR-ID>…] (owner-approved)` — Step 1
   item 6 reads it — and then a `(plan <path>, step <id>)` reference, which makes this run a
   **plan step**: read that step of the plan file — its entries, `Needs:` line, and the plan's
   source issue and answers — and follow the **Plan-step protocol** of
   `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` throughout this run; a brief
   that says `Delegated step` adds its **Delegated mode** — here the judgment calls are the
   clear-citations keep-as-convention-check question, the coverage guard's Drop / Cite and
   complete, a convert's failing new test or collision, a tighten's failing test, and the health
   check's Restore / Amend, each answered with its recommended option, else Drop (a change the
   guard or a failing test refuses is dropped, never forced), and recorded; owner only, parked: a
   bench or board confirmation, and Team mode's push, pull request and issue comment):
   - If it parses as an integer or starts with `#`, treat it as a GitHub issue number. Run `gh issue view <N> --json title,body,labels,state` to fetch the title and body. Extract a **kebab-case slug** from the title: lowercase, alphanumerics and hyphens only, ≤ 40 characters, trailing punctuation stripped.
   - Otherwise, treat the request as a free-text description. Derive a kebab-case slug from the first meaningful phrase of the description (same rules).
   - **Clearing retired citations.** Args starting `Clear the citations of` (printed by
     `capture-requirements` for a `removal = "tests"` retire, or a doctor plan step) — a
     test-and-comment-only fix: remove each retired ID from the cites `tor-lifecycle sweep <ID>`
     lists. A test left citing no live TOR is not deleted here: label it `// Convention check:
     CLAUDE.md <section>` when it checks the rule the retired requirement stated and the owner
     keeps it (ask once for all, naming each), else list it as `orphan` for a doctor delete step.
     Commit `test: clear the citations of <N> retired requirements (<CR-ID>)`; no reverify.
   - **Test batch.** Args starting `Remove redundant tests — batch` (a **delete batch**),
     `Convert tests to system level —` (a **convert batch**) or `Tighten partly testing tests` (a
     **tighten batch**) come from `/peak-workflow:doctor`. Follow **Test-Batch Mode** (below)
     instead of Step 4's fix plan; slug `remove-redundant-tests-<k>` (`<k>` is the batch number, or
     a letter-ID step's own ID, `7a`),
     `convert-tests-<first TOR suffix>` or `tighten-tests-<first TOR suffix>`. A plan step's
     entries are the lines of its entries block in the plan file; older hand-offs list them in the
     args after the colon. The amendment path (item 6) never applies — stop if item 3 stripped an
     `— amends` suffix from the args. A request to lift a *procedure*, *over-constrained* or *bundled* detail is not a quick-fix
     either: print `/peak-workflow:capture-requirements <TOR>` and stop.
     **Entries.** An entry names one test as `path::<full test name>` — locate it by that name; a
     trailing `@L<line>` is only a hint, since an earlier batch may have moved it — or a whole file
     as a bare `path`. A template name (`%s`, `${…}`) is given as the literal source title,
     placeholder as written; locate it by that title. A delete-batch entry ends `(<kind>[ + <kind>…]; N tests)`
     for a whole file, `(<kind>; <TOR>[, <TOR>…])` for one test, `(orphan; no TOR)` for an orphan,
     and `(helper check; <helper>)` for a helper check (deleted only with its helper); the kept tests
     are not named — item 5c finds them. A template-title entry stands for every case its
     template generates. `(convention; owner decided)` is a convention check the plan records the
     owner's decision to delete: delete it like any other entry. The other two convention answers
     are entries too, and the plan holds the owner's answer, so never ask again:
     - **convention keep** `(convention; keep — label <CLAUDE.md section>)`: put `// Convention
       check: CLAUDE.md <section>` on the line above the test, clear any TOR ID in its cite
       comments that it does not check (as **Clearing retired citations** does), run it and keep it.
     - **convention move** `(convention; move — <script>)`: write the check as that script (a lint
       or check script the project already runs, or a new one beside them), run the script, then
       delete the test like a delete entry (item 2's cleanup applies). Wire it into the project's
       check gate so it keeps running; the `CLAUDE.md` line naming the script goes in the plan's
       Hand edits step (item 4 adds it there unless the plan already has it). The script is not a test, so the
       no-new-tests rule does not apply to it. Recompute the step's counts and `empties` line.

     Entries that change a kept test:
     - **cite** `(cite <TOR>[, <TOR>…])`: add those TOR IDs in a comment on the line above the test,
       never by renaming it (the block's **Citing**: above the `test.each` call for a parametrised
       test); a TOR the entry marks `(in part)` keeps that mark. Run the test and keep it — a cite
       is not a deletion and needs no guard check.
     - **recite** `(recite <old> → <new>[ (in part)])`: replace the old ID with the new one the
       same way — where the old ID is in the test's name, swap it inside the name (the one case a
       name changes). The old TOR goes through the item 5c guard, since the wrong cite may have been
       counted as its cover.
     - **move** `move <path> → <dir>[ (expect <values>)]` — the entry starts with `move`, never a bare path, so it cannot be read as a whole-file deletion: `git mv` the file to that test directory (an older plan's `move` to the file's own directory moves nothing: read it as an expect), apply any `expect` part as below, and run it there.
     - **expect** `expect <path>[::<name>] (<values>)`: make the test assert the literal values the
       entry names instead of importing them from the product, run it, and run the deadcode
       cleanup (Test-Batch Mode item 2) for the export it no longer imports.
     - **tighten** `(tighten <TOR>: <what it must also assert>)`: add the named assertions to that
       existing test — changing an existing test is not adding one — and drop its `(in part)` mark.
     A convert entry reads `<TOR> (<level> test in <file>[; needs <computer>]; then remove <entry>,
     …)`, followed by `also cited: <TOR> kept by <path::name>` lines for the other TORs its removed
     files cite.
     For a test batch, item 5 prints one line per TOR the batch touches (`TOR-… — <state>`), not
     each requirement's title and state block, and its copy and amendment checks do not apply.
4. Compose a **one-line summary** of the fix — this becomes the commit subject and (in team mode) the PR title.
4a. **Size** (apply after item 5 has shown whether a requirement changes). When none does, the
   fix must be about two hours or less, however mechanical; if it is not, stop before any branch
   and recommend `/peak-workflow:add <request>` (an epic over the requirements it touches) —
   for a requirement a platform check left failing (item 5), `/peak-workflow:add task — make <TOR>
   hold on <platform>` instead, built there, then the platform check's reverify. Item
   6 sizes a fix that does change one. A doctor test batch is already sized: skip this rule.
5. **Requirements in play.** The helper is always called as
   `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle` below);
   exit 2 or 3 from it is a data or install problem — print its output and stop. Run
   `tor-lifecycle states --json` and `tor-lifecycle check --json` once each. The fix's **requirements** are the TOR IDs the request
   names, plus those cited by the test functions and source lines the fix will change (not every
   ID in those files). Print each as `TOR-… — <title>` from one `tor-lifecycle titles <IDs>` run,
   with its `states` state; `titles` exits 1 when an ID is unknown — print its line and continue.
   - **Owned by an In Progress or Paused epic** — warn: `<TOR> is being built by Epic <id>
     (<slug>) — <Name>; this fix may conflict with its branch.` Also run
     `tor-lifecycle inflight <files the fix changes>` and list any branch it names. If the fix
     changes the behavior that requirement states (rather than making the code match it), stop:
     `This changes <TOR>, which Epic <id> is building — amend it first with
     /peak-workflow:capture-requirements <TOR> <change>, and build the change in that epic.`
   - **Disputed under `# Safety`** (`dispute.safety: true`) — stop: `<TOR> is a Safety
     requirement known to be wrong (<CR-ID>). No branch that touches it can ship until it is
     resolved on a docs/ branch: /peak-workflow:capture-requirements <TOR>`.
   - **Disputed** (other) — warn in one line and list it in the PR body; continue. If the owner
     says the requirement stands, say the fix does not close the dispute: `/peak-workflow:capture-requirements
     <TOR>` (Uphold) does.
   - **Changed since verified** or **Verification failed** — note it for Step 4 item 7 (the
     reverify command after the fix).
   - **Left failing by a platform check** — `git grep -n "checked-<TOR>: .* FAIL"
     docs/implementation-plan/status/` names the platform check; its sidecar's `platform:` line
     names the system. `states` still shows the requirement Verified (on its owner's system).
     Note it for items 2, 3 and 7: the fix runs there and switches its skipped tests back on. A
     `(#<N>)` at the end of that line is the issue for it: the commit carries `Refs #<N>`.
   - **Copy or layout only** (skip for a `/peak-workflow:doctor` batch — its copy does not
     change) — the fix changes visible text, a control label, or layout. Find
     what quotes the old text: `git grep -n -F '<old text>' -- 'docs/requirements/*.feature.md'
     docs/product-vision-planning/concept-of-operations.md docs/architecture.md
     docs/design-notes.md` plus any other `docs/*.md` (any requirement it hits joins the requirements in play). A hit counts
     only when it is this UI text in a title or step — not the same words used as test data or as
     plain description. A layout change has no text to grep: read the scenarios that name the
     screen's `S-NN` instead; one whose title or step fixes the position, order, or styling being
     changed counts as a hit.
     - Feature-file hits → a **copy lift**: take the amendment path (item 6) for every quoting
       requirement together, proposing each in the outcome form (`capture-requirements` Step
       3A.2a, `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/WRITING_RULES.md`). Lift every quoted copy or control label in each block, not only the changed text —
       the supersede costs the same.
     - A ConOps hit → the plan rewrites that step to name the action instead (`mockup` Step 7).
     - An architecture, design-notes, or other `docs/*.md` hit → the plan updates that line to
       the new text.
     - Then read the Then of each requirement the copy serves: if the new text no longer says
       what that Then asserts (an empty state that now reads as "all checked out"), it is a
       meaning change — take the amendment path.
     - Otherwise no requirement changes: the plan updates the screen's `ux/screens.md` row and
       States block and its wireframe (when the project has them) in the same commit as the code and tests (Step 4 item 2).
5c. **Coverage guard** (test batches only — skip otherwise). This guard, not the args, decides
   what keeps each TOR covered. **Candidates first, mechanically:** run `tor-lifecycle cover
   <every whole file the batch deletes> --drop <path>:<first>-<last line> (once per test deleted
   from a kept file) --tor <each TOR an entry names>`; per TOR it lists the citing lines left
   outside the deletions, marked `in part`, `hil`, `deferred` or `checklist`, and exits 1 when a
   live TOR has no candidate that is not `(in part)` (or a `# Safety` TOR no `tests/hil` test).
   When the plan step has a `rows-<stamp>.tsv` beside it, its `cover` rows name the kept tests the
   audit found: confirm the candidate list agrees, read one kept test per TOR to confirm it still
   checks the whole Then, and read further only where they disagree — and its `Already without
   cover` line (`CLEANUP_PLAN_TEMPLATE.md` defines it) names the TORs that had no cover before
   this step: report them; their items do not fail the guard for a cover this step never had. For **each** item the args name, read the test(s) it deletes and
   list every TOR they cite plus the TOR(s) the entry names, then check the **Coverage guard** in `PLAN_TEMPLATE.md`'s **Requirements-based
   tests** block: after the deletion, each such live TOR must keep the cover it counts, and a `# Safety`
   TOR its last automated `tests/hil` test. Find candidates with `git grep --untracked -n -w <TOR>` over the Test
   directories, `tests/manual` and `tests/hil` (a checklist is matched by its file name
   `tests/manual/<TOR>.md` and is never run; helpers — setup, support, fixtures, doubles — are not
   tests). A hit counts only when it is a test that cites the TOR in its name, docstring or a
   comment on that test, an enclosing `describe` or a `${tor}` name template (the block's **Citing**) — not a mention elsewhere in the file — and that test drives the product
   at a level the block allows (its **Levels** and **No unit tests** bullets) and checks the TOR's whole Then — read the hit to judge; what else the guard excludes (a checklist
   of a TOR that is not operator-observed, an `(in part)` cite outside the block's cross-cutting rule, a helper check) never counts. A cross-cutting TOR (the block's **Coverage guard**) keeps cover while each screen it was checked on keeps a test; a TOR only *mentioned* in a deleted test (the block's **Citing**) is not part of the batch's guard. The hits that pass are the **kept tests** for that TOR (Test-Batch Mode item 2 runs them; the commit
   body names them). A test skipped on some platforms
   still counts: name those platforms in the report (`<TOR> kept by <path::name> (skipped on
   Windows)`). An item whose test is a **convention check** (as the block's `orphan` kind defines it) is dropped as
   `Dropped: <entry> — enforces a CLAUDE.md convention; owner decides`, whatever its kind — except an
   entry that carries the owner's answer (`(convention; keep …)`, `(convention; move …)` or
   `(convention; owner decided)`), which is applied as written; the guard still checks any live TOR
   such a test cites. A
   helper-check entry whose helper a kept test still uses is dropped as `Dropped: <entry> — helper
   check; <helper> still used by <path::name>`; a helper check is never an orphan. Drop each item that fails, list it as `Dropped: <item> — <TOR> would be left untested`, and
   continue with the rest; when none is left, stop. When an item fails only because a TOR
   *outside* the batch would lose part of its cover — the deleted test was the only one checking
   one case of it (`in any of its states`: the loading state) while system-level tests check the
   rest — ask `"<item> is the only test of <TOR>'s <case>. Drop it, or cite and complete at system
   level?"` with `["Cite and complete at system level (owner approval)", "Drop <item>"]`: the first
   cites the TOR on the system-level tests that already check its other cases and writes one
   system-level test for the missing case, as a convert does, before the deletion. Evaluate the guard against the batch's end state (every item deleted together, every cite applied), not item by item: a test this batch's own `(cite <TOR>)` entry names, without `(in part)`, counts as cover for that TOR as if the cite were applied — read it to confirm it checks the whole Then. A test the args call an orphan must really cite no TOR: one that does is dropped as `Dropped: <item> — not an orphan (cites <TOR>)`. A **convert** item is write-then-delete: it passes the guard once its new system-level test
   exists, so a TOR with no system-level test yet is the normal case for it, not a drop — unless
   a system-level test already cites that TOR at re-check time and checks its whole Then (a cite
   earlier in the run gave it one): then skip the convert — except a `# Safety` TOR's convert to HIL, skipped only when an automated `tests/hil` test already cites it — delete its old tests as plain `below-level` items under this guard,
   and report `Skipped convert: <TOR> — already has <path::name>`.
6. **Amendment path?** It applies when the request above ends with `— amends <TOR-ID>[, <TOR-ID>…]
   (owner-approved)` (from `/peak-workflow:triage` or `/peak-workflow:doctor`), when item 5 found a
   copy lift, or when reading the code shows that a requirement in play is itself wrong, not the
   code. Settle it here, before the branch. Apply the rules below to **each** requirement; in a
   copy lift, if any one of them stops, the whole fix stops with that requirement's line — the
   new copy would break a requirement this path cannot change:
   - **Safety** (`safety: true`) — never amended here: stop with
     `/peak-workflow:capture-requirements <TOR>` (a `docs/` branch).
   - **Owning epic** (`states` row `epic`): **Complete**, or none → continue. **Not Started, In
     Progress, or Paused** → stop: `That epic builds it — amend the requirement first with
     /peak-workflow:capture-requirements <TOR> <description>.` **Implemented** → stop: `Epic <id>
     is waiting for wrapup — run /peak-workflow:wrapup-epic <id>; its Step 1.4b can amend the
     requirement there.`
   - **Edited before it was settled** — its `states` row has `historical_records`, or `check` has an
     **A** finding for it → stop: `<TOR> changed after it was verified (<CR-IDs>) — decide whether
     its meaning changed first with /peak-workflow:capture-requirements <TOR>.`
   - **Owning epic's sidecar is malformed** — a `check --json` finding C whose `path` is that
     epic's sidecar (`docs/implementation-plan/status/epic-<epic>.md`) → stop and print its
     message: `tor-lifecycle mark` refuses that sidecar, so the fix could not record its
     requirement change. The user corrects the line on a `docs/` branch, merges it, and re-runs.
   - **Size** — the requirement change plus the code fix must be about two hours or less; if
     not, stop and recommend `/peak-workflow:triage <request>`. A copy lift also needs at most
     15 requirements (more → split by screen, then feature file, one quick-fix per batch). A
     `/peak-workflow:doctor` batch of at most 15 is already sized — the two-hour rule does not
     stop it, even one marked "expect a long session". When the
     lift fits but the lift and the copy change together do not (the copy reaches many files
     across packages), stop here — before any branch — and print, in order, for a fresh session
     each: `/peak-workflow:quick-fix Lift <old text> requirements to the outcome form — amends
     <every quoting TOR> (owner-approved)` (one per batch of at most 15), then
     `/peak-workflow:quick-fix <original request>`. Once the lift has merged, the copy change
     changes no requirement and needs no reverify — a mechanical rename, sized on its own by item
     4a.

   These are the **eligibility rules**; Step 4 item 5 reuses them.
   - Ask with `AskUserQuestion` — always, even after a triage hand-off: this answer is the owner
     approval the record cites (`approved_by` is `git config user.name` — the person answering):
     - Question: `"<TOR> — <title> looks wrong: <why, one line>. Proposed: <new wording, one line, in the outcome form>. Amend it with this fix?"`
     - Options: `["Amend <TOR> (owner approval)", "Fix the code only — the requirement stands", "Stop"]`
     - A copy lift (item 5, or a `/peak-workflow:doctor` batch — args starting `Lift … to the
       outcome form`) asks once for all: print each `<TOR> — <title>: <quoted text> → <outcome
       wording>` above the question `"<N> requirements quote <old text>. Reword them to say what
       the screen tells the user instead of quoting its words, with this fix?"` (singular wording for one) (a doctor batch: `"<N> requirements quote UI wording (<the texts
       and screens the args name>). Reword them to say what the screen tells the user instead?"`) with `["Lift all <N> (owner approval)", "Stop"]` (`Lift it (owner approval)` for one), the first option described as `rewrites <N> requirements in <feature files>; <same IDs, no test changes | new IDs, <n> tests renamed and <e> epics re-checked>` — "Fix the code
       only" would leave them quoting text the product no longer shows.

     On **Lift all** or **Amend**, run the decision test as `capture-requirements` states it once
     (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, "Lifecycle Rules", L3) on each
     current block vs its proposed one: **reword-eligible** → the amendment is a **reword**;
     **narrowing-eligible** (L3 step 4: it only removes detail or changes how it is reached — a quoted text
     replaced by what it means is the usual copy lift) → a **narrowing reword**, same ID, used in
     place of a supersede: no successor, no test retargeted, no reverify (item 5a); **meaning
     change** → a **supersede**. A copy lift may mix them: one `reword` record for the narrowing
     ones and one `supersede` record for the rest. For a supersede, generate the
     successor ID now, in the same feature number — generate the 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — so the plan's tests cite it from the
     start.
     Every successor (and every reworded block) is written in the **outcome form** (`capture-requirements`
     Step 3A.2a): the state plus **one domain action**, a Then that asserts **only what the title
     promises** — no key, click or focus-move procedure unless the title is about it, no count, order,
     timing or internal detail the title does not promise, and one When/Then. When the block
     also holds a `procedure`, `over-constrained` or `bundled` detail, this path never lifts it:
     stop with `/peak-workflow:capture-requirements <TOR>` (capture-requirements' "A requirement that
     quotes UI copy" rule, end of L5 in `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`). A title that itself promises several behaviors, with one When/Then for
     each, is **not** bundled (3A.2a): lift its copy and keep every pair; splitting it is a
     capture-requirements matter. A plan step's entries give each requirement's proposed outcome
     wording: propose exactly that.
     Carry the result into the plan (Step 4 items 2a and 5a).

## Step 2: Ask for Ship Mode

Use `AskUserQuestion` to pick the ship mode. Present both options neutrally — do **not** auto-detect a default, do **not** recommend one mode over the other. There is no reliable signal to determine which mode is correct for the user's context (repo permissions, team conventions, project phase, and personal preference all vary), so this choice must be made by the user every invocation.

- Question: `"Ship mode — solo (local merge, no push) or team (push + PR)?"`
- Options: `["Team — push and open PR", "Solo — local merge only"]`
- If `git remote` does not list `origin`, skip the question: say `No remote — shipping solo (local
  merge).` and use Solo.
- **A plan step** (Step 1 item 3) skips the question: use the plan's ship mode and say `Ship mode:
  <mode> (from the plan)`. Several test batches run one after another in one session ask it once
  and reuse the answer.

Remember the user's choice — Step 4 and Step 5 branch on it.

## Step 3: Create the Hotfix Branch

1. Detect the base branch: run `git branch --list develop main master` and prefer `develop` if it exists, then `main`, then `master`.
2. `git checkout <base-branch>`, then — if `origin/<base-branch>` exists and the remote is reachable (`git ls-remote --exit-code origin refs/heads/<base-branch>` succeeds) — `git pull --ff-only origin <base-branch>`; otherwise continue from the local branch and say so.
3. Create the hotfix branch:
   - If you have a GitHub issue number: `git checkout -b hotfix/issue-<N>-<slug>`
   - Otherwise: `git checkout -b hotfix/<slug>`
4. Confirm to the user:
   > Created hotfix branch `<branch-name>` from `<base-branch>`.

## Step 4: Enter Plan Mode

Enter plan mode (a session without plan mode, such as a sub-agent, writes the plan as text and
proceeds). **A doctor test batch skips plan mode**: its plan is fixed by Test-Batch Mode and the
owner approved it with the plan — print the numbered items as text and go on. The plan is the complete execution script for this fix — every step after plan approval must appear as an explicit numbered item. The plan must include these items in order:

1. **Read affected source files** — enumerate the specific files the fix touches.
1a. **Reproduce — without committing a test** (omit on an amendment-path fix that changes no behavior — item 2b's reverify, or item 5a's citing tests, is its evidence). **Never commit a new test.**
   - **UI change** (copy, layout, styling, a visible bug) — take the **before** screenshot here, with the project's Playwright harness or `playwright-cli`, saved in a temp folder **outside the repo** (`mktemp -d`; never staged, never committed); item 3 takes the **after** one and shows both to the owner for visual confirmation before item 4. Name the folder in the plan.
   - **Behavior bug** — reproduce it with an uncommitted probe (a throwaway script or command) or by running the product. If it does not reproduce on the base branch, ask via `AskUserQuestion` `"The bug does not reproduce: <evidence>. How to proceed?"` — `["Fix it anyway", "Stop"]`.
   - **Behavior no requirement states** (item 5 found no TOR for it; a purely cosmetic or layout change is not a behavior and does not print the suggestion) — fix it, and item 7 prints `/peak-workflow:capture-requirements <behavior>` so the behavior gets a requirement (and, in its epic, a system-level test).
2. **Implement the fix** — name the specific files being modified and what changes. A copy or layout fix (Step 1 item 5) also updates the screen's `ux/screens.md` row and States block and its wireframe (when the project has them), and the tests that assert the old text (updating an existing assertion is not adding a test). A `/peak-workflow:doctor` copy-lift batch changes no code and no copy: this item only retargets the citing tests to the successors (none, for a narrowing reword — it keeps the IDs). Either kind also reconciles `ux/screens.md` and the wireframe (when the project has them) with what the app shows and the tests assert for the lifted requirements — adding missing copy (alert titles included) and correcting copy that differs. A test or
   comment that cites a retired or superseded ID (`tor-lifecycle sweep <ID>`) may be retargeted to
   its successor or deleted as part of the fix — a test-and-comment-only change. A requirement in
   play that a platform check left failing (a sidecar's `checked-<TOR>:` line reads `FAIL`): run
   the fix on that platform, and remove its `Deferred: <TOR> on <platform>` skips (changing a test,
   not adding one); item 3 must show those tests run and pass there, not skipped.
2a. **Amend the requirement** (amendment path only — omit otherwise). Written as
   `capture-requirements` states it once (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/LIFECYCLE_RULES.md`, "Lifecycle Rules" L4 and L5;
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`; the record's `CR-`
   suffix is generated like the successor's),
   with `approved_via = "quick-fix"`, `approved_by` = `git config user.name`, and `refs` naming the
   issue (if any) and `"epic <owning epic>"`. Check the record with `tor-lifecycle validate <record>`
   until it prints `ok`.
   - **Reword** (same ID): nothing here — the reword is item 5a, after the code commit, because
     its evidence must be the tree the citing tests ran against.
   - **Supersede** (new ID): write the record's header, then per requirement the successor's block to a scratch file and run `tor-lifecycle supersede <old> <block file> --record <record> --rev <base-branch> --retarget` — it does what follows in one call (`--dry-run` first to see it), and prints any `CLAUDE.md` line still naming the old ID as a hand edit. What it writes: the successor's block — in the outcome form (Step 1 item 6; `capture-requirements` 3A.2a) — in place of the old one (L5 choice 3),
     the `supersede` record (a copy lift writes **one** record with one `[[changes]]` entry per
     lifted requirement, each with its own successor; old `text` and `fingerprint` from
     `tor-lifecycle text <TOR> --rev <base-branch> --json`), and the tracing swap — delete the old
     entry (its sources go into `traced_to`) and add the successor's with the same `traces_to` and
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`, in the old entry's place; its
     paraphrases are the old one's, so rewrite each that no longer fits the new block (the helper
     counts them). The fix's tests cite the
     successor; retarget any test still citing the old ID, and every other citation outside
     `docs/requirements/` (`tor-lifecycle sweep <old ID>`: `tests/manual/` checklists,
     `docs/architecture.md`, `docs/design-notes.md`) — renaming a checklist file named by the ID
     with `git mv`. With no owning epic, the successor stays
     unassigned: Step 4 item 7 prints `/peak-workflow:add` for it. The successor's `rationale`
     keeps the old entry's rationale first when it still holds.
   - **Disputed** (the requirement has an open `pending` record): ask capture-requirements 3C step
     3's settle question (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/AMEND_MODE.md`). Yes → `refs` also lists the pending record's ID. No → also write the
     renewed `pending` record on the requirement that now carries the dispute, as 3C step 3 says.
   - **Vision and ConOps** (reword or supersede): if a vision or ConOps line states the detail
     this change replaced, rewrite it to the current state on this branch — no record — and list
     it in the commit body.
2b. **Reverify the successor** (supersede with an owning epic only; a copy lift runs one
   sub-agent per owning epic, given all of that epic's successors). Verification stays
   independent: launch a fresh `general-purpose` sub-agent with the `Agent` tool (never a fork —
   it must not see this session). Give it only the successor's Scenario block
   (`tor-lifecycle text <successor>`), the repository root, the Test directories line and the test
   command wherever `CLAUDE.md` lists them, and this brief: *"Independently verify this
   requirement against the code in the working tree at <repo root>. Find its tests by grepping the
   test directories for the ID; run them; read the implementation. A test that passes without
   exercising the Given/When/Then is a FAIL. A Then about what UI text says passes only if the
   test asserts the exact copy in docs/product-vision-planning/ux/screens.md or the screen's
   wireframe — for an assertion this fix added or changed (the working tree against
   <base-branch> — `git diff <base-branch>`, nothing is committed yet — by diff hunk; a hunk that only swaps TOR IDs does not count); an older assertion of a fragment
   passes with a note. Do not modify any file. Reply PASS, FAIL, or CANNOT
   VERIFY with test file:line, implementation file:line, and one sentence of reasoning."* Then
   record the result and append the successor to the owning Complete epic in **one** call — the
   only change ever made to a Complete epic's `requirements:` (the old ID stays, now superseded),
   and never without a `verified:` or `unverified:` line beside it:
   - **Operator-observed successor** (its block carries `# Verification: operator-observed`): its
     check is a checklist in `tests/manual/` (or `tests/hil/`), not an automated test — give the
     sub-agent those directories too, and ask the owner to perform the checklist now, as
     `wrapup-epic` Step 1.2 item 7 does (`${CLAUDE_PLUGIN_ROOT}/skills/wrapup-epic/VERIFY_REQUIREMENTS.md`). A match is a PASS with the annotation
     `operator-observed: <their words>`, carried on its `Reverified:` commit body line. When nobody
     can look now, `--fail <successor> "NOT OBSERVED — <what a person must still do>"`: it shows
     under Left for Later in `status`, not as a failure to fix.
   - **PASS** → `tor-lifecycle mark <epic> --append <successor> --pass <successor>`. A copy lift
     runs **one** `mark` per epic: every successor after `--append`, the passing ones after
     `--pass`, and one `--fail <successor> "<reason>"` (NOT OBSERVED or otherwise) for each of the
     rest.
   - **FAIL / CANNOT VERIFY** → ask: `"<successor> did not verify: <reason>. How to proceed?"`
     with `["Fix it and verify again", "Ship it marked unverified", "Stop"]`. **Ship it marked
     unverified** runs `tor-lifecycle mark <epic> --append <successor> --fail <successor> "<reason>"` (it then reads
     Verification failed) and Step 4 item 7 prints its reverify command. Never leave a successor
     with neither line — it would read as verified.
3. **Run applicable quality gates from `CLAUDE.md`** — the fast gates (build, typecheck, lint, deadcode) plus the **candidate tests**, never the whole suite unprompted. The candidates are:
   - tests citing the requirements in play, or the touched screen's requirements (`git grep -l -w <TOR> -- <Test directories>`; the screen's are the scenarios naming its `S-NN`, even when item 5 put none in play);
   - tests asserting the changed text (`git grep -l -F '<old text>' -- <Test directories>`; skip for a layout-only change, which has no old text);
   - specs naming the changed components or files — the same `grep -rl "<ComponentName>" <e2e-dir>/` as `start-epic`'s pre-flight E2E audit (Step 1 item 13).

   When the fix is UI-visible, take the item 1a *after* screenshot here and show both to the owner. Then ask with `AskUserQuestion` — question `"Candidate tests passed. Run the full suite too?"`, options `["No — candidate tests are enough", "Run the full suite"]`, **default No** (`wrapup-epic` still runs the full suite for epics). A plan step takes the plan's answer instead of asking. When `CLAUDE.md`'s Important Reminders carry the **Bench only** rule, follow it before any gate that flashes or runs the board or runs `tests/hil/`. Report each as PASS / FAIL / CANNOT VERIFY (only CANNOT VERIFY if the environment genuinely cannot be stood up); a fix with no candidate test says `no candidate tests`.
4. **Capture manual verification** (asked during execution, after quality gates and before the commit) — ask the user whether they performed any manual verification beyond the automated gates. Claude cannot infer this.

   Use `AskUserQuestion`:
   - Question: `"Did you perform any manual verification beyond the automated gates?"`
   - Options: `["Yes — I performed manual verification", "No — only automated gates were run"]`

   **If Yes:** follow up with a free-text request — "Briefly describe what you manually checked (one or two sentences)." — asked in plain chat, or typed by the owner into the question's "Other" box with the Yes. Store the user's verbatim answer for use in the PR body (team mode).

   **Skip the question** for a test batch that changes no product behavior — dropping an
   `export` keyword or deleting code nothing calls is not a behavior change (nothing to check by
   hand: store `No — test-only change`) — and for a plan step whose plan answers it.

   **If No:** store the literal string `No`.

   This is a disclosure, not a gate — `No` is a perfectly acceptable answer.
5. **Commit** — with these rules:
   - Run `git branch --show-current` first; it **must** equal the hotfix branch name. If not, switch before staging.
   - **Health check first:** run `tor-lifecycle check --base <base-branch> --json`. Every finding
     with `blocking: true` (A, B, or C this branch introduced) blocks the commit until fixed — offer
     the fix for each, plus `Stop`:
     - **A / B** — a merged requirement was edited or deleted on this branch without a record.
       Apply Step 1 item 6's eligibility rules first. Ask
       `"<TOR> — <title> was edited on this branch without a Change Record. Restore it or amend it?"`
       with `["Restore <TOR> from <base-branch>", "Amend <TOR> (owner approval)", "Stop"]`, dropping
       **Amend** when the rules would stop. **Restore** writes the block back from
       `tor-lifecycle text <TOR> --rev <base-branch>` (re-add a deleted one at its old position).
       **Amend** is Step 1 item 6's approval of record; run items 2a–2b, re-run item 3, and resume
       here — the one permitted insertion into the plan. When Amend was dropped, also print
       `To change the requirement, run /peak-workflow:capture-requirements <TOR> <change> from
       <base-branch> after this branch merges.` **Stop** says: `Uncommitted changes remain on
       <branch>; restore the feature file (git restore --source <base-branch> <file>) or discard
       the branch before running anything else.`
     - **C** — an ID this branch cites is neither live nor in a record: correct it to the live or
       successor ID, or remove the citation.

     Re-run the check after each fix. Other findings are warnings: name their count in one line
     and list this branch's own D and E (if any) in the PR body.
   - Stage by specific file path (not `git add -A`) — on the amendment path, also the Change Record,
     the feature file, its tracing sidecar, and the epic's status sidecar. Stage a deleted file with
     `git rm <path>`, and chain staging and the commit with `&&`, never `;`, so a failed stage
     stops the commit.
   - Never stage a screenshot or any image from item 1a, nor a new test file — except the new
     system-level tests of a doctor convert batch (Test-Batch Mode item 3), and the test helpers
     they need, which are its point.
   - Commit message subject: `fix: <one-line summary>` (for a lift that changes no code —
     a `/peak-workflow:doctor` copy-lift batch, or the first command of a split rename —
     `docs: <one-line summary>`; a test batch uses its own subject, Test-Batch Mode below)
   - If a GitHub issue number was provided, append a trailer line: `Closes #<N>`. If no issue number, omit the trailer.
   - **A plan step** (Step 1 item 3) also stages the plan file with its box ticked and a `Done:`
     line under the step, and ends the body `Refs #N` (`Closes #N` when it ticks the plan's last
     box) when the plan names a source issue — the Plan-step protocol.
   - For each requirement in play that is Verification failed, add the body line `Fixes: <TOR>` — `/peak-workflow:status` reads it to switch its nudge to the reverify.
   - On a supersede, add the body lines (one pair per lifted requirement in a copy lift) `Amends: <old TOR> → <successor> (<CR-ID>)` and
     `Reverified: <successor> PASS` (or `Unverified: <successor> — <reason>`) — the record solo mode
     keeps. A reword adds its `Amends:` line to its own commit (item 5a).
5a. **Reword <TOR>** (reword amendments only — omit otherwise). With no uncommitted change outside
   `docs/`, run the citing tests (`git grep -l -w <TOR> -- <Test directories>`; a test that cites by a `// Cites` comment above it runs with its whole file, not a name filter). All pass → edit the block
   in place, write the `reword` record per item 2a (`from` = the old fingerprint, `to` =
   `tor-lifecycle fingerprint` of the new block, `[evidence]` `commit` = `git rev-parse --short
   HEAD`, `result = "pass"`, `tests` = the citing files, and an `equivalence` sentence — why no
   plausible implementation passes one version and fails the other; for a **narrowing** reword,
   also `removed` and `text` in each `[[changes]]` entry and an `equivalence` saying why the
   unchanged tests check a superset — L5 choice 2), validate it, run item 5's health check,
   and commit `docs: reword <TOR> (<CR-ID>)` with the body line `Amends: <TOR> reworded
   (<CR-ID>)`. Any failure, or no citing tests → it is not a reword: ask
   `"<TOR> cannot be reworded: <reason>. How to proceed?"` with `["Supersede it", "Stop"]` —
   Supersede runs items 2a–2b as a supersede, then item 5 again. On a reword, item 5's subject
   names only the code change; with no code change, skip item 5's commit (5a's evidence commit is
   HEAD) and put the `Closes #<N>` trailer on this commit instead. A copy lift's narrowing
   rewords share one record and one commit, `docs: reword <N> requirements to the outcome form,
   keeping their IDs (<CR-ID>)`, with one `Amends: <TOR> reworded (<CR-ID>)` line each.
6. **Ship** — branch on the ship mode chosen in Step 2:

   ### If ship mode is SOLO
   - `git checkout <base-branch>`
   - `git merge <hotfix-branch> --no-ff -m "<fix|test|docs>: merge <hotfix-branch> — <one-line summary>"`
   - `git branch -d <hotfix-branch>`
   - Do **not** push.
   - Report: `Branch <hotfix-branch> merged into <base-branch> and deleted. Changes not pushed — run 'git push' when ready.`

   ### If ship mode is TEAM
   - `git push -u origin <hotfix-branch>`
   - `gh pr create --base <base-branch> --title "<fix|test|docs>: <one-line summary>" --body "<body>"`
   - When item 1a took screenshots, the body also carries the checklist line `- [ ] Drag in the before/after screenshots (<paths>)`. Nothing image-related is committed.
   - Body template (populate from the issue body, quality gate results, and the manual-verification value captured in Step 4):

     ```
     ## Summary
     <2–3 sentence summary of the fix>

     <if issue number is known:>
     Closes #<N>

     ## Verification

     **Highlights**
     - ✅ <check> was run and it passed.
     - ⚠️ <check> passed with <exception>.

     **Conclusion:** <1–2 sentences explaining why the fix is safe to merge>

     **Manual verification performed:** <Yes | No>
     <if Yes: user-provided description from Step 4 on the next line>

     <only when item 1a took screenshots:>
     Screenshots: drag in <before/after paths> (kept outside the repo; `gh` cannot upload images)

     <only when the branch adds a Change Record, a Disputed requirement is in play, or this
     branch has its own D or E findings:>
     ## Requirement changes
     | Record | Kind | Requirement | Approved by |
     |---|---|---|---|
     | CR-… | supersede | TOR-old → TOR-new — <successor title> | <approved_by> |
     <one row per `[[changes]]` entry of each record the branch adds (`git diff --name-only --diff-filter=A <base-branch> -- docs/requirements/changes/`); titles from one `tor-lifecycle titles` run.
      Then, if any: `Reverified: <successor> PASS` (or `marked unverified — <reason>`), `Disputed: TOR-… (<CR-ID>, <N> days)`, and this branch's own D / E findings, one line each>

     🤖 Generated via /peak-workflow:quick-fix
     ```

     Use literal Unicode ✅ ⚠️ ❌ — not shortcodes. Highlights are selective (2–4 bullets typical); skip trivialities.

     If no GitHub issue number was provided (a free-text request, no triage handoff), omit the `Closes #<N>` line entirely — do not leave a bare `Closes #` in the rendered body.

   - **Announce PR on the GitHub issue** (conditional) — run only if an issue number was resolved in Step 1 **and** `gh auth status` succeeds:
     ```bash
     gh issue comment <N> --body "PR opened for this fix: <PR url>. Awaiting review."
     ```
     Capture the PR URL from the `gh pr create` output. If `gh auth status` fails or the comment command errors, print a warning (`gh issue comment failed — PR is still open, manual issue update may be desired`) and continue. Skip entirely in solo mode — nothing external to link to.
   - Stay on the hotfix branch. Do **NOT** run `gh pr merge` — merging is the reviewer's responsibility.
   - Do **NOT** delete the hotfix branch. GitHub auto-delete (if enabled) or manual cleanup handles it after the PR is merged.
   - Report: `PR opened: <url>. Feature branch <hotfix-branch> pushed. Await review; do not merge locally.`

7. **Present next steps** — print the PR URL (team) or a merge confirmation (solo), and note that no further tracking is required (quick-fixes are not in `implementation-plan/index.md`). Then, when they apply:
   - For each requirement in play that was **Changed since verified** or **Verification failed**
     (Step 1 item 5), or a successor shipped marked unverified: `Re-check it in a fresh context (a new session, or a new agent):
     /peak-workflow:wrapup-epic <owning epic> reverify <TOR>` (after a team-mode PR merges).
   - For each requirement in play that a platform check left failing (Step 1 item 5): `On
     <platform>, re-check it in a fresh context (a new session, or a new agent):
     /peak-workflow:wrapup-epic <platform check> reverify <TOR>` (after a team-mode PR merges) — and
     `Run the Tests command on the other systems CLAUDE.md's Target OS names too: this fix was
     only run on <platform>.`
   - Behavior with no requirement (item 1a): `No requirement states this behavior — capture it: /peak-workflow:capture-requirements <behavior>`.
   - An unassigned successor: `Plan it: /peak-workflow:add <what it does> (<successor>)`.
   - A plan step: the orientation block of `CLEANUP_PLAN_TEMPLATE.md`, read from the plan file
     after its own tick (in team mode, it says the tick reaches the base when the PR merges).
   - A superseded requirement that a `CLAUDE.md` line describes (its tracing entry cites
     `CLAUDE.md`, or a Tool Hygiene / UX Baseline line states the old block's key literals — grep
     for them): `CLAUDE.md <section>: <label> still describes the old behavior — update it by
     hand.`

## Test-Batch Mode (from `/peak-workflow:doctor`)

Replaces Step 4's items 1a–5a (its commit rules included: a convert batch stages its new tests) for args recognised in Step 1 item 3; Step 2 (ship mode) and Step 3 (branch) stay, Step 4 item 4 (manual verification) runs inside item 5 below, and Step 4 items 6–7 inside item 6. There is no size limit on a delete batch (deleting whole files is mechanical, and item 1's guard keeps each safe); a convert batch takes at most 15 requirements. **Several batches in one session**: run them one after another, each on its own branch, commit and ship, asking the ship-mode question once (Step 2). **Board.** Any kept or new test in `tests/hil` — in a delete or a convert batch — needs the board and follows the **Bench only** rule (Step 4 item 3). Check the board as `start-epic` Step 2 does ("Hardware on the desk", item 3) (the `CLAUDE.md` Local Environment `HIL port:` line) in item 1, before any file changes; with none connected, change nothing, check out `<base-branch>`, delete the empty hotfix branch (`git branch -d`), and say the batch waits for the board — re-run the same hand-off once it is connected. The plan lists these numbered items:

1. **Check the board** when the batch needs it (above), then apply the batch's `(cite …)`, `(recite …)`, `move …`, `expect …` and `(convention; keep …)` entries (item 2's first bullet) — so the guard and `tor-lifecycle cover` see the cover they add — then **re-check the coverage guard** (Step 1 item 5c) and print what was dropped. A recite, move or convention keep the guard then drops is undone.
2. **Delete batch** (`Remove redundant tests — batch k of n …`):
   - The `(cite …)`, `(recite …)`, `move …`, `expect …` and `(convention; keep …)` entries were applied in item 1, as Step 1 item 3 says; now the deletions, a `(convention; move …)` entry's after its script is written, wired into the check gate and run; a script that cannot reproduce the check, or fails against the product, asks `"<entry>: the check script <reason>. How to proceed?"` with `["Drop this entry", "Stop"]` (delegated: Drop, listed under "Choices made for you") and leaves the test in place. Before deleting a `duplicate-case`, `same-level` or `overlap` test, note what it checks beyond the TOR's Then (an extra field, a key name): the report lists each as `Not carried over: <check> — <path::name>`.
   - Delete the named tests (a `path::name` entry removes that test only; a bare path removes the file; a test a loop or `test.each` generates inside a `describe` of its own goes with that whole block — delete by the block's braces, not the rows' line numbers, and let the type check confirm no stray `});` is left) and the helpers only they use (`git grep` first — a helper any kept test other than its own helper checks imports stays, and so does one a tooling file such as `bunfig.toml` or `package.json` still names: remove that reference too, or keep the helper). A deleted helper takes its helper checks with it. **A file the batch empties** — every test left in it was an entry, whatever the step said — is removed too; say so in the report (`Also removed: <path> — emptied by this batch`).
   - **Cleanup, on every batch** — delete and convert alike, including one that deletes tests from inside a kept file — in this order:
     0. **An emptied Test directory's tooling**, when the batch empties one: its preload, devDependencies, the build system's registration of it (a CMake `add_subdirectory`, a test target) and the `test` script's path — as doctor Step 4 lists it (the whole `test` script and its call from `check` when no unit-runner directory is left; Knip `entry` globs that now match nothing). **Before removing each piece, `git grep` the kept tests and their fixtures for it**: a piece they still use (a fixture of a live requirement's test loading the same preload or testing library) stays, and the report names it, the test and its requirement. After removing a devDependency, run the install and the type check again: a type the removed package brought in by accident (Node's type definitions, say) is now declared directly.
     1. **Lint** (the project's lint gate): remove the unused imports and locals the deletions left. Delete unused code by hand — never accept a lint auto-fix that renames it (`_name`) instead of removing it.
     2. **Dead code** (the project's deadcode gate, when it has one), then a search the gate can miss: `git grep -w` each symbol the deleted files imported from outside the test directories (an entry-point script's exports are not reported). For each symbol only the deleted tests used — in product code or in a test helper module that stays — drop the `export` keyword when the symbol is still used in its own file; delete it when nothing uses it at all, together with whatever only it used (a parser, its constants), then trim that module's now-unused imports and the comments describing what went. Do all of them in one pass, then run lint, the type check and the dead-code gate again until clean.
     3. **Words that name what went**: `git grep -n -F` each deleted test's file name and name, and each removed helper or export, across the code, the test directories and `docs/*.md`. Fix code and test comments; update the line in a current-state document (`docs/architecture.md`, `docs/design-notes.md`) in the same commit; leave a decision log, changelog or handoff as it is (it records the past). `CLAUDE.md` lines become hand edits (item 4).
   - Run the **kept tests** Step 1 item 5c found plus the fast gates (Step 4 item 3): one run of the test command narrowed by a name filter that matches the batch's TOR IDs (one regular expression over the kept test files, e.g. `--grep "TOR-05-aaa|TOR-05-bbb"`). A test skipped on this platform is reported (`skipped on <platform>`), not counted as a failure. Then the full-suite question (the plan's answer for a plan step).
3. **Convert batch** (`Convert tests to system level — batch k of n …`) — apply any cite entries first; then per TOR, in order (skipping a convert item 5c skipped):
   - **Platform.** An entry marked `needs <computer>` that this computer is not: leave it, and report `Deferred: <entry> — needs <computer>`. When only one branch of a TOR's Then can be shown here, convert that branch, keep the old tests that check the other, and report it the same way. A plan step **adds** each deferral to the plan in the same commit — appended to the unticked step that already needs that computer, or as a new unticked step before the Hand edits step, with its `Needs:` line and entries — and its `Done:` line names that step, so nothing deferred is lost under a ticked box. A seam that draws another platform's chrome keeps the host's framework defaults: exclude them in the test, as the block's **Doubles** bullet says.
   - **Write** the system-level test named (a level from the **Requirements-based tests** block; the TOR ID in the test, a name mirroring its Given/When/Then), then run the project's lint and format check on that file before anything else. When the system level is a built app (Playwright against Electron, a packaged binary), run the build gate first, so the new test does not run against a stale build.
   - **Run it. Passes** → delete the old below-level tests and the helpers only they use, run item 2's **Cleanup** (its tooling item 0 included), then re-run the guard — also for every TOR an `also cited:` line names, since removing a file removes their tests in it. Before deleting, list the cases the old tests checked that the TOR's Then does not promise (a look-alike program, a missing service, caching): the report names each as `Not carried over: <case> — <old test>`, so the owner can decide whether it deserves a requirement. When the old file stays for a later step (it holds other TORs' tests), say so in the commit body.
   - **Fails** → first decide whether the new test or the product is wrong: a wrong locator, setup or wait is the test's own mistake — fix it and run again, at most two more tries. A failure that reproduces against the product (the old test's expectation, run by hand, also fails), or one still unexplained after the retries, goes on: ask `"<TOR>: the new <level> test fails: <reason>. How to proceed?"` with `["Drop <TOR>", "Stop"]`; on Drop, delete the failing new test file, leave its old tests in place and print a `/peak-workflow:quick-fix <bug>` line for the failure.
   - **Collides with another requirement** — the new test needs something a second live TOR forbids (an isolated home it rules out, a seam it bans): ask `"Converting <TOR> needs <what>, which <other TOR> — <title> forbids. How to proceed?"` with `["Drop <TOR> for now", "Amend or retire <other TOR> first", "Stop"]`. The second option leaves the entry undone and prints `/peak-workflow:capture-requirements <other TOR>` to run before this step again.

   These are the only tests a quick-fix ever writes. When every TOR is dropped and nothing changed, go back to the base branch and delete the hotfix branch (a plan step ticks its box in a `docs:` commit saying why). When the args carry no batch number and no plan step, use `batch 1` in the subject (a plan step's ID wins).
3a. **Tighten batch** (`Tighten partly testing tests …`) — per entry, add the named assertions to the existing test, drop its `(in part)` mark, and run it. A tightened test that fails against the product is a real bug, not a test mistake: ask `"<path::name> now fails: <reason>. How to proceed?"` with `["Drop this entry", "Stop"]` and print a `/peak-workflow:quick-fix <bug>` line. No test is deleted, so item 1's guard does not apply. The reverify each TOR needs is the plan's next step, in a fresh session; outside a plan, print `/peak-workflow:wrapup-epic <owning epic> reverify <TOR>` per TOR.
4. **Never edit `CLAUDE.md`.** When a directory was emptied, print the hand edit instead: `CLAUDE.md: remove <dir> from the Test directories line and any Tests entry naming it.` For a convention move, also print `CLAUDE.md: name <script> as the check for <section> — add it by hand.` (a plan step adds it to the Hand edits step unless already there). For each `CLAUDE.md` line that names a deleted test, file, helper or export (`git grep -n -F '<name>' -- CLAUDE.md`), print `CLAUDE.md:<line>: names <what went> — update it by hand.` A plan step also adds each to the plan's last step, Hand edits to `CLAUDE.md`.
5. **Commit** — run the fast gates (Step 4 item 3) first; they must pass. Run `tor-lifecycle check --base <base-branch> --json` and fix any blocking C finding (a cite this batch added names an ID that is neither live nor in a Change Record). Ask Step 4 item 4's manual-verification question (skipped as it says). Run `git branch --show-current` (must equal the hotfix branch), stage by specific path (deletions included; check `git status` shows every deletion staged; a plan step's plan file with its box ticked, per the Plan-step protocol), and commit `test: remove <N> redundant tests (doctor batch k)` — N counts test definitions removed, a whole file counting each test in it (convert batch: `test: convert <N> TORs to system-level tests (doctor batch k)`; tighten batch: `test: tighten <N> tests of partly tested requirements (doctor step <id>)`). Body, one line each (`kept by` comes from item 5c's result, not the args); keep it short — group what repeats. A long test name may be shortened in the body to its first words and `…` while it stays unique in its file (entries never shorten one: they locate tests by it):
   - `Removed: <path> — <kind>; <N> tests; TORs kept by <kept test files>` for a whole file — name the kept test files, not each test; write a full `path::name` only for a TOR with a single kept test (`<TOR> kept only by <path::name>`). TORs kept by the same tests share one line;
   - `Removed: <path::name> — <kind>; <TOR> kept by <path::name>` (one test);
   - `Removed: <path::name> — orphan, cites no live TOR`;
   - `Labelled: <path::name> — convention check, CLAUDE.md <section>`; `Moved to script: <path::name> → <script>`;
   - `Cited: <path::name> — <TOR>[, <TOR>…]`; `Recited: <path::name> — <old> → <new>`; `Moved: <old path> → <new path> — asserts <what>`; `Tightened: <path::name> — <TOR>: <what it now asserts>`;
   - `Skipped convert: <TOR> — already has <path::name>`;
   - `Also removed: <path or symbol>` for helpers, exports, emptied files and tooling lines;
   - convert: `Converted: <TOR> — <old entries> → <path::name>`, or `Converted: <TOR> — <path::name> (old tests stay until the step that empties <old file>)` when the old file stays for a later step; `Deferred: <entry> — needs <computer>`; `Not carried over: <case> — <old test>`.
   - a delete batch whose N is 0 (convention keeps, cites, recites, file moves and expects only) uses the subject `test: update <M> kept tests (doctor batch k)`, M counting the tests changed; `k` is the step's batch number, or a letter-ID step's own ID (`7a`);
   - a plan step: `Refs #N` (or `Closes #N` on the plan's last step) when the plan names a source issue.

   No requirement text changes, so there is **no reverify**, and the Change Record, feature-file and sidecar rules of Step 1 item 6 do not apply.
6. **Ship** and **present next steps** as Step 4 items 6–7 (subject prefix `test`; no `Closes` trailer unless an issue number was given or the plan step is the plan's last). Next steps print any `Dropped:`, `Deferred:` and `Not carried over:` items and the CLAUDE.md hand edits. A plan step then prints the orientation block of `CLEANUP_PLAN_TEMPLATE.md`, read from the plan file after its own tick.

## Step 5: Execute the Plan

Exit plan mode and execute every item in the plan in order. Do not add, skip, or reorder items.

## Step 6: What NOT to Do

- Do **NOT** create a spec file under `docs/implementation-plan/phase-*/`.
- Do **NOT** write a handoff file under `docs/implementation-plan/session-handoffs/`.
- Do **NOT** update `docs/implementation-plan/index.md` — quick-fixes are not tracked there.
- Do **NOT** assign an epic ID. Quick-fixes have no epic ID.
- Do **NOT** run `gh pr merge` in team mode.
- Do **NOT** add or commit a test, a screenshot or any image — except a doctor convert batch's system-level tests and the test helpers they need, and a convention move's check script (Test-Batch Mode).
- Do **NOT** modify any `.feature.md` or `.feature.tracing.json` file in `docs/requirements/`, or
  any epic sidecar, outside the amendment path (Step 1 item 6, plan items 2a, 2b, and 5a). That path changes
  one requirement — or a copy lift's quoting set — never a Safety one, with the owner's approval
  and a Change Record. A larger
  requirements change is not a quick fix — re-triage it with `/peak-workflow:triage`.
- Do **NOT** change a Complete epic's `status:` line, or remove anything from its `requirements:`
  line (the one exception: a non-ID entry `check` reports as finding C is corrected by hand on a
  `docs/` branch, never on the hotfix branch). Only `tor-lifecycle mark` writes its `requirements:` (append), `verified:`, and
  `unverified:` lines.
