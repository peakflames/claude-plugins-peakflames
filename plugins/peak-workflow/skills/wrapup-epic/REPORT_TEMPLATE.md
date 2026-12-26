# wrapup-epic — Step 1.5 verification report

Read at Step 1.5. Sections it cites by number are in files beside it: Steps 1.1, 1.2b, 1.3 (its list, Tests gate and gate discrepancies), 1.4, 1.4b and 1.5 in `SKILL.md`; Step 1.2 in `VERIFY_REQUIREMENTS.md`; Step 1.1 items 0 and 4a's platform check, and the Removal, Task and Platform check gates, in `EPIC_KINDS.md`; the Access-control check and the UX Baseline check in `ACCESS_AND_UX_CHECKS.md`; Step 1.1 items 3a.2 and 5.2 and Step 1.4b's Amend requirement and Record as pending in `REQUIREMENT_CHANGES.md`; Step 1.4b's below-level conversion and Step 1.4c in `TEST_CLEANUP.md`; the report in `REPORT_TEMPLATE.md`; Phases 2–3 and Steps 4–5 in `COMPLETE_AND_SHIP.md`.

Contents: The report · Design choices the requirements didn't dictate · Design line · Requirements Implemented table · Authoring the Highlights list

---

## Step 1.5: The report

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
- Regression floor: PASS (full suite) / FAIL / N/A — no tests yet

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
