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

You are implementing a small fix via the lightweight quick-fix path. Requirements are TORs (Tool Operational Requirements, a term from RTCA DO-330). Unlike `/peak-workflow:start-epic`, this path does **not** create an epic spec, does **not** touch `docs/implementation-plan/index.md`, and does **not** write a handoff file. The commit message (and optional PR) is the permanent record.

A quick-fix **adds no tests** and commits no screenshots. Requirements-based testing — levels, doubles, citing, and the coverage guard — is defined once, in the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; this file cites it. The only tests a quick-fix writes are the system-level tests of a doctor *convert* batch (Test-Batch Mode below).

The user's request: $ARGUMENTS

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
3. Interpret `$ARGUMENTS` (first strip a trailing `— amends <TOR-ID>[, <TOR-ID>…] (owner-approved)` — Step 1
   item 6 reads it):
   - If it parses as an integer or starts with `#`, treat it as a GitHub issue number. Run `gh issue view <N> --json title,body,labels,state` to fetch the title and body. Extract a **kebab-case slug** from the title: lowercase, alphanumerics and hyphens only, ≤ 40 characters, trailing punctuation stripped.
   - Otherwise, treat `$ARGUMENTS` as a free-text description. Derive a kebab-case slug from the first meaningful phrase of the description (same rules).
   - **Test batch.** Args starting `Remove redundant tests — batch` (a **delete batch**) or
     `Convert tests to system level —` (a **convert batch**) come from `/peak-workflow:doctor`.
     Follow **Test-Batch Mode** (below) instead of Step 4's fix plan; slug `remove-redundant-tests-<k>` or
     `convert-tests-<first TOR suffix>`. The amendment path (item 6) never applies — stop if item 3 stripped an
     `— amends` suffix from the args. A request to lift a *procedure*, *over-constrained* or *bundled* detail is not a quick-fix
     either: print `/peak-workflow:capture-requirements <TOR>` and stop.
     **Entries.** An entry names one test as `path::<full test name>` — locate it by that name; a
     trailing `@L<line>` is only a hint, since an earlier batch may have moved it — or a whole file
     as a bare `path`. A template name (`%s`, `${…}`) is given as the literal source title,
     placeholder as written; locate it by that title. A delete-batch entry ends `(<kind>[ + <kind>…]; N tests)`
     for a whole file, `(<kind>; <TOR>[, <TOR>…])` for one test, `(orphan; no TOR)` for an orphan,
     and `(helper check; <helper>)` for a helper check (deleted only with its helper); the kept tests
     are not named — item 5c finds them. A **cite** entry `(cite <TOR>[, <TOR>…])`: add those TOR
     IDs to the test's name, docstring or comment (a TOR the entry marks `(in part)` keeps that mark), run the test, and keep it — a cite is not a
     deletion and needs no guard check. A convert batch reads `Convert tests to system level — batch k of n: <TOR> (<level> test
     in <dir>; then remove <entry>, …), …`.
     For a test batch, item 5 prints one line per TOR the batch touches (`TOR-… — <state>`), not
     each requirement's title and state block, and its copy and amendment checks do not apply.
4. Compose a **one-line summary** of the fix — this becomes the commit subject and (in team mode) the PR title.
4a. **Size** (apply after item 5 has shown whether a requirement changes). When none does, the
   fix must be about two hours or less, however mechanical; if it is not, stop before any branch
   and recommend `/peak-workflow:add <request>` (an epic over the requirements it touches). Item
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
       3A.2a). Lift every quoted copy or control label in each block, not only the changed text —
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
   what keeps each TOR covered. For **each** item the args name, read the test(s) it deletes and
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
   `Dropped: <entry> — enforces a CLAUDE.md convention; owner decides`, whatever its kind. A
   helper-check entry whose helper a kept test still uses is dropped as `Dropped: <entry> — helper
   check; <helper> still used by <path::name>`; a helper check is never an orphan. Drop each item that fails, list it as `Dropped: <item> — <TOR> would be left untested`, and
   continue with the rest; when none is left, stop. Evaluate the guard against the batch's end state (every item deleted together, every cite applied), not item by item: a test this batch's own `(cite <TOR>)` entry names, without `(in part)`, counts as cover for that TOR as if the cite were applied — read it to confirm it checks the whole Then. A test the args call an orphan must really cite no TOR: one that does is dropped as `Dropped: <item> — not an orphan (cites <TOR>)`. A **convert** item is write-then-delete: it passes the guard once its new system-level test
   exists, so a TOR with no system-level test yet is the normal case for it, not a drop — unless
   a system-level test already cites that TOR at re-check time and checks its whole Then (a cite
   earlier in the run gave it one): then skip the convert — except a `# Safety` TOR's convert to HIL, skipped only when an automated `tests/hil` test already cites it — delete its old tests as plain `below-level` items under this guard,
   and report `Skipped convert: <TOR> — already has <path::name>`.
6. **Amendment path?** It applies when `$ARGUMENTS` ends with `— amends <TOR-ID>[, <TOR-ID>…]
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
       wording>` above the question `"<N> requirements quote <old text>. Lift them to the outcome
       form with this fix?"` (singular wording for one) (a doctor batch: `"<N> requirements quote UI wording (<the texts
       and screens the args name>). Lift them to the outcome form?"`) with `["Lift all <N> (owner approval)", "Stop"]` (`Lift it (owner approval)` for one) — "Fix the code
       only" would leave them quoting text the product no longer shows.

     On **Lift all**, every amendment is a supersede (the quoted text leaves the requirement) —
     generate each successor ID as below. On **Amend**, run the decision test as `capture-requirements` states it once
     (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md`, "Lifecycle Rules", L3) on the current block vs the proposed one: **reword-eligible** → the
     amendment is a **reword**; **meaning change** → a **supersede**. For a supersede, generate the
     successor ID now, in the same feature number — generate the 7-character suffix with `LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 7` and regenerate it while it is all digits or `git grep --untracked -q <suffix>` finds it anywhere (feature files and `docs/requirements/changes/` included) — so the plan's tests cite it from the
     start.
     Every successor (and every reworded block) is written in the **outcome form** (`capture-requirements`
     Step 3A.2a): the state plus **one domain action**, a Then that asserts **only what the title
     promises** — no key, click or focus-move procedure unless the title is about it, no count, order,
     timing or internal detail the title does not promise, and one When/Then. When the block
     also holds a `procedure`, `over-constrained` or `bundled` detail, this path never lifts it:
     stop with `/peak-workflow:capture-requirements <TOR>` (capture-requirements' "A requirement that
     quotes UI copy" rule).
     Carry the result into the plan (Step 4 items 2a and 5a).

## Step 2: Ask for Ship Mode

Use `AskUserQuestion` to pick the ship mode. Present both options neutrally — do **not** auto-detect a default, do **not** recommend one mode over the other. There is no reliable signal to determine which mode is correct for the user's context (repo permissions, team conventions, project phase, and personal preference all vary), so this choice must be made by the user every invocation.

- Question: `"Ship mode — solo (local merge, no push) or team (push + PR)?"`
- Options: `["Team — push and open PR", "Solo — local merge only"]`
- If `git remote` does not list `origin`, skip the question: say `No remote — shipping solo (local
  merge).` and use Solo.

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

Enter plan mode (a session without plan mode, such as a sub-agent, writes the plan as text and proceeds). The plan is the complete execution script for this fix — every step after plan approval must appear as an explicit numbered item. The plan must include these items in order:

1. **Read affected source files** — enumerate the specific files the fix touches.
1a. **Reproduce — without committing a test** (omit on an amendment-path fix that changes no behavior — item 2b's reverify, or item 5a's citing tests, is its evidence). **Never commit a new test.**
   - **UI change** (copy, layout, styling, a visible bug) — take the **before** screenshot here, with the project's Playwright harness or `playwright-cli`, saved in a temp folder **outside the repo** (`mktemp -d`; never staged, never committed); item 3 takes the **after** one and shows both to the owner for visual confirmation before item 4. Name the folder in the plan.
   - **Behavior bug** — reproduce it with an uncommitted probe (a throwaway script or command) or by running the product. If it does not reproduce on the base branch, ask via `AskUserQuestion` `"The bug does not reproduce: <evidence>. How to proceed?"` — `["Fix it anyway", "Stop"]`.
   - **Behavior no requirement states** (item 5 found no TOR for it; a purely cosmetic or layout change is not a behavior and does not print the suggestion) — fix it, and item 7 prints `/peak-workflow:capture-requirements <behavior>` so the behavior gets a requirement (and, in its epic, a system-level test).
2. **Implement the fix** — name the specific files being modified and what changes. A copy or layout fix (Step 1 item 5) also updates the screen's `ux/screens.md` row and States block and its wireframe (when the project has them), and the tests that assert the old text (updating an existing assertion is not adding a test). A `/peak-workflow:doctor` copy-lift batch changes no code and no copy: this item only retargets the citing tests to the successors. Either kind also reconciles `ux/screens.md` and the wireframe (when the project has them) with what the app shows and the tests assert for the lifted requirements — adding missing copy (alert titles included) and correcting copy that differs. A test or
   comment that cites a retired or superseded ID (`tor-lifecycle sweep <ID>`) may be retargeted to
   its successor or deleted as part of the fix — a test-and-comment-only change.
2a. **Amend the requirement** (amendment path only — omit otherwise). Written as
   `capture-requirements` states it once (`${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/SKILL.md`, "Lifecycle Rules" L4 and L5;
   `${CLAUDE_PLUGIN_ROOT}/skills/capture-requirements/CHANGE_RECORD_TEMPLATE.md`; the record's `CR-`
   suffix is generated like the successor's),
   with `approved_via = "quick-fix"`, `approved_by` = `git config user.name`, and `refs` naming the
   issue (if any) and `"epic <owning epic>"`. Check the record with `tor-lifecycle validate <record>`
   until it prints `ok`.
   - **Reword** (same ID): nothing here — the reword is item 5a, after the code commit, because
     its evidence must be the tree the citing tests ran against.
   - **Supersede** (new ID): write the successor's block — in the outcome form (Step 1 item 6; `capture-requirements` 3A.2a) — in place of the old one (L5 choice 3),
     the `supersede` record (a copy lift writes **one** record with one `[[changes]]` entry per
     lifted requirement, each with its own successor; old `text` and `fingerprint` from
     `tor-lifecycle text <TOR> --rev <base-branch> --json`), and the tracing swap — delete the old
     entry (its sources go into `traced_to`) and add the successor's with the same `traces_to` and
     `"rationale": "Supersedes <old TOR> (<CR-ID>): <reason>"`. The fix's tests cite the
     successor; retarget any test still citing the old ID, and every other citation outside
     `docs/requirements/` (`tor-lifecycle sweep <old ID>`: `tests/manual/` checklists,
     `docs/architecture.md`, `docs/design-notes.md`) — renaming a checklist file named by the ID
     with `git mv`. With no owning epic, the successor stays
     unassigned: Step 4 item 7 prints `/peak-workflow:add` for it. The successor's `rationale`
     keeps the old entry's rationale first when it still holds.
   - **Disputed** (the requirement has an open `pending` record): ask capture-requirements 3C step
     3's settle question. Yes → `refs` also lists the pending record's ID. No → also write the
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
     `wrapup-epic` Step 1.2 item 7 does. A match is a PASS with the annotation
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

   When the fix is UI-visible, take the item 1a *after* screenshot here and show both to the owner. Then ask with `AskUserQuestion` — question `"Candidate tests passed. Run the full suite too?"`, options `["No — candidate tests are enough", "Run the full suite"]`, **default No** (`wrapup-epic` still runs the full suite for epics). When `CLAUDE.md`'s Important Reminders carry the **Bench only** rule, follow it before any gate that flashes or runs the board or runs `tests/hil/`. Report each as PASS / FAIL / CANNOT VERIFY (only CANNOT VERIFY if the environment genuinely cannot be stood up); a fix with no candidate test says `no candidate tests`.
4. **Capture manual verification** (asked during execution, after quality gates and before the commit) — ask the user whether they performed any manual verification beyond the automated gates. Claude cannot infer this.

   Use `AskUserQuestion`:
   - Question: `"Did you perform any manual verification beyond the automated gates?"`
   - Options: `["Yes — I performed manual verification", "No — only automated gates were run"]`

   **If Yes:** follow up with a free-text request — "Briefly describe what you manually checked (one or two sentences)." Store the user's verbatim answer for use in the PR body (team mode).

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
     the feature file, its tracing sidecar, and the epic's status sidecar.
   - Never stage a screenshot or any image from item 1a, nor a new test file.
   - Commit message subject: `fix: <one-line summary>` (for a lift that changes no code —
     a `/peak-workflow:doctor` copy-lift batch, or the first command of a split rename —
     `docs: <one-line summary>`; a test batch uses its own subject, Test-Batch Mode below)
   - If a GitHub issue number was provided, append a trailer line: `Closes #<N>`. If no issue number, omit the trailer.
   - For each requirement in play that is Verification failed, add the body line `Fixes: <TOR>` — `/peak-workflow:status` reads it to switch its nudge to the reverify.
   - On a supersede, add the body lines (one pair per lifted requirement in a copy lift) `Amends: <old TOR> → <successor> (<CR-ID>)` and
     `Reverified: <successor> PASS` (or `Unverified: <successor> — <reason>`) — the record solo mode
     keeps. A reword adds its `Amends:` line to its own commit (item 5a).
5a. **Reword <TOR>** (reword amendments only — omit otherwise). With no uncommitted change outside
   `docs/`, run the citing tests (the test-directory files among `git grep -l -w <TOR> -- . ':!docs/'`). All pass → edit the block
   in place, write the `reword` record per item 2a (`from` = the old fingerprint, `to` =
   `tor-lifecycle fingerprint` of the new block, `[evidence]` `commit` = `git rev-parse --short
   HEAD`, `result = "pass"`, `tests` = the citing files, and an `equivalence` sentence — why no
   plausible implementation passes one version and fails the other), validate it, run item 5's health check,
   and commit `docs: reword <TOR> (<CR-ID>)` with the body line `Amends: <TOR> reworded
   (<CR-ID>)`. Any failure, or no citing tests → it is not a reword: ask
   `"<TOR> cannot be reworded: <reason>. How to proceed?"` with `["Supersede it", "Stop"]` —
   Supersede runs items 2a–2b as a supersede, then item 5 again. On a reword, item 5's subject
   names only the code change; with no code change, skip item 5's commit (5a's evidence commit is
   HEAD) and put the `Closes #<N>` trailer on this commit instead.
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

     If no GitHub issue number was provided (free-text `$ARGUMENTS`, no triage handoff), omit the `Closes #<N>` line entirely — do not leave a bare `Closes #` in the rendered body.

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
     (Step 1 item 5), or a successor shipped marked unverified: `Re-check it in a new session:
     /peak-workflow:wrapup-epic <owning epic> reverify <TOR>` (after a team-mode PR merges).
   - Behavior with no requirement (item 1a): `No requirement states this behavior — capture it: /peak-workflow:capture-requirements <behavior>`.
   - An unassigned successor: `Plan it: /peak-workflow:add <what it does> (<successor>)`.
   - A superseded requirement that a `CLAUDE.md` line describes (its tracing entry cites
     `CLAUDE.md`, or a Tool Hygiene / UX Baseline line states the old block's key literals — grep
     for them): `CLAUDE.md <section>: <label> still describes the old behavior — update it by
     hand.`

## Test-Batch Mode (from `/peak-workflow:doctor`)

Replaces Step 4's items 1a–5a (its commit rules included: a convert batch stages its new tests) for args recognised in Step 1 item 3; Step 2 (ship mode) and Step 3 (branch) stay, Step 4 item 4 (manual verification) runs inside item 5 below, and Step 4 items 6–7 inside item 6. **Board.** Any kept or new test in `tests/hil` — in a delete or a convert batch — needs the board and follows the **Bench only** rule (Step 4 item 3). Check the board as `start-epic` Step 2 does ("Hardware on the desk", item 3) (the `CLAUDE.md` Local Environment `HIL port:` line) in item 1, before any file changes; with none connected, change nothing, check out `<base-branch>`, delete the empty hotfix branch (`git branch -d`), and say the batch waits for the board — re-run the same hand-off once it is connected. The plan lists these numbered items:

1. **Check the board** when the batch needs it (above), then **re-check the coverage guard** (Step 1 item 5c) and print what was dropped.
2. **Delete batch** (`Remove redundant tests — batch k of n: <entry> (<kind>; N tests | <TOR>[, <TOR>…]), …`):
   - Apply each `(cite …)` entry first, as Step 1 item 3 says, then the deletions.
   - Delete the named tests (a `path::name` entry removes that test only; a bare path removes the file) and the helpers only they use (`git grep` first — a helper any kept test other than its own helper checks imports stays, and so does one a tooling file such as `bunfig.toml` or `package.json` still names: remove that reference too, or keep the helper). A deleted helper takes its helper checks with it.
   - When the batch empties a Test directory, also remove its tooling: preload, devDependencies, the build system's registration of it (a CMake `add_subdirectory`, a test target) and the `test` script's path — as doctor Step 4 lists it (the whole `test` script and its call from `check` when no unit-runner directory is left; Knip `entry` globs that now match nothing).
   - On **every** batch — including one that deletes tests from inside a kept file — run the project's deadcode gate, when it has one, after the deletions and remove each export or type that only the deleted tests imported (drop the `export` keyword when the symbol is still used in its own file); fix code comments that name a deleted test.
   - Run the **kept tests** Step 1 item 5c found plus the fast gates (Step 4 item 3), then offer the full suite there (default No).
3. **Convert batch** (`Convert tests to system level — batch k of n: <TOR> (<level> test in <dir>; then remove <entry>, …), …`) — apply any cite entries first; then per TOR, in order (skipping a convert item 5c skipped): write the system-level test named (a level from the **Requirements-based tests** block; the TOR ID in the test, a name mirroring its Given/When/Then) and run it. **Passes** → delete the old below-level tests and the helpers only they use, run the deadcode cleanup of item 2, then re-run the guard. **Fails** → first decide whether the new test or the product is wrong: a wrong locator, setup or wait is the test's own mistake — fix it and run again, at most two more tries. A failure that reproduces against the product (the old test's expectation, run by hand, also fails), or one still unexplained after the retries, goes on: ask `"<TOR>: the new <level> test fails: <reason>. How to proceed?"` with `["Drop <TOR>", "Stop"]`; on Drop, delete the failing new test file, leave its old tests in place and print a `/peak-workflow:quick-fix <bug>` line for the failure. These are the only tests a quick-fix ever writes. When every TOR is dropped and nothing changed, go back to the base branch and delete the hotfix branch. When the args carry no batch number, use `batch 1` in the subject.
4. **Never edit `CLAUDE.md`.** When a directory was emptied, print the hand edit instead: `CLAUDE.md: remove <dir> from the Test directories line and any Tests entry naming it.` For each `CLAUDE.md` line that names a deleted test or file (`git grep -n -F '<file name>' -- CLAUDE.md`), print `CLAUDE.md:<line>: names <deleted test> — update it by hand.`
5. **Commit** — run the fast gates (Step 4 item 3) first; they must pass. Run `tor-lifecycle check --base <base-branch> --json` and fix any blocking C finding (a cite this batch added names an ID that is neither live nor in a Change Record). Ask Step 4 item 4's manual-verification question. Run `git branch --show-current` (must equal the hotfix branch), stage by specific path (deletions included; check `git status` shows every deletion staged), and commit `test: remove <N> redundant tests (doctor batch k)` — N counts test definitions removed, a whole file counting each test in it (convert batch: `test: convert <N> TORs to system-level tests (doctor batch k)`). Body, one line each (`kept by` comes from item 5c's result, not the args):
   - `Removed: <path> — <kind>; <TOR> kept by <path::name>` (a whole file; several TORs separated by `, `);
   - `Removed: <path::name> — <kind>; <TOR> kept by <path::name>` (one test);
   - `Removed: <path::name> — orphan, cites no TOR`;
   - `Cited: <path::name> — <TOR>[, <TOR>…]`;
   - `Skipped convert: <TOR> — already has <path::name>`;
   - `Also removed: <path or symbol>` for helpers, exports and tooling lines;
   - convert: `Converted: <TOR> — <old entries> → <path::name>`. No requirement text changes, so there is **no reverify**, and the Change Record, feature-file and sidecar rules of Step 1 item 6 do not apply.
6. **Ship** and **present next steps** as Step 4 items 6–7 (subject prefix `test`; no `Closes` trailer unless an issue number was given). Next steps print any `Dropped:` items and the CLAUDE.md hand edit.

## Step 5: Execute the Plan

Exit plan mode and execute every item in the plan in order. Do not add, skip, or reorder items.

## Step 6: What NOT to Do

- Do **NOT** create a spec file under `docs/implementation-plan/phase-*/`.
- Do **NOT** write a handoff file under `docs/implementation-plan/session-handoffs/`.
- Do **NOT** update `docs/implementation-plan/index.md` — quick-fixes are not tracked there.
- Do **NOT** assign an epic ID. Quick-fixes have no epic ID.
- Do **NOT** run `gh pr merge` in team mode.
- Do **NOT** add or commit a test, a screenshot or any image — except a doctor convert batch's system-level tests (Test-Batch Mode).
- Do **NOT** modify any `.feature.md` or `.feature.tracing.json` file in `docs/requirements/`, or
  any epic sidecar, outside the amendment path (Step 1 item 6, plan items 2a, 2b, and 5a). That path changes
  one requirement — or a copy lift's quoting set — never a Safety one, with the owner's approval
  and a Change Record. A larger
  requirements change is not a quick fix — re-triage it with `/peak-workflow:triage`.
- Do **NOT** change a Complete epic's `status:` line, or remove anything from its `requirements:`
  line (the one exception: a non-ID entry `check` reports as finding C is corrected by hand on a
  `docs/` branch, never on the hotfix branch). Only `tor-lifecycle mark` writes its `requirements:` (append), `verified:`, and
  `unverified:` lines.
