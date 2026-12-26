# wrapup-epic — Step 1.4b's below-level conversion, Step 1.4c

Read at Step 1.4b when a TOR FAILs only for below-level tests, and at Step 1.4c. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

---

## Step 1.4b: Only below-level tests — converted without asking

**Only below-level tests — converted without asking.** A TOR whose verdict is FAIL for this one
cause (`only below-level tests`, Step 1.2 item 3 **Level**; a below-level test that itself fails,
for example a component test run in a directory with no DOM, is the same single cause) is not put to the user: the testing
rule is the project's (`${CLAUDE_PLUGIN_ROOT}/skills/start-epic/PLAN_TEMPLATE.md`,
"Requirements-based tests"), not a judgment call. Convert it, in this order:
1. Write the system-level test that mirrors the TOR's Given/When/Then, with the TOR ID in it.
2. Re-run Step 1.2 for this TOR only. A pass replaces the verdict; if the new test fails because
   the implementation does not satisfy the Then, that is an ordinary FAIL — ask Step 1.4b's per-TOR question and keep
   the old tests.
3. Only then delete the below-level tests it replaces (the coverage guard of Step 1.4c holds),
   and the helpers only they used, apply Step 1.4c items 4–5 to those deletions (dead exports,
   emptied-directory tooling, the deadcode gate), then re-run the **Tests** gate (Step 1.3).
4. Record one Deferrals row, in place of the row Step 1.2b gave this TOR: Disclosed `n/a (converted)`, Verifier finding
   `FIXED DURING WRAPUP — converted: <TOR> had only below-level tests; <level> test <path:line>
   now covers it; removed <old paths>`, `Waived by / Date / Reason` `—`; Unmet and Implementer decision are `—` (as on every
   redundant row below). The row counts in `Count:` and `fixed at wrapup` only, and the TOR shows `PASS` in Requirements Implemented. Write each
   deleted file's reason to the session's test-change record, as Step 1.4c item 7 says.

A TOR whose FAIL has another cause as well is asked as usual; once Fix now brings it to PASS, any
remaining below-level tests are handled by Step 1.4c.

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
   empty a test directory, remove its tooling as doctor Step 4 lists it (the paragraph
   **The step that empties a directory also removes its tooling** in
   `${CLAUDE_PLUGIN_ROOT}/skills/doctor/TESTS_AUDIT.md`: grep for it, do not read the whole file), and name any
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
