# wrapup-epic — Removal epics, task epics and platform checks

Read when the epic's sidecar has a `retires:` line (a removal epic) or `kind: task` (a task epic; with `platform:` and `checks:` lines, a platform check), and in Reverify Mode for a platform check. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: Step 1.1 item 0 · Step 1.1 item 4a: platform checks · Step 1.3: Removal gate, Task gate (Before the first test), Platform check gate

---

## Step 1.1 item 0: A platform check runs on its own system only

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

## Step 1.1 item 4a: platform checks

    - Item 0 has already confirmed this computer is the system its `platform:` line names.
    - Run `tor-lifecycle checks <id> --json`; exit 1 → stop with each of its `problems`. Its
      `requirements` rows are the **checked requirements**: Step 1.2 verifies each of them on this
      computer exactly as it verifies an anchor (read "the anchors" there as this list), and the
      **Platform check gate** (Step 1.3) decides what a FAIL means. They belong to their owning
      epics: no Amendment, deferral, waiver or pending record here, and their owners' files are
      never edited. A checked requirement's FAIL is decided only by the Platform check gate: Step
      1.2b's comparison and Step 1.4b's per-TOR question skip it, and it never gets a Deferrals row.

## Step 1.3: Removal gate, Task gate, Platform check gate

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
  `N/A — no tests yet` when **Before the first test** says so.

**Before the first test.** A task epic can be built before the project has any code or test. This
rule is for a task epic only, never a platform check or a spec with `**Walking skeleton:** yes`.
start-epic's plan follows it too (its self-assessment).

1. The project has no tests yet when both print nothing (for Go, whose test
   directory is `.`, when neither lists a `*_test.go` file):
   `git ls-files --cached --others --exclude-standard -- <test-directories>` on the epic's branch, and
   `git ls-tree -r --name-only $(git merge-base <base> HEAD) -- <test-directories>`. `<test-directories>` in this
   rule is what `CLAUDE.md`'s line names on the branch, at that merge base and (item 2) on `<base>`. Otherwise every
   gate counts as usual, so a task epic that adds the first test must pass it.
2. Wrapup only, when item 1 found no tests: the product may have been started since. If Step 1.1
   item 1a found `<base>` behind origin, run `git fetch origin <base>:<base>`. If `<base>` now holds a
   test, run `git merge --no-edit <base>`, re-read `CLAUDE.md` and install what the merge added; every
   gate then counts as usual. If git refuses either command, stop and show its message.
3. With no tests yet, do not run the Tests gate: it is `N/A — no tests yet`. Any other gate in
   `CLAUDE.md` (build, lint, check, running the tool, its Verification Before Commit steps) is `N/A — <what is missing>` when it cannot run
   because the project does not hold yet what it works on (a manifest, a script, a configuration, any
   source file) or its command is still `TBD`. A gate that can run is judged on its result; one that also
   runs the tests (the web sheet's `bun run check`) is judged on its other parts, each run alone. A
   tool missing only on this computer is not a reason for `N/A`.
4. An `N/A` gate has not failed: no question is asked about it, and it does not count against the
   verdict. The Done When items and **No new behavior** are never `N/A`.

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
  On **Open an issue**, write its body to a temporary file outside the repository: the
  requirement's title and Given/When/Then, what differs and the evidence, that its tests are
  skipped on `<platform>` with `Deferred: <TOR> on <platform>` (the fix switches them back on), and
  `found by platform check <id> (<slug>) — <Name>`. Run `gh issue create --title "<TOR> fails on
  <platform>: <what differs, short>" --body-file <body-file>` and keep its number `#<N>`: the recorded reason ends
  `(#<N>)`. Otherwise (no issue, not on GitHub, or under autopilot) it ends `(no issue yet)`.
- **Stop** — the epic verdict is FAIL; nothing is recorded. When the requirement itself is what is
  wrong on `<platform>` (a rule that cannot hold there), say the next step is
  `/peak-workflow:capture-requirements <TOR>`, then a new `/peak-workflow:wrapup-epic <id>`.
