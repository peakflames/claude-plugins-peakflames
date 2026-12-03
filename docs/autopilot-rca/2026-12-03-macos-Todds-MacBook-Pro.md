# Autopilot root-cause analysis — macOS, Todds-MacBook-Pro

- **Computer:** `Todds-MacBook-Pro.local` (arm64)
- **OS:** macOS 26.7.3 (build 25G342)
- **Plugin commit:** `55f99f3` on `feature/peak-workflow-autopilot-poc`, clean tree. The 2026-12-03 runs were launched from this checkout. The 2026-11-25 runs used an older driver from a checkout that no longer exists (`~/github/claude-plugins-peakflames`), so line numbers below describe today's code, not necessarily what ran on 11-25.
- **Written:** 2026-12-03. Read-only analysis; no code, prompt, workspace or clone was changed.

**Workspaces covered**

| Workspace | Runs since 2026-11-25 |
|---|---|
| `~/github/peakflames/pilot-light.autopilot` | 22 runs. 11-25: `112902`, `120140`, `202319`, `233511` (XRSSsTW, 6bMNhpy, KxkwogG, 4lF6gDZ). 12-02/03: `20261202-232451` to `20261203-070539`, 18 runs (fUVMKhF, EqAYiya, UmgL8Ow, 4DYL9tu, zXxmI78 merged; lPVkB6F, hTO7PZa parked) |
| Lab: `/private/tmp/claude-501/-Users-tizzo-github-peakflames-pilot-light/0d366f55-0f93-4938-9fd9-f3ff51513756/scratchpad/partc/ledger-mini.autopilot` | 1 run, `20261202-195238` (included in the sweeps only) |
| `pilot-light/samples/ledger.autopilot`, `samples/large.autopilot`, six copies under `$TMPDIR/pilot-light-sample-*` | None. Canned fixtures dated 11-10 to 11-14 |

**Transcripts covered:** `3dd0547c…` (attended the gates) and `98e17bcc…` (answered for the owner), both present; skimmed `bc58cabf`, `5585ef42`, `b2a77f18` (11-25) and `0d366f55`, `d8f62cf0` (12-02).

**Conventions.** `W` is the pilot-light workspace above. Code paths are relative to `plugins/peak-workflow/scripts/autopilot/`. Run folder names are local time (UTC-5); log lines are UTC. Totals in scope: 69 steps, $194.21.

**How far to trust each claim.** I re-read the code for the lines marked ✓ and reproduced the parser miss in incident 5 myself. Everything else comes from one analysis pass over the logs and has not been checked a second time. Two findings are predictions from code, not observed, and say so.

---

## Ranked findings

Impact is what it cost or put at risk; frequency is how often it occurred in the 23 runs. All were seen on this computer.

| # | Finding | Verdict | Impact | How often | Seen here |
|---|---|---|---|---|---|
| 1 | Nothing before the look gate opens the look pictures (incident 8) | Real defect (prompt/rule) | High: a repair round, re-audit and relaunch per "Not right" | 5 of 6 looks on 12-03; 13 visible defects | Yes |
| 2 | Notes on "resume" gates reach no session; a withdrawn note is re-sent (incidents 3, 5) | Real defect | High: develop holds a file the owner's last note withdrew | Every resume gate with a note (1 hit) | Yes |
| 3 | A verify park resets the clone before saving work (incident 2) | Real defect | High: work destroyed, unrecoverable from git | 1 of 3 verify gate parks; same order on 5 other exits | Yes |
| 4 | Build check runs tests once; repair prompt has no time limit or stuck rule (incident 4) | Real defect | High: ~90 min, 1 park, 1 wall-clock kill | 3 flake hits in 7 epics | Yes |
| 5 | "Not proven for real" parser drops the section silently (incident 5) | Real defect | Medium-high: owner-requested disclosure missing from status file | 1 confirmed; older runs unchecked | Yes |
| 6 | Merge-gate "files nobody allowed" refusal is re-run by the standing answer with identical inputs (incident 3) | Real defect | Medium: $4.39, 2 rollbacks, both automatic continues gone | 1 (plus 1 near-miss on 11-23) | Yes |
| 7 | "Thin review" counts only this step's `Read` calls in the clone (incident 1) | Measurement error, plus a resume defect | Medium: ~$5.4 of re-audits; one audit's 2 medium findings left out of the counted audit | 4 of 20 audits | Yes |
| 8 | Every answered gate ends the run; base tests re-run on a commit just proven green | Real defect (redundant work) | Medium: ~28 min and ~17 four-step manual relaunches in one night | Every gate answer | Yes |
| 9 | A repair stopped by the STOP file is skipped on resume (lPVkB6F) | Real defect — **predicted from code, not observed** | Medium: the owner's 5-point note would not be acted on | 1 pending | Yes |
| 10 | Budget: a fresh launch forgets earlier spend; `max()` ignores a lowered budget (incident 6) | By design, plus wording error and one defect | Medium: cap held only because someone subtracted by hand | 1 | Yes |
| 11 | Scratch folder is per run, sessions resume across runs: leftover worktree, refused cleanup (incidents 7, 9) | Real defect | Low-medium: 990 MB, stale worktree entry, redone probes | 2 | Yes |
| 12 | Referee refuses harmless uses of `$AUTOPILOT_SCRATCH` in a variable (incident 9) | False positive | Low: ~7 turns | 4 | Yes |
| 13 | Log and gate wording that states something untrue (several) | Wording error | Low each; together they misled both attending sessions and the owner | Constant | Yes |
| 14 | Usage-limit wait guesses the reset time when the stream has none | Real defect (minor) | Low: worked by luck | 1 of 2 waits | Yes |
| 15 | "BLOCKED — dependency not merged" repeated per downstream epic (incident 9) | By design, noisy | Low | 83 lines | Yes |

---

## Incident 1 — "thin review"

**What happened.** Run `20261203-070539`, hTO7PZa:

- audit-1 hit the usage limit after 42 s. Its `hooks.jsonl` shows 19 Reads and 6 Greps, covering 12 of the 24 changed files.
- audit-2 resumed the same conversation ($0.087, 66 s). It made no clone Reads because those files were already in its context; it read parts of `bundle/diff.patch` instead. The driver logged `read 0 of 24 changed code file(s) in 66 s — a thin review`.
- audit-3, a fresh session ($1.67), read 14 by `Read` and returned 0 findings.

**Did the auditor really read 0?** No. Across audit-1 and audit-2 it saw at least 12 of 24, which meets the threshold of 12.

**Root cause.**

1. `reviewCoverage()` (`audit.mjs:200-218` ✓) reads only the current step's `hooks.jsonl`. A resume after a usage limit is a new step, so the count restarts at zero.
2. It counts only `PostToolUse` entries with `tool_name === 'Read'` on a path inside the clone. A full read of `bundle/diff.patch` counts for nothing; a 15-line ranged Read counts as the file. Bash is not a factor: the auditor runs with `--tools Read,Grep,Glob` (`driver.mjs:1387` ✓).
3. Threshold: `thinReview()` (`audit.mjs:225-230` ✓), `THIN_REVIEW = { share: 0.5, cap: 15 }` (`lib.mjs:107` ✓).

The three 11-25 "thin" audits each read the whole `diff.patch` in one call (779–924 lines), so they saw every changed line while being counted at 10/21, 4/9 and 7/18. `filesToOpenLine` was added after 11-25 and tells the auditor which files to open; nothing tells it that reading the patch does not count.

**Did the re-audit earn its cost?** No. Four re-audits cost about $5.4 and produced only low findings. In the hTO7PZa case the opposite happened: audit-2's 5 findings (2 medium: never-ran-real, stand-in) are "not counted as the audit" and audit-3 reported none. The medium ones are still passed to the unproven list (`driver.mjs:3327`, before the thin check).

**Side defect.** The usage-limit resume message is the builder's: it tells the auditor to run `git status`, which it cannot ("this session has no shell").

**Verdict:** measurement/wording error for the count; real defect on the resume path.

**Proposed change.**

- `audit.mjs` `reviewCoverage`: follow `step.json.resumeOf` and union the chained steps' Reads; credit a file when a Read of `bundle/diff.patch` spans its block.
- `driver.mjs` `doAudit` (~3310): pass the chain; decide whether a thin audit's findings merge into the re-audit's or are replaced.
- `driver.mjs` `limitResumeMessage`: an auditor variant without `git status`.
- `driver.mjs` `thinWords` and the log line: say "opened N of M in the clone", not "a thin review" or "barely looked".

**All audits since 11-25** ("true" = seen by Read, by a patch read spanning the file, or by a Grep aimed at it)

| Run / epic / step | Changed | Need | Driver count | True |
|---|---|---|---|---|
| 1125-112902 XRSSsTW a1 | 21 | 11 | 10 thin | 21 |
| 1125-112902 XRSSsTW a2 | 21 | 11 | 21 | 21 |
| 1125-120140 6bMNhpy a1 | 9 | 5 | 4 thin | 9 |
| 1125-120140 6bMNhpy a2 | 9 | 5 | 9 | 9 |
| 1125-120140 KxkwogG a1 | 18 | 9 | 7 thin | 18 |
| 1125-120140 KxkwogG a2 | 18 | 9 | 17 | 18 |
| 1125-202319 4lF6gDZ a1 | 8 | 4 | 8 | 8 |
| 1202-232451 fUVMKhF a1 | 37 | 15 | 22 | 28 |
| 1203-002225 fUVMKhF a1 (delta) | 8 | 4 | 8 | 8 |
| 1203-010335 EqAYiya a1 | 45 | 15 | 17 | 20 |
| 1203-013909 UmgL8Ow a1 | 36 | 15 | 34 | 36 |
| 1203-020816 UmgL8Ow a1 (delta) | 7 | 4 | 7 | 7 |
| 1203-023305 4DYL9tu a1 | 28 | 14 | 22 | 28 |
| 1203-041344 4DYL9tu a1 (delta) | 7 | 4 | 7 | 7 |
| 1203-043105 zXxmI78 a1 | 37 | 15 | 23 | 26 |
| 1203-051806 zXxmI78 a1 (delta) | 9 | 5 | 9 | 9 |
| 1203-070539 lPVkB6F a1 | 31 | 15 | 28 | 31 |
| 1203-070539 hTO7PZa a1 | 24 | 12 | not judged (limit) | 12 |
| 1203-070539 hTO7PZa a2 (resume) | 24 | 12 | 0 thin | ≥12 with a1 |
| 1203-070539 hTO7PZa a3 | 24 | 12 | 14 | 24 (10 by Grep only) |

**Questions.**

- Is "open it in the clone" meant to force the reviewer to see surrounding context, not just the diff? If so a patch read should earn partial credit only.
- Should a ranged Read of a few lines count as opened? 26 of lPVkB6F's 28 were ranged.
- Were hTO7PZa audit-2's two medium findings real? audit-3 saw the same code and reported none; the evidence cannot say which is right.

---

## Incident 2 — a verify park discarded the verifier's fixes

**What happened.** UmgL8Ow, run `20261203-022612`, resumed with "Fix now":

- The verifier rewrote `apps/web/src/components/chat/session-row.tsx` (35 insertions, 29 deletions), added `tests/e2e/chat-rows.spec.ts`, retook pictures, and never ran `git add` or `git commit`. It then asked a second question (the dock strip) and parked.
- Clone reflog, local time: `02:31:48 checkout: moving from feature/… to develop`, `02:31:48 reset: moving to 6d4dda40…`. No commit between 02:15:06 and 02:34:39.
- Run `023305` opened with an empty `git status` and "Both fixes were discarded at the park. Redoing the S-16 row fix first." It committed `3035c920`.

**Recoverable?** Not from git. The files were never staged, so no objects exist. The only copy is the Write/Edit inputs in that step's `stream.jsonl`. Moot in practice: the next session redid the work.

**Root cause — the order of two calls.** In `step()` (`driver.mjs:2927` and `2944` ✓):

```js
const undo = () => { if (kind === 'verify') this.rollback(e); else if (moved) this.resetIntegration(e, devBefore); };
…
if (newGates.length) { …; undo(); return this.park(e, `parked at a human gate (…)`); }
```

- For verify, `undo()` always runs `rollback()` → `resetIntegration()`: `checkout -f` to develop, `reset --hard`, `git clean -fd`. Tracked edits and untracked files go; ignored files survive.
- `park()` then calls `wipCommit()`, whose first line is `if (this.currentBranch() !== this.meta(e).branch) return false;` (`driver.mjs:2129` ✓). The clone is already on develop, so nothing is committed.
- For a build, `undo()` does nothing unless the session moved develop, so `wipCommit()` finds the dirty branch and commits. That is the whole difference.

The same undo-then-park order is on the tampered, `stopped`, `infra`, `limit` and `budget` exits (`driver.mjs:2929-2941` ✓).

**Deliberate or not.** The rollback is deliberate (a verify session may have merged). Losing the fix is an omission: verify is told it may "Fix now", `wrapup-epic` commits those fixes only at its Step 8, and `resumeMessage()` promises "A commit named `wip(autopilot)…` is your own uncommitted work, kept for you", which is false after a verify park. At these parks develop had not moved, so the rollback protected nothing.

**Latent, not observed.** `rollback()` also forces the branch back to its pre-verify tip (`driver.mjs:2276`). A verifier that had committed its fix and then parked would lose that commit from the branch.

**Verdict:** real defect.

**Proposed change.**

- `driver.mjs` `step()`: on every verify exit that parks, call `this.wipCommit(e)` before `undo()`.
- `rollback()`: at a park, do not force the branch back; skip the checkout and clean when develop did not move.
- `resumeMessage()`: make the text match.
- `skills/wrapup-epic/SKILL.md` Step 1.4b: "commit each Fix-now fix when it is green, before the next question".

**Other occurrences.** Of the other verify gate parks (UmgL8Ow `021916`, 4DYL9tu `042237`) both had scratch-only edits, so nothing was lost. No audit, plan or fix park discarded work.

**Question.** Did the retaken, git-ignored `s16-populated-*.png` and `index.md` edits survive to the next session, or did the driver's look restore overwrite them? Not traced.

---

## Incident 3 — the merge gate refused a file the owner's note asked for

**What happened.** zXxmI78:

| Gate | Answer | Note |
|---|---|---|
| -1 | Not right | "…Keep tests/manual/TOR-13-RgSXiBj.md only if the click cannot be reached" |
| -2 | Resume (standing; repair hit the wall clock) | none |
| -3 | Looks right | "Brief for a small fix in the final check… restore tests/manual/TOR-13-RgSXiBj.md, scoped to macOS…" |
| -4 | Resume (standing) | none possible |
| -5 | Resume, asked as "Try again" | "Do NOT restore tests/manual/TOR-13-RgSXiBj.md or change any file outside docs/. The earlier instruction to restore it is withdrawn…" |

- The build added the file; the repair deleted it; the gate-3 note asked the verifier to restore it.
- verify-1 and verify-2 (run `063811`) both restored it directly. Both `check-verify-N.json` fail only on `verdict`: "commits added during verify touch files outside docs/: tests/manual/TOR-13-RgSXiBj.md". Develop was rolled back twice.
- verify-1 of run `070539` restored it a third time, but first asked "Seen but not fixed yet … Fix now". The standing answer for small fixes approved it, `small-fixes.json` was written, and it merged.

**Three corrections to the account in the brief.**

1. **The corrected note never reached a session.** "Do NOT restore" appears in no file of run `070539`'s verify step ✓. The final verify still received the gate-3 "restore" note.
2. **The merge happened by model variance**, not because of the correction. `tests/manual/TOR-13-RgSXiBj.md` is on the clone's develop ✓ — the file the owner's last note withdrew.
3. **The re-run used one automatic continue, not two.** The limit is 2 per epic for all kinds; gate 2 (wall clock) took the first, gate 4 the second.

**Root causes.**

1. **The only approval channel is a question the verifier is told not to ask.** `checkVerify` accepts files outside `docs/` only with an approval: a "Fix now" answer or a non-empty `small-fixes.json` (`driver.mjs:3742-3746` ✓). Nothing reads a gate note for paths. Meanwhile the owner-look text says of things the owner's words name, "do not ask 'Seen but not fixed yet' for it" (`driver.mjs` ~1064-1090).
2. **A refusal that a re-run cannot cure is classed as a technical stop.** `mergeCheckGate` writes a `resume` gate with `technical: true` (`driver.mjs:4795-4800` ✓); `technicalAnswer` answers any such gate "Resume" (`lib.mjs:285` ✓).
3. **Notes on resume gates are dropped.** `ownerAnswers()` keeps only gates where `gateEntry(g)?.question` is set (`driver.mjs:1740-1742` ✓); a resume gate has none. So verify-2 got verify-1's exact inputs and nothing about why it was refused. A later note also cannot supersede an earlier look note.

**Verdict:** real defect.

**Answers to the two design questions.**

- *Should owner notes be checked against the gate's rules when recorded?* Yes, in `decideGate` (`driver.mjs:5215`); `attend.mjs` is read-only by design. Warn or refuse when a "Looks right" note names a path outside `docs/`, and when a note is given on a gate kind that delivers no notes.
- *Should verify be allowed a file the owner asked for?* Yes, but not by parsing free text. Either tell the verifier that a fix the owner's words request must still be asked as "Fix now" (existing limits then apply), or add a structured `decided.allow: [paths]` read in `checkVerify`.

**Proposed change.**

- `driver.mjs` `mergeCheckGate`: when the problem is stray files, do not mark the gate `technical`. Ask the owner: "Allow these files" / "Run again without them" / "Start over".
- Resume into VERIFY (~4247-4281): put the previous `check-verify-N.json` problem and the gate's note into the verifier's system-append.
- `ownerAnswers` / `gateEntry`: deliver the note of any decided gate that has one; let a later note supersede an earlier one.

**Other occurrences.** None since 11-25. On 11-23, `refs/autopilot/rejected/rxNf3oR-…` was standing-answered into VERIFY, then voided by a merge conflict before it could repeat.

**Question.** Do you want `tests/manual/TOR-13-RgSXiBj.md` on develop? Your last note said no.

---

## Incident 4 — a repair hit its wall clock; a check failed with 0 failing tests

Both come from one project rule. `scripts/run-fast-tests.ts` returns 1 when the suite prints a React "not wrapped in act(…)" warning: "Fix the test or component named above it; do not filter the warning." The chat epics' component tests print it intermittently (`Presence` in fUVMKhF, `UpdatedAgo` in zXxmI78).

### 4a — zXxmI78 fix-1, run `051806`, killed at 3601 s

| UTC | What it did |
|---|---|
| 10:19–10:25 | All three requested fixes made, targeted e2e green, picture retaken (6 min) |
| 10:26:25 | First full check: `786 pass / 0 fail … not wrapped in act(...)`, exit 1 |
| 10:30:25 | Stashed its work and re-ran: still warns. So the warning predates this repair (it came from the epic's own build) |
| 10:30–11:19 | ~49 suite runs in loops of 3–8 per hypothesis (~52 min of test time); one attempt introduced a real failure, then fixed it; warning still 2 of 4 |
| 11:19:18 | Killed. Never committed; the driver saved a `wip(autopilot)` commit |

fix-2 saw the same warning, listed the un-wrapped `await`s, wrapped them in `act`, and finished in 878 s after three clean runs. Three clean runs against a ~50% flake is weak proof.

**Root cause.** `fixPrompt()` (`driver.mjs:1706-1723` ✓) says "Make exactly the fixes listed… Nothing else" and "Everything must pass", and gives a stuck rule only for a listed fix that cannot be made. It says nothing about a check that fails for a reason outside the brief, and nothing in the prompt or rules mentions the 60 minutes. The session obeyed "everything must pass".

**Verdict:** real defect (prompt gap). Fixing the warning was defensible; the unbounded, uncommitted spend was not.

**Proposed change** in `fixPrompt()` and the build prompt:

- State the time limit and that uncommitted work at the limit survives only as a wip commit.
- "Commit the listed fixes as soon as their own tests pass, before the full checks."
- "If a check fails on something not in the brief, see whether it fails without your changes. If so, make at most two attempts; if it still fails or is intermittent, stop and ask, with the evidence."

### 4b — "681 pass, 0 fail", exit 1

- `W/runs/20261202-232451/epics/fUVMKhF/check-build-1.json` and `…/20261203-002225/…/check-build-1.json`: `"exit": 1, "timedOut": false`, tail ends `681 pass / 0 fail … printed a React "not wrapped in act(…)" warning`.
- First failure (04:57Z): the repair did real work on it (1230 s, $0.76).
- Second failure (05:29Z): the repair's own check had passed 2.5 minutes earlier on the same commit. The driver's check failed, parked "still fails after the fix round", the standing answer re-ran it, and it passed 78 s later unchanged. A pure flake.

**Root cause.** `checkBuild` calls `this.runTests()` once (`driver.mjs:3163` ✓). `baseCheck`, `mergedTests` and the preflight gates all run a second time on red; the `mergedTests` comment even records this exact warning.

**Verdict:** real defect in the driver. The project's rule is by design.

**Proposed change.** `driver.mjs` `checkBuild`: retry once as `mergedTests` does, record `retried: {tries, firstTail}`, report a pass-on-retry as flaky, and add the command and duration to the evidence.

**All check failures since 11-25**

| Run / epic | Check | Cause | Identical re-run | Cost |
|---|---|---|---|---|
| 1202-232451 fUVMKhF | build: tests-green | act warning | not re-run | repair $0.76, 1230 s |
| 1203-002225 fUVMKhF | build: tests-green | act warning | passed 78 s later | a park |
| 1203-063811 zXxmI78 (twice) | verify: verdict | file outside `docs/` | failed identically | verify-2 $4.39, 621 s |

**Questions.**

- Does the `UpdatedAgo` warning also occur on develop before zXxmI78? One green preflight cannot rule out a 50% flake. May I run the suite ~10 times on a scratch checkout of develop and of the current tip?
- Should fix-1's flake-chasing edits stay? They went in through the wip commit, including a changed assertion in `chat-start.test.tsx`, and nobody reviewed them against the brief.
- The 11-25 epic KxkwogG ("Quiet fast test suite") covered this warning. Is it meant to fail an unattended run on first sight?

---

## Incident 5 — a gate note "not carried out"

**What happened.** Gate 4DYL9tu-3, answer "Don't run it", note: "…List the real cost, the real permission-mode words and the real stop under not proven for real, with the command for Todd: bun run build && bun run test:live…".

- **Delivered:** `W/runs/20261203-043105/epics/4DYL9tu/verify-1/resume-prompt.md` holds the note in full.
- **Carried out:** the session's report contains

  > `**Not proven for real** (checked against the stand-in instead):`
  > `- A real Claude Code's cost, its permission-mode words (…), and a real stop. Run `bun run build && bun run test:live`…`

- **Lost in the driver:** `unprovenLines()` (`attend.mjs:108-114` ✓) recognises the heading with `/^(#+\s*|\*\*)?not proven for real\b[^\n]{0,6}$/i` — at most six characters after "real". The parenthetical is longer, so the section was never opened. Reproduced on the real `result.json`: 0 items ✓.
- **What the "4 notes" were:** the "Seen but not fixed" bullets. `noteUnconfirmed()` writes those too and the log calls them all "not proven" (`driver.mjs:3894`, `3931-3953`).

**Root cause.** The owner's request depends on a free-text heading that must match within six characters. A miss is silent, and a different list is counted under the same name.

**Verdict:** real defect in the driver's parsing; the session did its part.

**How notes reach a session.** Passed verbatim wherever they are passed at all:

| Next session | Carrier | Note delivered? |
|---|---|---|
| Same session resumed | `resume-prompt.md` (`resumeMessage`, `driver.mjs:1768`) | Yes, as "Their words" |
| Fresh session, same step | `owner-answers.md` (`ownerAnswersText`, `:1755`) | Yes |
| Fresh repair | `fix-brief.md` (`writeFixBrief`, `:3239`) | Yes |
| Fresh verify after "Looks right" | `owner-look.md` (`ownerLook`, `:1055`) | Yes, framed as an observation, not instructions |
| After a resume, audit "not real", thin-review or plan-lint gate | — | **No**: only the option label has effect |

**Every gate note since 11-25**

| Gate | Request | Delivered | Done |
|---|---|---|---|
| fUVMKhF-1 | 4 screen fixes, 4 retakes | yes | yes |
| EqAYiya-1 | leave Tech Stack rows | yes | yes |
| EqAYiya-2 | verify one TOR with S-08 in view | yes | yes |
| UmgL8Ow-1 | two-step install, fallback, bundle size | yes | yes |
| UmgL8Ow-2 | path shielding, shiki, retakes | yes | yes |
| **UmgL8Ow-4** | one-line S-16 rows, retake | yes | **done, discarded at park, redone** (incident 2) |
| UmgL8Ow-5 | opaque dock, redo row fix, commit each | yes | yes |
| 4DYL9tu-1 | declined line, test, icon, retake 09 and 01 | yes | yes (pictures 02–08, 10–12 not retaken after the icon change) |
| **4DYL9tu-3** | list live checks under "not proven" | yes | **done by session, dropped by driver** |
| **zXxmI78-1** | (2) keep the manual file if the click can't be reached | yes | **partly not**: file deleted and handoff overclaimed |
| **zXxmI78-3** | restore the manual file | yes | **done, refused twice by the merge gate** |
| **zXxmI78-5** | do NOT restore it | **no** | **the opposite happened** |
| lPVkB6F-1 | 5 fixes, retakes | yes | pending (see new pattern N1) |

**Is anything checking that a note was carried out?** No. The driver records delivery (`used.note`), never execution. Every miss above was found by a session reading pictures or code by hand.

**Proposed change.**

- `attend.mjs` `unprovenLines`: accept trailing text after the heading. The same `{0,6}` tail is in `LEFT_HEADING` (`:135`), `DERIVED_HEADING` (`:158`) and `pictureLines` (`:184`).
- `driver.mjs` `doVerify` (~3575): when the report contains "not proven for real" and the parser returns nothing, log it and flag it in the report.
- `driver.mjs:3894` and `noteUnconfirmed`: label "seen but not fixed" separately from "not proven".
- `ANSWER_RULES` and `ownerLook`: require the report to end with "What the owner asked for", one line per request (done / not done, where). Parse it, show it on the next gate and in the closing report.

**Question.** Verify reports from the 11-23 runs (cuvkvos, n2g5TvI, wotOahf, rxNf3oR) have a correctly formed heading yet parse to 0 items. Are those sections empty, or is that a second parser miss? Not opened.

---

## Incident 6 — budget widening

**How it works.** A chain is the runs linked by `config.continues`. The chain budget is `max(first run's budget, project budget)` (`driver.mjs:5069-5071` ✓). A relaunch gets what is left; each run stops at its own figure.

**What the runs show.**

| Runs | Budget | Linked | Spent |
|---|---|---|---|
| `1202-232451` … `1203-011538` (5) | $250, then the remainder | chained | $39.78 |
| `1203-013301` | $500 | none | $0 (stopped after 40 s) |
| `1203-013400` | $460.22 | none: a new chain | $2.17 |
| `1203-013909` … `070539` | $458.05 down to $376.91 | chained to `013400` | — |

$460.22 is $500 − $39.78. The attending session computed it and saved it both as the run's budget and as the project's budget (`pilot-light/.claude/peak-workflow/autopilot.json` ✓, uncommitted). The transcript shows that session reading the budget three different ways in 13 minutes before concluding "the first relaunch would have quietly widened the chain to $500".

**Does the log tell the truth?** The arithmetic is right. The label is not: "left of $460.22" presents a remainder as the budget, and "the 11 earlier runs of this chain" leaves out five runs and $39.78. The real cap stayed at $500 only because someone subtracted by hand.

**Can a relaunch move the cap silently?**

- **Raise: yes (defect).** A new launch after a stop that leaves no decided gate carries no `continues`, so earlier spend is forgotten.
- **Raise: yes (by design).** A higher project budget lifts a chain in progress.
- **Lower: no.** `max()` ignores a project budget lowered mid-chain, and says nothing.
- **Side effect.** The project now holds $460.22, so the next fresh chain treats a stale remainder as the budget.

**Verdict:** `max()` by design; wording error in the log; real defect in the fresh-launch-after-stop case.

**Proposed change.**

- `driver.mjs` `status()` and the readiness launch (5142-5195): when the previous run's queue overlaps the new one, carry `continues`, or say "new budget; earlier runs spent $X".
- Replace the bare `max()` with a recorded owner decision (e.g. `config.chainBudgetUsd`) carried on each relaunch, so a lowering takes effect.
- `skills/autopilot/SKILL.md` (~1147): do not save a remainder with `configure --run-budget`.
- Log line (`driver.mjs:4552`): name the chain's first run.

---

## Incident 7 — leftover git worktree

**What happened.** `git -C W/clone worktree list` still shows `W/runs/20261203-042237/epics/4DYL9tu/verify-1/scratch/wt-base` (detached at `36bd448a`).

- The verifier created it at 09:25:53Z to see whether two warnings also occur on the base. Its rules tell it to: "run just those tests on the base in a scratch worktree" (`driver.mjs:1687-1689`), "remove it after" (`wrapup-epic/SKILL.md:638-639`).
- It parked on a question before removing it. The resumed session (run `043105`) tried twice. `$AUTOPILOT_SCRATCH` now pointed at the new run, and the old absolute path was refused: "autopilot R2: path jail — … is inside the autopilot workspace". It reported "I can't remove the worktree."

**Root cause.**

- Scratch is per run and per step; a session is resumed across runs. The referee allows other scratch folders of the same epic only within the current run (`hooks/pretool.mjs` `classify`, 88-94).
- The driver never looks at worktrees. Its "leftovers" check is `git status` of the clone; only stashes are swept.

**Harm.** 990 MB (a full `bun install`) and a stale entry. It is detached and outside the clone, so nothing is locked and no check runs in it. The latent risk is the non-detached form: `git worktree add <scratch> develop` would lock develop and make every driver checkout of it fail.

**Verdict:** real defect (cleanup gap); no data lost.

**Proposed change.**

- `driver.mjs` `step()`, beside `keepSessionStashes`: remove any worktree under `W/runs/**/scratch` at step end and at run start, and log it.
- `hooks/pretool.mjs` `classify`: allow `runs/*/epics/<same epic>/*/scratch`; refuse `worktree add` without `--detach`.

**Other occurrences.** Four other `worktree add` uses, each removed by its own session. `git stash` in 19 sessions as push/pop pairs; none left behind.

**Question.** Remove the existing `wt-base` by hand, or let the fixed driver do it on the next run? I did not touch it.

---

## Incident 8 — defects every check passed

**One correction first.** On 12-03 these were not caught by you by sight. Every look note ends "Answered for Todd by the orchestrator session… under Todd's delegation", and that session's transcript shows 65 Reads of `look/*.png`. A Claude session told to judge the pictures caught them. Whether you saw them too is not in the evidence.

**The common gap.** Nothing between the build and the look gate is required to look at the pictures.

- **Builder:** `LOOK_RULE` (`driver.mjs:1607-1623`) asks for "A screenshot of every screen and every state the requirements name". It has no instruction to open them and no settle rule. The driver's `look-pictures` check (`:3219`) passes on "at least one picture, each with a caption".
- **Auditor:** Read/Grep/Glob on code; its prompt excludes images. Reasonable to keep.
- **Verifier:** told to "Open every one of them yourself… the tests passing does not tell you what the screen looks like" (`:1625`) — but it runs only after "Looks right".

Pictures the builder opened before parking:

| Epic | Opened / taken |
|---|---|
| fUVMKhF | 2 / 17 |
| EqAYiya | 3 / 12 |
| UmgL8Ow | 10 / 54 |
| 4DYL9tu | 2 / 12 |
| zXxmI78 | 1 / 11 |
| lPVkB6F | 1 / 9 |
| hTO7PZa | 6 / 8 |

**Per defect**

| Defect | Where | Why checks passed | Class |
|---|---|---|---|
| Declined call reads "Wrote \<path\>" | 4DYL9tu-1, picture 09 | No requirement. Three tests assert the notice text exists; none looks at the tool row. `describeTool` builds past-tense text from the input alone. Builder opened 2 of 12, not 09 | Missing requirement; picture not opened |
| Pending call reads as done | lPVkB6F-1, pictures 01, 02 | An e2e test asserts the defect: `toContainText("Called create_issue on the tracker MCP server")`. Builder opened 02 and passed it | Test asserts the wrong thing; seen and passed |
| Docked status line over the conversation | lPVkB6F-1, pictures 02, 05 | Geometry test checks only the band below the prompt box. Builder opened this picture and wrote "The pictures look right" | Seen and passed; state not exercised |
| Clipped text | lPVkB6F-1 (side-list time); fUVMKhF-1 picture 16 | Overflow asserted for paths and rows, not this line | Seen and passed (lPVkB6F); not opened (fUVMKhF) |
| Picture taken mid-transition | fUVMKhF-1, picture 07 | The spec shot right after `toBeVisible()`, true on the first frame of a fade. The app was right; the picture was wrong | Measurement error from the missing settle rule |

Across them: build and audit check that a named element is *present*, never that the frame is *coherent*. Declined, pending, mid-animation and overflowing states get a picture but no assertion.

**Size.** 12-03: 5 of 6 looks "Not right" on first show, 16 points raised, 13 visible in the pictures. Verify found 2 more visual defects on UmgL8Ow after its look passed. All 4 second looks passed. The two 11-25 looks, answered by you, were both "Looks right".

**Verdict:** real defect in the prompts and rules; the mid-transition picture is a measurement error with the same cause.

**Proposed change (smallest).** Extend `LOOK_RULE` in `driver.mjs` (already appended to build and repair rules):

- Take each picture after the screen has settled.
- Open every picture and write one line each in the handoff saying what you see.
- Check each against a short list: does any line say something happened that did not; is anything drawn over anything else; is any text clipped; is the frame mid-transition; any raw ids or doubled sentences. Fix and retake what fails.

Optional mechanical backstop: make `look-pictures` fail when a picture has no Read in the step's log. That forces the unopened pictures; it would not have helped lPVkB6F, where the picture was opened and passed.

**Questions.**

- lPVkB6F's builder saw the frame and passed it. Should the pre-gate picture review be a separate session — for example the verifier's picture pass moved before the gate?
- Do you agree with the delegate's 16 points? The gates record only its judgement.

---

## Incident 9 — friction

### The referee and "saving a commit hash into a variable"

**Not found as described.** No refusal of `H=$(git rev-parse HEAD)` or any `X=$(git …)` exists in 243 `hooks.jsonl` files, and the current referee passes all 25 variants tried. What the attending session reported at 06:25Z was: "the referee twice stopped a session from copying $AUTOPILOT_SCRATCH into a variable; cost nothing." The one commit-hash form that is refused is a scratch path built with a substitution:

```
F="$AUTOPILOT_SCRATCH/$(git rev-parse --short HEAD).diff"
→ R2 path jail — use "$AUTOPILOT_SCRATCH" as it is: do not copy it into a variable
```

That is `hooks/pretool.mjs:294` ✓: an assignment whose value names `$AUTOPILOT_SCRATCH` and is not a literal file path below it. The rule is aimed at copying or cutting down the scratch name, not at git.

**All refusals in scope** (21 of 4,108 tool calls, plus 1 host denial)

| Rule | Count | Verdict |
|---|---|---|
| Scratch name "copied into a variable" (e.g. `ud="$AUTOPILOT_SCRATCH/ud"`, an env prefix on one command) | 4 | False positive; 1 extra turn each |
| An earlier run's scratch of the same epic | 2 | False positive with a consequence (incident 7) |
| Looking around the workspace (`ls ../runs`) | 4 | Correct |
| `~/.claude/.credentials.json` | 1 | Correct |
| Editing a test without a recorded reason | 6 | Correct |
| `gh` | 1 | Correct |
| STOP file | 3 | Correct |
| `mcp__shadcn__…` (11-25) | 1 | False positive, already fixed |

Plan capture reaches the session as "`PreToolUse:ExitPlanMode hook error: … plan captured and approved by lint`" — a success worded as an error (12 times).

**Proposed change** in `hooks/pretool.mjs`: exempt one-command env prefixes in `scratchNames` (`:277`) and `ruleR2Bash` (`:294`); widen `FILE_IN_SCRATCH` to values with no `..`.

**Question.** Where did you see the commit-hash refusal — in a run on this Mac, on Windows, or in an older plugin version? It is not in this computer's evidence.

### "BLOCKED — dependency not merged"

Logged once per downstream epic whenever nothing can run (`driver.mjs:4458` ✓): 83 lines over the night, each also an event and three places in `report.md`. Only the first names anything new; the rest restate the dependency graph.

**Verdict:** by design, noisy. **Proposed change:** one line, e.g. "5 epics wait on 4DYL9tu (parked: human check): …"; one event with a list; collapsed sections in `report.mjs`.

---

## New patterns

### N1 — A repair stopped by the STOP file is skipped on resume (predicted, not observed)

lPVkB6F fix-1 was stopped 5 s in, having changed nothing. Gate lPVkB6F-1 (your 5-point "Not right" note) is already marked used at `FIX_BUILD` ✓, and gate lPVkB6F-2 names `CHECK_BUILD` ✓. `resumePhase()` returns `CHECK_BUILD` unchanged when the branch tip is not a wip commit and the status says Implemented (`driver.mjs:595-601` ✓) — both true here. So a resume would check the unchanged build and go on to audit and the look, without running the repair. The note survives in `epics.json` and `fix-brief.md`.

**Confirm before relaunching lPVkB6F.** Proposed change: in `resumePhase`, when the last build step is a cut-off `fix-*` with a brief, return `FIX_BUILD`.

### N2 — Every answered gate costs a whole new run

The run loop picks up answers only between epics and exits when nothing can run; it never waits. On 12-03 that meant 18 runs, 16 of them answer-driven. Each relaunch re-runs the full test suite on develop (`baseCheck`, called at `driver.mjs:4586` ✓), even right after the merge gate proved the same commit green. The start-to-first-step gap grew from 22 s to 81 s as the suite grew. About 28 minutes of the night, plus four manual steps per relaunch (decide, status, write config, launch) done about 17 times.

Proposed change: remember the commit last proven green and skip the base check when develop is still there; skip it on a resume onto an existing branch; consider waiting a bounded time for an answer when someone is attending.

### N3 — State is scoped to a run or step, but sessions and epics span runs

This one seam explains five findings: the thin count restarting (step), the scratch folder moving (run), the worktree nobody could remove, the budget chain breaking, and the repair skipped on resume. N2 makes it hit on every gate.

### N4 — Free text is the interface, and it fails silently

The "Not proven for real" heading (six-character tolerance), the gate note versus the merge gate's path rule, "Fix now" as the only approval channel, and the look captions. In each, a session did something reasonable in prose and a rule on the other side did not recognise it, with no warning.

### N5 — Presence is checked, not substance

"At least one picture with a caption"; tests asserting text exists; coverage counted by Read calls; notes recorded as delivered, never as done.

### N6 — Retrying without new information

The standing answer re-running a deterministic refusal; a single-shot test check against a rule known to be intermittent; a repair looping the full suite 49 times.

### N7 — Wording that states something untrue

| Text | Reality |
|---|---|
| "read 0 of 24 … a thin review" | ≥12 seen before the resume |
| "4 'not proven' note(s) written" | They were "seen but not fixed" items |
| "the usage limit has reset" | A guess when no reset time was found |
| "run ended: queue done" | Epics are parked waiting for an answer |
| "left of $460.22" | A remainder, not the budget |
| Standing answers recorded `by: "Todd Schavey"` | The driver answered |
| "A commit named `wip(autopilot)`… kept for you" | Not after a verify park |
| `report.md` "Blocked: 0" beside five BLOCKED epics | It counts referee refusals |
| Question relayed as "Try again / Leave it"; gate file says "Resume / Start over" | Two wordings for one gate |

### N8 — Usage-limit wait with no reset time

hTO7PZa audit-1 at 13:30Z: the stream carried no reset event, so the driver guessed now + 12 minutes. The result text did say "resets 8:40am (America/Detroit)". The guess landed two minutes after the real reset by luck. Had it not reset, the driver would retry every 12 minutes, three times, then stop. Proposed change: parse the reset time from the result text as a fallback; say "trying again" when guessing.

### N9 — Sweeps

**Steps ending on a cap:** one wall clock (zXxmI78 fix-1) and two usage limits. No max-turns or budget stops. No successful step passed 70% of its cap (highest 40%).

**Retries repeating a failure unchanged:** zXxmI78 verify-1 → verify-2; fUVMKhF's build check twice.

**Cost by step kind**

| Kind | n | Median $ | Max $ | Median s | Max s |
|---|---|---|---|---|---|
| plan | 12 | 1.62 | 2.92 | 214 | 328 |
| build | 15 | 4.29 | 13.20 | 888 | 1804 |
| audit | 21 | 1.39 | 2.22 | 68 | 117 |
| verify | 14 | 3.70 | 5.83 | 481 | 1091 |
| fix | 7 | 0.87 | 2.13 | 477 | 3601 |

**Cost by epic**

| Epic | $ | Runs | Gates |
|---|---|---|---|
| 11-25 epics (4) | 6.91–10.28 | 1–2 | 0–1 |
| fUVMKhF | 22.41 | 3 | 3 |
| EqAYiya | 17.37 | 3 | 2 |
| UmgL8Ow | 28.36 | 6 | 5 |
| 4DYL9tu | 24.43 | 4 | 3 |
| zXxmI78 | 34.71 | 4 | 5 |
| lPVkB6F (parked) | 18.20 | 1 | 2 |
| hTO7PZa (parked) | 14.57 | 1 | 1 |

A 12-03 epic cost two to four times an 11-25 one. zXxmI78 is the outlier: three final checks ($13.46) and two repairs. The planner moved from sonnet to opus between the dates ($0.74–1.04 → $1.40–2.92). Repairs run on sonnet and were the only kind to hit the wall clock, but both slow ones were chasing the flaky warning, so the evidence points at the check more than the model.

**Other:** processes left running three times, each stopped by the driver with no effect on the next check. The stop hook never sent a session back (47 events). Every `stderr.log` is empty. The `shadcn` skill failed to load in build sessions 10 times (a project setup problem, not the referee).

### N10 — From the owner-side transcripts

- The launch popup cannot say "a delegate answers". It recorded "Yes — I'm here" while the config said unattended; the delegation was typed into another question's free text.
- A Claude session answered every look on 12-03. On 11-26 a proxy session refused the same thing on principle ("would make it meaningless").
- The look gate was used to force test-coverage work (zXxmI78-1), which led to the 60-minute repair.
- A relaunch raced an instruction you were relaying (EqAYiya-2).
- No "stop after this epic" switch; the attending session polled events and called `stop`.
- No way to add an epic mid-chain without a fresh run and a reset budget count.
- The shared 5-hour limit silenced both owner-side sessions twice while gates waited.
- The lab's readiness check refused copies of `samples/ledger` ("format behind, no **Tests:** lines, no code"); a throwaway project was hand-built instead.
- "MERGED" versus "Complete" and bring-in only at run end confused you (16:14Z, 16:25Z); bring-in was done with raw `git fetch` and `merge --ff-only`.

---

## What worked and should not regress

- **5-hour limit wait with a reset time:** 4DYL9tu build-1 → build-2 resumed the same session at 08:42Z and finished.
- **STOP during the wait before a plan** (runs `011538`, `013301`): nothing lost, STOP file removed.
- **wip commits at a build park:** EqAYiya 06:02:55Z, UmgL8Ow 06:38:30Z, zXxmI78 11:19:19Z; each resume continued from them.
- **Merge-gate rollback keeps the rejected work** under `refs/autopilot/rejected/*` and `refs/autopilot/verified/*`.
- **Leftover-process sweep** after a session.
- **Gate answers recorded through `decide`:** no gate JSON was hand-edited.

Any fix to incident 2 must keep the merge-gate rollback; any fix to N1 must keep the STOP handling above.

---

## Mac-specific findings

- Nothing found that depends on macOS itself. Relaunches used `nohup caffeinate -i node driver.mjs run …`, and no run shows a sleep gap.
- Run folder names are local time while logs are UTC; chain-first run names are stamped 4–6 minutes before the first log line. Intended?

**Windows items from the brief:** not applicable here. The preflight format guard (`sh` on PATH versus Git Bash), console windows, path separators, process ending and sleep need the Windows report. One related local observation: the readiness check's "format behind" refusal of the sample projects (N10).

---

## Open questions (collected)

1. Do you want `tests/manual/TOR-13-RgSXiBj.md` on develop? Your last note withdrew it.
2. Before lPVkB6F is relaunched: confirm N1 so your note is not skipped.
3. Where did you see the commit-hash refusal? It is not in this computer's evidence.
4. Should the act-warning rule fail an unattended run on first sight, or be retried? May I measure the flake rate on a scratch checkout?
5. Should fix-1's unreviewed flake-chasing edits on zXxmI78 stay?
6. Is "opened in the clone" meant to mean more than "saw the diff"? Should a ranged Read count?
7. Were hTO7PZa audit-2's two medium findings real?
8. Should the pre-gate picture review be the builder's own, or a separate session?
9. Do you agree with the delegate's look answers? None of the 12-03 looks was yours.
10. Do the 11-23 verify reports' empty "not proven" lists hide a second parser miss?
11. Remove the `wt-base` worktree by hand, or leave it for the fixed driver?
12. Which did you mean on the "attended" question at launch — the click or the free text?
