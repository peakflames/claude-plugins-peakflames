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
argument-hint: "<issue-number | free-text description> [(answers: solo | team; candidate tests | full suite; no manual check)]"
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

A quick-fix **adds no tests** and commits no screenshots. Requirements-based testing — levels, doubles, citing, and the coverage guard — is defined once, in the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`; this file cites it. The only tests a quick-fix writes are the system-level tests of a doctor *convert* batch (Test-Batch Mode, in `TEST_BATCHES.md`).

The user's request: $ARGUMENTS

Everything below refers to it as **the request above** — read it there; it is never repeated.

## Format Guard

**Before any other action:** run `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" format`.
On exit 0 (`verdict: current`, or `new` for a project with no peak-workflow files yet), continue.
On any other exit, print its output and stop — it names the fix (`/peak-workflow:upgrade`, a
plugin update, or a Python install). After this guard, read the project's files only in the
current format.


## Files in this skill

`SKILL.md` holds the guards, Step 1's reading of the request (a plan step, **Clearing retired
citations**, a test batch, an amendment) and the main path. The rest is in files beside it, each
read as `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/<FILE>`. A step that cites a section by number (Step 1 item 5c,
Step 4 item 2b) means: read it in the file this table names.

| File | Holds | Read by |
|---|---|---|
| `TEST_BATCHES.md` | Step 1 item 3's test-batch **Entries**, Step 1 item 5c (coverage guard), Test-Batch Mode | a `/peak-workflow:doctor` delete, convert or tighten batch |
| `AMENDMENTS.md` | Step 1 item 6 (amendment path), Step 4 items 2a (amend), 2b (reverify the successor) and 5a (reword) | an `— amends` request (not a test batch, which stops at item 3), a copy lift, a requirement found wrong; Step 4 item 5's health check, on an A / B finding; add's adopt form and capture-requirements Step 3E, for item 2b's brief |

---

Follow these steps exactly:

## Step 1: Load Context and Resolve the Request

1. Read `CLAUDE.md` at the repo root — extract the **Verification & Quality Gates** section (build, tests, lint, UI checks) that apply to this fix.
2. Read `docs/architecture.md` for system context (if it exists).
3. Interpret the request above (first strip these parts from its end, in whatever order they stand: `— amends <TOR-ID>[, <TOR-ID>…] (owner-approved)`, which Step 1
   item 6 reads; `(answers: …)`, for **Answers given up front**, below; and a `(plan <path>, step <id>)` reference, which makes this run a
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
   - **Answers given up front.** The `(answers: …)` part, or the brief that started this run, may
     already answer what this skill asks: the ship mode (Step 2), the full suite (Step 4 item 3:
     candidate tests, candidate tests plus named ones, or the full suite), and `no manual check`
     (Step 4 item 4; a check done by hand cannot be reported before the fix exists). A brief may
     also answer any other question it names. Take each answer given, say `<question>: <answer>
     (given up front)` instead of asking, and ask only what remains. Requirement changes are the
     exception: no answer given up front approves one (item 6 asks the owner with the proposed wording). When there is nobody
     to ask (a sub-agent) and a question has no answer, stop there, leave the branch as it is, and
     report the question, its options and your recommendation to whoever started the run. A plan
     step takes its answers from the plan instead.
   - **Clearing retired citations.** Args starting `Clear the citations of` (printed by
     `capture-requirements` for a `removal = "tests"` retire, or a doctor plan step) — a
     test-and-comment-only fix: remove each retired ID from the cites `tor-lifecycle sweep <ID>` (the helper, as item 5 calls it)
     lists. A test left citing no live TOR is not deleted here: label it `// Convention check:
     CLAUDE.md <section>` when it checks the rule the retired requirement stated and the owner
     keeps it (ask once for all, naming each), else list it as `orphan` for a doctor delete step.
     Commit `test: clear the citations of <N> retired requirements (<CR-ID>)`; no reverify.
   - **Test batch.** Args starting `Remove redundant tests — batch` (a **delete batch**),
     `Convert tests to system level —` (a **convert batch**) or `Tighten partly testing tests` (a
     **tighten batch**) come from `/peak-workflow:doctor`. Follow **Test-Batch Mode** (`TEST_BATCHES.md`)
     instead of Step 4's fix plan; slug `remove-redundant-tests-<k>` (`<k>` is the batch number, or
     a letter-ID step's own ID, `7a`),
     `convert-tests-<first TOR suffix>` or `tighten-tests-<first TOR suffix>`. A plan step's
     entries are the lines of its entries block in the plan file; older hand-offs list them in the
     args after the colon. The amendment path (item 6) never applies — stop if item 3 stripped an
     `— amends` suffix from the args, printing `A test batch changes no requirement: re-run it without
     the — amends suffix, and amend <TOR> with /peak-workflow:capture-requirements <TOR>.` A request to lift a *procedure*, *over-constrained* or *bundled* detail is not a quick-fix
     either: print `/peak-workflow:capture-requirements <TOR>` and stop.
     **Entries.** How to read each entry the batch names is in `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/TEST_BATCHES.md`.
     For a test batch, item 5 prints one line per TOR the batch touches (`TOR-… — <state>`), not
     each requirement's title and state block, and its copy and amendment checks do not apply.
4. Compose a **one-line summary** of the fix — this becomes the commit subject and (in team mode) the PR title.
4a. **Size** (apply after item 5 has shown whether a requirement changes). When none does, the
   fix must be about two hours or less, however mechanical; if it is not, stop before any branch
   and recommend `/peak-workflow:add <request>` (an epic over the requirements it touches; no plan yet: `/peak-workflow:plan-project`) —
   for a requirement a platform check left failing (item 5), `/peak-workflow:add task — make <TOR>
   hold on <platform>` instead, built there, then the platform check's reverify. Item
   6 sizes a fix that does change one. A doctor test batch is already sized: skip this rule.
5. **Requirements in play.** The helper is always called as
   `sh "${CLAUDE_PLUGIN_ROOT}/scripts/tor-lifecycle" <command>` (written `tor-lifecycle` below and in the files beside this one);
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
5c. **Coverage guard** (test batches only — skip otherwise). In
   `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/TEST_BATCHES.md`.
6. **Amendment path?** It applies when item 3 stripped an `— amends <TOR-ID>[, <TOR-ID>…]
   (owner-approved)` part (from `/peak-workflow:triage` or `/peak-workflow:doctor`), when item 5 found a
   copy lift, or when reading the code shows that a requirement in play is itself wrong, not the
   code. Settle it before the branch, as `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md` says.

## Step 2: Ask for Ship Mode

Use `AskUserQuestion` to pick the ship mode. Present both options neutrally — do **not** auto-detect a default, do **not** recommend one mode over the other. There is no reliable signal to determine which mode is correct for the user's context (repo permissions, team conventions, project phase, and personal preference all vary), so the user makes this choice on every invocation, by answering here or up front (Step 1 item 3).

- Question: `"Ship mode — solo (local merge, no push) or team (push + PR)?"`
- Options: `["Team — push and open PR", "Solo — local merge only"]`
- If `git remote` does not list `origin`, skip the question: say `No remote — shipping solo (local
  merge).` and use Solo.
- An answer given up front (Step 1 item 3) skips the question. With no `origin`, Solo applies even when it says
  team: say so.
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
1a. **Reproduce — without committing a test** (omit on an amendment-path fix that changes no behavior — item 2b's reverify, or item 5a's citing tests, is its evidence). **Never commit a new test.** Do this item before the first edit, while the branch still equals `<base-branch>`. If the fix is already in the working tree, don't stash it: run this item in a second checkout of the base (`git worktree add --detach <temp folder> <base-branch>`, removed afterwards with `git worktree remove --force <temp folder>`).
   - **UI change** (copy, layout, styling, a visible bug) — take the **before** screenshot here, with the project's Playwright harness or `playwright-cli`, saved in a temp folder **outside the repo** (`mktemp -d`; never staged, never committed); item 3 takes the **after** one and shows both to the owner for visual confirmation before item 4. Name the folder in the plan.
   - **The test is wrong, not the product** — the product does what the requirement's Then allows, and the test asserts or assumes more (it races an instant change the requirement permits, say). Show it from the requirement's text (`tor-lifecycle text <TOR>`) and the test; a race that reading them shows needs no reproduction. Item 2 then changes only the test, which must still check the whole Then; the commit is a `test:` one (item 5), and the project's changelog gets no entry.
   - **Flaky test** (it passes and fails on the same code, whichever side is wrong) — run it here with the runner's repeat option (`--repeat-each=<n>` in Playwright; a shell loop where there is none), at least 5 times, and about three times the interval it is said to fail at (25 for one run in eight), and again in item 3 with the same count. When no run fails before, the later count proves nothing: unless reading the test and the requirement shows the cause, ask the next bullet's question. Give both counts (`failed <x> of <n> before, <y> of <n> after`) in item 3's report and the commit body; any failure after is a FAIL.
   - **Behavior bug** — reproduce it with an uncommitted probe or by running the product. A probe is a throwaway script in a temp folder outside the repo; one that needs the project's test runner is a new untracked file `probe-<slug>` beside the tests, named so the runner picks it up. Never edit a tracked test to probe. Run the probe again after item 2, and delete it before item 3. If it does not reproduce on the base branch, ask via `AskUserQuestion` `"The bug does not reproduce: <evidence>. How to proceed?"` — `["Fix it anyway", "Stop"]`.
   - **Behavior no requirement states** (item 5 found no TOR for it; a purely cosmetic or layout change is not a behavior and does not print the suggestion) — fix it, and item 7 prints `/peak-workflow:capture-requirements <behavior>` so the behavior gets a requirement (and, in its epic, a system-level test).
2. **Implement the fix** — name the specific files being modified and what changes. A copy or layout fix (Step 1 item 5) also updates the screen's `ux/screens.md` row and States block and its wireframe (when the project has them), and the tests that assert the old text (updating an existing assertion is not adding a test). A `/peak-workflow:doctor` copy-lift batch changes no code and no copy: this item only retargets the citing tests to the successors (none, for a narrowing reword — it keeps the IDs). Either kind also reconciles `ux/screens.md` and the wireframe (when the project has them) with what the app shows and the tests assert for the lifted requirements — adding missing copy (alert titles included) and correcting copy that differs. A test or
   comment that cites a retired or superseded ID (`tor-lifecycle sweep <ID>`) may be retargeted to
   its successor or deleted as part of the fix — a test-and-comment-only change. A requirement in
   play that a platform check left failing (a sidecar's `checked-<TOR>:` line reads `FAIL`): run
   the fix on that platform, and remove its `Deferred: <TOR> on <platform>` skips (changing a test,
   not adding one); item 3 must show those tests run and pass there, not skipped.
2a. **Amend the requirement** (amendment path only — omit otherwise). In
   `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`.
2b. **Reverify the successor** (supersede with an owning epic only). In
   `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`.
3. **Run applicable quality gates from `CLAUDE.md`** — the fast gates (build, typecheck, lint, deadcode) plus the **candidate tests**, never the whole suite unprompted. The candidates are:
   - tests citing the requirements in play, or the touched screen's requirements (`git grep -l -w <TOR> -- <Test directories>`; the screen's are the scenarios naming its `S-NN`, even when item 5 put none in play);
   - tests asserting the changed text (`git grep -l -F '<old text>' -- <Test directories>`; skip for a layout-only change, which has no old text);
   - specs naming the changed components or files — the same `grep -rl "<ComponentName>" <e2e-dir>/` as `start-epic`'s pre-flight E2E audit (Step 1 item 13).

   When the fix is UI-visible, take the item 1a *after* screenshot here and show both to the owner (nobody there to look: compare the two yourself, go on, and name both paths and what changed in the closing recap). Then ask with `AskUserQuestion` — question `"Candidate tests passed. Run the full suite too?"`, options `["No — candidate tests are enough", "Run the full suite"]`, **default No** (`wrapup-epic` still runs the full suite for epics); an answer given up front (Step 1 item 3) skips the question. A plan step takes the plan's answer instead of asking. When `CLAUDE.md`'s Important Reminders carry the **Bench only** rule, follow it before any gate that flashes or runs the board or runs `tests/hil/`. Report each as PASS / FAIL / CANNOT VERIFY (only CANNOT VERIFY if the environment genuinely cannot be stood up); a fix with no candidate test says `no candidate tests`.
4. **Capture manual verification** (asked during execution, after quality gates and before the commit) — ask the user whether they performed any manual verification beyond the automated gates. Claude cannot infer this.

   Use `AskUserQuestion`:
   - Question: `"Did you perform any manual verification beyond the automated gates?"`
   - Options: `["Yes — I performed manual verification", "No — only automated gates were run"]`

   **If Yes:** follow up with a free-text request — "Briefly describe what you manually checked (one or two sentences)." — asked in plain chat, or typed by the owner into the question's "Other" box with the Yes. Store the user's verbatim answer for use in the PR body (team mode).

   **Skip the question** for a test batch that changes no product behavior — dropping an
   `export` keyword or deleting code nothing calls is not a behavior change (nothing to check by
   hand: store `No — test-only change`), for a plan step whose plan answers it, and for `no manual
   check` given up front (Step 1 item 3: store `No`).

   **If No:** store the literal string `No`.

   This is a disclosure, not a gate — `No` is a perfectly acceptable answer.
5. **Commit** — with these rules:
   - Run `git branch --show-current` first; it **must** equal the hotfix branch name. If not, switch before staging.
   - **Health check first:** run `tor-lifecycle check --base <base-branch> --json`. Every finding
     with `blocking: true` (A, B, or C this branch introduced) blocks the commit until fixed — offer
     the fix for each, plus `Stop`:
     - **A / B** — a merged requirement was edited or deleted on this branch without a record.
       Apply Step 1 item 6's eligibility rules (`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`) first. Ask
       `"<TOR> — <title> was edited on this branch without a Change Record. Restore it or amend it?"`
       with `["Restore <TOR> from <base-branch>", "Amend <TOR> (owner approval)", "Stop"]`, dropping
       **Amend** when the rules would stop. **Restore** writes the block back from
       `tor-lifecycle text <TOR> --rev <base-branch>` (re-add a deleted one at its old position).
       **Amend** is Step 1 item 6's approval of record; run its decision test (`AMENDMENTS.md`) on the
       base block (`tor-lifecycle text <TOR> --rev <base-branch>`) against the edited one, then items
       2a–2b, re-run item 3, and resume here (a reword: save the edited block to a scratch file and restore the
       base block, `tor-lifecycle text <TOR> --rev <base-branch>`, so this commit carries no edit to it;
       item 5a, after this commit, writes the saved block back as the new one) — the one
       permitted insertion into the plan. When Amend was dropped, also print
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
     system-level tests of a doctor convert batch (Test-Batch Mode item 3, `TEST_BATCHES.md`), and the test helpers
     they need, which are its point.
   - Commit message subject: `fix: <one-line summary>` (for a lift that changes no code —
     a `/peak-workflow:doctor` copy-lift batch, or the first command of a split rename —
     `docs: <one-line summary>`; for a fix that changes only tests, `test: <one-line summary>`; a test batch uses its own subject, Test-Batch Mode item 5, and so does **Clearing retired
     citations**, Step 1 item 3)
   - If a GitHub issue number was provided, append a trailer line: `Closes #<N>`. If no issue number, omit the trailer.
   - **A plan step** (Step 1 item 3) also stages the plan file with its box ticked and a `Done:`
     line under the step, and ends the body `Refs #N` (`Closes #N` when it ticks the plan's last
     box) when the plan names a source issue — the Plan-step protocol.
   - For each requirement in play that is Verification failed, add the body line `Fixes: <TOR>` — `/peak-workflow:status` reads it to switch its nudge to the reverify.
   - On a supersede, add the body lines (one pair per lifted requirement in a copy lift) `Amends: <old TOR> → <successor> (<CR-ID>)` and
     `Reverified: <successor> PASS` (or `Unverified: <successor> — <reason>`) — the record solo mode
     keeps. A reword adds its `Amends:` line to its own commit (item 5a).
5a. **Reword <TOR>** (reword amendments only — omit otherwise). In
   `${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/AMENDMENTS.md`.
6. **Ship** — branch on the ship mode chosen in Step 2:

   ### If ship mode is SOLO
   - `git checkout <base-branch>`
   - `git merge <hotfix-branch> --no-ff -m "<fix|test|docs>: merge <hotfix-branch> — <one-line summary>"`
   - `git branch -d <hotfix-branch>`
   - Do **not** push.
   - Report: `Branch <hotfix-branch> merged into <base-branch> and deleted. Changes not pushed — run 'git push' when ready.`

   ### If ship mode is TEAM
   - `git push -u origin <hotfix-branch>`
   - `gh pr create --base <base-branch> --title "<fix|test|docs>: <one-line summary>" --body-file <body-file>` — the body written to a temporary file outside the repository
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
   - An unassigned successor: `Plan it: /peak-workflow:add <what it does> (<successor>)` (no plan yet: `/peak-workflow:plan-project`).
   - A plan step: the orientation block of `CLEANUP_PLAN_TEMPLATE.md`, read from the plan file
     after its own tick (in team mode, it says the tick reaches the base when the PR merges).
   - A superseded requirement that a `CLAUDE.md` line describes (its tracing entry cites
     `CLAUDE.md`, or a Tool Hygiene / UX Baseline line states the old block's key literals — grep
     for them): `CLAUDE.md <section>: <label> still describes the old behavior — update it by
     hand.`

## Test-Batch Mode (from `/peak-workflow:doctor`)

Replaces Step 4's items 1a–5a for args recognised in Step 1 item 3. In
`${CLAUDE_PLUGIN_ROOT}/skills/quick-fix/TEST_BATCHES.md`.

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
  one requirement (and any a health-check Amend, Step 4 item 5, adds) — or a copy lift's quoting set — never a Safety one, with the owner's approval
  and a Change Record. A larger
  requirements change is not a quick fix — re-triage it with `/peak-workflow:triage`.
- Do **NOT** change a Complete epic's `status:` line, or remove anything from its `requirements:`
  line (the one exception: a non-ID entry `check` reports as finding C is corrected by hand on a
  `docs/` branch, never on the hotfix branch). Only `tor-lifecycle mark` writes its `requirements:` (append), `verified:`, and
  `unverified:` lines.
