# wrapup-epic — Step 1.2: Verify Requirements (TOR IDs)

Read at Step 1.2, and wherever a step re-runs it (a Fix now, an amendment's successor, R3). Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: Bench only · For each TOR ID (items 1–7) · Report each TOR ID

---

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

1. **Read the Given/When/Then** (loaded in Step 1.1 item 4a; for a platform check's checked
   requirements, and in Reverify Mode, read it with `tor-lifecycle text <TOR>`).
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
