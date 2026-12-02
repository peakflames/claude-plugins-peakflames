# What autopilot decided — Lg5Chr8 (chart) — Spending chart

Written by autopilot when this epic merged. It holds the questions autopilot asked, the answers it was given or took itself, what it changed without asking, and what its checks left for a person. The build plan and the session handoffs are beside it.

## Summary
- **Merged:** into `develop` at `012345678` on 2026-12-02 09:40, in run 20261202-090000.
- **Runs:** 2.
  - 20261201-220000: parked — human check needed before verify. Sessions: plan-1 sonnet, effort high; build-1 sonnet, effort high; build-2 sonnet, effort high; audit-1 opus, effort medium.
  - 20261202-090000: merged — verify PASS, merge gate green. Sessions: verify-1 opus, effort medium.
- **Cost and time:** $4.75, 35 m of sessions.
- **Plan approved by:** lint, not a person.
- **How careful:** full runs: autopilot stopped and asked whenever a requirement, a deferral or a look needed a person.

## Questions and answers
- `gates/Lg5Chr8-1.json` (resume, run 20261201-220000) — The build stopped: it reached its turn limit. Continue it in the next run?
  - Answer: "Continue", by autopilot, on Pat Owner's standing answer for technical stops, on 2026-12-01.
- `gates/Lg5Chr8-2.json` (human-check, run 20261201-220000) — TOR-05-Lg5Chr8 needs a person to check it. Does what was built look right?
  - Answer: "Looks right", by Pat Owner, on 2026-12-02.
  - Note: one bar per category, labels readable
  - Yes: one bar per category (TOR-05-Lg5Chr8), seen for real
- `gates/Lg5Chr8-3.json` (deferral, run 20261201-220000) — TOR-05-Qq1Ww2E needs the export epic. How to proceed?
  - Not answered.
  - Not used: the epic started over.

## Decided for you
- Autopilot continued it from where it stopped, on the owner's standing answer for technical stops (`gates/Lg5Chr8-1.json`).

## Requirement changes
Requirement amended with your approval: TOR-05-Aa1Bb2C. The build rewrote it in your name and the checks followed the amended text.

Left for a later epic: TOR-05-Zz9Yy8X. The epic's status file lists each as `waived:`, and the project's status lists them under Left for Later.

Every requirement change has its change record in `docs/requirements/changes/`.

## Code changed without asking
Run 20261202-090000: Fixed during verification, on your standing answer for small fixes: src/chart.js. What the verifier asked: "The legend overlaps the axis. Recommendation: Fix now. How to proceed?". The verifier checked its own fix; no separate audit ran on it.

Existing tests changed:
- `test/chart.test.js` — the axis label now names the currency
Each reason is also in `.autopilot/test-changes.jsonl`.

## The look
Human check: Pat Owner looked on 2026-12-02 and answered "Looks right" (`gates/Lg5Chr8-2.json`), with 1 picture(s) of the screens; 1 line(s) seen for real, on the running build; wrapup's manual-verification question was answered with that.
- TOR-05-Lg5Chr8: "one bar per category" — yes (seen for real)

## What the checks said
What the independent reviewer found that did not stop the epic:
- F1 (medium, never-ran-real, audit-1): The chart is drawn only against a fake data set. — `src/chart.js:10`

Seen wrong and left as is (said by the final check; each is a known defect in what merged or in what it stands on):
- The empty state shows "NaN" for a month with no spending

What the verifier saw in the pictures (its own words):
- chart.png — the chart, as captioned

Not proven for real: 1 note, written into `docs/implementation-plan/status/epic-Lg5Chr8.md` as `unconfirmed-` lines; the project's status lists them until a person confirms them.

## Design choices the requirements didn't dictate
The final check's list: each choice the code makes that no requirement decides, where it is, and the requirement it serves. For review; none of it stopped the epic.

- A month with no spending draws no bar — src/chart.js:31 — serves TOR-05-Lg5Chr8

## Merge
- The tests failed once after the merge in run 20261202-090000 and passed when run again: a flaky test, or a rare fault in this epic's work.

## Evidence
Every session's log, prompt and picture stays in autopilot's workspace while it exists: `/work/ledger.autopilot`, run 20261201-220000, 20261202-090000. Nothing from it is copied here.
