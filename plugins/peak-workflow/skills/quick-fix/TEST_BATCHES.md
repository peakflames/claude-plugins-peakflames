# quick-fix — doctor test batches: entries, coverage guard, Test-Batch Mode

Read when Step 1 item 3 finds a test batch (args starting `Remove redundant tests — batch`, `Convert tests to system level —` or `Tighten partly testing tests`). Sections it cites by number are in files beside it: Step 1 items 1–5 (item 3's plan step, **Clearing retired citations** and test-batch recognition included), Steps 2–3, Step 4's items other than 2a, 2b and 5a, and Steps 5–6 in `SKILL.md`; Step 1 item 3's test-batch **Entries**, Step 1 item 5c and Test-Batch Mode in `TEST_BATCHES.md`; Step 1 item 6 and Step 4 items 2a, 2b and 5a in `AMENDMENTS.md`. "The block" is the **Requirements-based tests** block of `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`.

Contents: Step 1 item 3: Entries · Step 1 item 5c: Coverage guard · Test-Batch Mode (items 1–6)

---

## Step 1 item 3: Entries

**Entries.** An entry names one test as `path::<full test name>` — locate it by that name; a
trailing `@L<line>` is only a hint, since an earlier batch may have moved it — or a whole file
as a bare `path`. A template name (`%s`, `${…}`) is given as the literal source title,
placeholder as written; locate it by that title. A delete-batch entry ends `(<kind>[ + <kind>…]; N tests)`
for a whole file, `(<kind>; <TOR>[, <TOR>…])` for one test, `(orphan; no TOR)` for an orphan,
and `(helper check; <helper>)` for a helper check (deleted only with its helper); the kept tests
are not named — Step 1 item 5c (below) finds them. A template-title entry stands for every case its
template generates. `(convention; owner decided)` is a convention check the plan records the
owner's decision to delete: delete it like any other entry. The other two convention answers
are entries too, and the plan holds the owner's answer, so never ask again:
- **convention keep** `(convention; keep — label <CLAUDE.md section>)`: put `// Convention
  check: CLAUDE.md <section>` on the line above the test, clear any TOR ID in its cite
  comments that it does not check (as Step 1 item 3's **Clearing retired citations** does, in `SKILL.md`), run it and keep it.
- **convention move** `(convention; move — <script>)`: write the check as that script (a lint
  or check script the project already runs, or a new one beside them), run the script, then
  delete the test like a delete entry (Test-Batch Mode item 2's cleanup applies). Wire it into the project's
  check gate so it keeps running; the `CLAUDE.md` line naming the script goes in the plan's
  Hand edits step (Test-Batch Mode item 4 adds it there unless the plan already has it). The script is not a test, so the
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

## Step 1 item 5c: Coverage guard

5c. **Coverage guard** (test batches only — skip otherwise). This guard, not the args, decides
   what keeps each TOR covered. **Candidates first, mechanically:** run `tor-lifecycle cover
   <every whole file the batch deletes> --drop <path>:<first>-<last line> (once per test deleted
   from a kept file) --tor <each TOR an entry names>`; per TOR it lists the citing lines left
   outside the deletions, marked `in part`, `hil`, `deferred` or `checklist`, and exits 1 when a
   live TOR has no candidate that is not `(in part)` (or a `# Safety` TOR no `tests/hil` test).
   When the plan step has a `rows-<stamp>.tsv` beside it, its `cover` rows name the kept tests the
   audit found: confirm the candidate list agrees, read one kept test per TOR to confirm it still
   checks the whole Then, and read further only where they disagree — and its `Already without
   cover` line (`${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md` defines it) names the TORs that had no cover before
   this step: report them; their items do not fail the guard for a cover this step never had. For **each** item the args name, read the test(s) it deletes and
   list every TOR they cite plus the TOR(s) the entry names, then check the **Coverage guard** in `${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`'s **Requirements-based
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

## Test-Batch Mode (from `/peak-workflow:doctor`)

Replaces Step 4's items 1a–5a (its commit rules included: a convert batch stages its new tests) for args recognised in Step 1 item 3; Step 2 (ship mode) and Step 3 (branch) stay, Step 4 item 4 (manual verification) runs inside item 5 below, and Step 4 items 6–7 inside item 6. There is no size limit on a delete batch (deleting whole files is mechanical, and item 1's guard keeps each safe); a convert batch takes at most 15 requirements. **Several batches in one session**: run them one after another, each on its own branch, commit and ship, asking the ship-mode question once (Step 2). **Board.** Any kept or new test in `tests/hil` — in a delete or a convert batch — needs the board and follows the **Bench only** rule (Step 4 item 3). Check the board as `start-epic` Step 2 does ("Hardware on the desk", item 3) (the `CLAUDE.md` Local Environment `HIL port:` line) in item 1, before any file changes; with none connected, change nothing, check out `<base-branch>`, delete the empty hotfix branch (`git branch -d`), and say the batch waits for the board — re-run the same hand-off once it is connected. The plan lists these numbered items:

1. **Check the board** when the batch needs it (above), then apply the batch's `(cite …)`, `(recite …)`, `move …`, `expect …` and `(convention; keep …)` entries (item 2's first bullet) — so the guard and `tor-lifecycle cover` see the cover they add — then **re-check the coverage guard** (Step 1 item 5c) and print what was dropped. A recite, move or convention keep the guard then drops is undone.
2. **Delete batch** (`Remove redundant tests — batch k of n …`):
   - The `(cite …)`, `(recite …)`, `move …`, `expect …` and `(convention; keep …)` entries were applied in item 1, as the **Entries** (Step 1 item 3, above) say; now the deletions, a `(convention; move …)` entry's after its script is written, wired into the check gate and run; a script that cannot reproduce the check, or fails against the product, asks `"<entry>: the check script <reason>. How to proceed?"` with `["Drop this entry", "Stop"]` (delegated: Drop, listed under "Choices made for you") and leaves the test in place. Before deleting a `duplicate-case`, `same-level` or `overlap` test, note what it checks beyond the TOR's Then (an extra field, a key name): the report lists each as `Not carried over: <check> — <path::name>`.
   - Delete the named tests (a `path::name` entry removes that test only; a bare path removes the file; a test a loop or `test.each` generates inside a `describe` of its own goes with that whole block — delete by the block's braces, not the rows' line numbers, and let the type check confirm no stray `});` is left) and the helpers only they use (`git grep` first — a helper any kept test other than its own helper checks imports stays, and so does one a tooling file such as `bunfig.toml` or `package.json` still names: remove that reference too, or keep the helper). A deleted helper takes its helper checks with it. **A file the batch empties** — every test left in it was an entry, whatever the step said — is removed too; say so in the report (`Also removed: <path> — emptied by this batch`).
   - **Cleanup, on every batch** — delete and convert alike, including one that deletes tests from inside a kept file — in this order:
     0. **An emptied Test directory's tooling**, when the batch empties one: its preload, devDependencies, the build system's registration of it (a CMake `add_subdirectory`, a test target) and the `test` script's path — as doctor Step 4 lists it (`${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`, **The step that empties a directory also removes its tooling** — grep for it, do not read the whole file: the whole `test` script and its call from `check` when no unit-runner directory is left; Knip `entry` globs that now match nothing). **Before removing each piece, `git grep` the kept tests and their fixtures for it**: a piece they still use (a fixture of a live requirement's test loading the same preload or testing library) stays, and the report names it, the test and its requirement. After removing a devDependency, run the install and the type check again: a type the removed package brought in by accident (Node's type definitions, say) is now declared directly.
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

   No requirement text changes, so there is **no reverify**, and the Change Record, feature-file and sidecar rules of Step 1 item 6 (`AMENDMENTS.md`) do not apply.
6. **Ship** and **present next steps** as Step 4 items 6–7 (subject prefix `test`; no `Closes` trailer unless an issue number was given or the plan step is the plan's last). Next steps print any `Dropped:`, `Deferred:` and `Not carried over:` items and the CLAUDE.md hand edits. A plan step then prints the orientation block of `${CLAUDE_PLUGIN_ROOT}/skills/doctor/CLEANUP_PLAN_TEMPLATE.md`, read from the plan file after its own tick.
