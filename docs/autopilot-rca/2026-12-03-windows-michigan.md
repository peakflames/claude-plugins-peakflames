# Autopilot root-cause analysis — Windows, `michigan`

- **Computer:** `michigan`, Windows 11 Pro 10.0.26100 (i3-10100). Written 2026-12-03.
- **Plugin:** peak-workflow, run straight from the working checkout
  `C:\projects\github\peakflames\claude-plugins-peakflames` (branch
  `feature/peak-workflow-autopilot-poc`), now at commit `55f99f3` (pulled 2026-12-02 22:38 local).
  Runs record only `driverVersion 0.6.0`, not a commit, and the checkout changed almost daily
  during the runs. All `file:line` references below are to `55f99f3`, under
  `plugins/peak-workflow/scripts/autopilot/`.
- **Workspaces covered:**
  - `C:\projects\github\peakflames\pilot-light.autopilot` — 37 runs, `20261127-091723` to
    `20261202-012313`, 16 epics, 35 gates, 84 sessions, $203.39.
  - Lab project `ledger-mini.autopilot` (in an earlier session's scratchpad) — one run,
    `20261202-225858`, one epic, merged in 8 minutes for $3.81.
- **Transcripts covered:** 19 pilot-light sessions, 3 plugin-development sessions, 1 lab session
  under `%USERPROFILE%\.claude\projects\`.
- **Not on this computer:** the epics UmgL8Ow, zXxmI78 and 4DYL9tu never ran here (only their
  plan documents were pulled on 2026-12-03), and neither Mac transcript exists. The last
  pilot-light run here ended 2026-12-02 08:20Z. For incidents that happened only on the Mac, this
  report analyses the code path and looks for the same pattern in the Windows runs; it cannot
  confirm the Mac event itself.
- **Status:** analysis only. Nothing was changed in the plugin, the workspace, the clone or the
  project, apart from this file. Not committed.

Verdicts used: **defect** (the behaviour is wrong), **measurement** (the behaviour is fine, the
count or wording is wrong), **by design**.

## Ranked summary

Ranked by impact × how often, as seen across both the incident list and the Windows runs.

| # | Finding | Verdict | Seen on this computer? | Still in `55f99f3`? |
|---|---|---|---|---|
| 1 | A verify park throws away whatever the verifier changed (incident 2) | Defect | **Yes** — Rn6orG5, 2026-11-30: a fix was lost and rebuilt 9 hours later | Yes |
| 2 | The merge gate refuses verify changes the owner asked for; the automatic continue re-runs verify without saying why it was refused (incident 3) | Defect | **Yes, a variant** — Rn6orG5 ("Fix on this branch" not counted) and DR5Cw5N (99-line fix over an 80-line limit) | Partly fixed (`40c8df6`, `e0db596`); a note still cannot widen the scope and the resumed session is still not told |
| 3 | A test flake costs a repair session or an undone merge; the same code then passes unchanged (incident 4) | Defect in the driver, and a real intermittent defect in the project's tests | **Yes** — eMVpUZs merge undone on "612 pass, 0 fail, exit 1"; YorqPLf 40-minute repair; xI5RS4q 12 timeouts | Merge gate now retries once (`e0db596`); CHECK_BUILD still does not |
| 4 | Defects every check passed and the owner then caught (incident 8) | Gap in what is checked | **Yes, in other forms** — whole-window scroll (#23), "Newer driver" notice (#18), Waiting shows 1, badge fill; the listed Mac defects were not seen here | Yes |
| 5 | A gate note does not reach the session that could act on it (incident 5) | Defect | **Partly** — every note on a look or a session's question was delivered word for word; a note that fits none of the offered answers was dropped (DR5Cw5N, Jc6zg9k-2) | Yes: notes on "resume" gates are stored and never read |
| 6 | "Thin review" (incident 1) | Both: the count misses real reading, and the count can be met without reviewing | **Yes** — DlUgpng, 13 of 33, then 32 of 33 | Yes |
| 7 | One question per park: a session asks three things, the driver parks three times; an answer needed a new run | Defect | **Yes** — U8pEKNP gates 2–4; 37 runs for 16 epics | Same-run pick-up fixed (`fb6731b`); one-question-per-park not shown fixed |
| 8 | "Resume" re-runs a check that must fail the same way | Defect | **Yes** — xI5RS4q, three identical parks | Fixed for CHECK_BUILD (`c168838`); not for the merge gate |
| 9 | Windows: the driver needs `sh` and `du`, which are not on a normal PowerShell PATH | Defect (misleading message) | **Yes** — confirmed on this PATH | Yes |
| 10 | Leftover scratch worktrees (incident 7) | Defect (gap) | **Yes** — five folders, about 3.7 GB, "Filename too long" | Yes |
| 11 | Processes left running after the driver's own commands | Defect | **Yes** — six times, vite/node/esbuild | The trigger went away; the cause is still there |
| 12 | A build session ran the app on the owner's real settings | Defect | **Yes** — 2026-11-29 and 11-30 | Not shown fixed |
| 13 | Who answered a gate is not recorded truthfully; runs don't record the plugin commit | Measurement | **Yes** | Yes |
| 14 | Referee refuses harmless commands (incident 9) | Defect, small; wrong message | **Yes** — 21 refusals in 4,883 tool calls | Yes |
| 15 | "BLOCKED — dependency not merged" repeats (incident 9) | By design; noise | **Yes** — once per run in five runs | Yes |
| 16 | Budget widening on relaunch (incident 6) | By design; wording | **No** — no chain widened here | Yes |
| 17 | Two epics built from the same base conflict on shared docs | By design; costly | **Yes** — 2 of 2 such pairs | Yes |

## The main pattern: the sessions do their jobs; the hand-offs are the trouble

**Where the findings sit.** Of the 17 findings above:

| Part of autopilot | Findings | Which |
|---|---|---|
| The driver (`driver.mjs`) | about 11 | 1, 2, 3 (its half), 5, 7, 8, 9, 10, 11, 13, 15, 16 |
| Verify and build prompts | 2, plus a share of three driver ones | 4, 12; the unstated docs-only rule in 2; the worktree instruction in 10 |
| The audit count (`audit.mjs`) | 1 | 6 |
| The referee hooks | 1 | 14 |
| The pilot-light project itself | about 2 | the intermittent test warning in 3 (since fixed); 17 |
| Planner and repair sessions | 0 | — |

**The sessions mostly did their jobs.** Across 84 sessions none reached a time or turn cap and
none ended in error. Every merge the driver undid (Rn6orG5, DR5Cw5N, eMVpUZs) was sound work that
was later merged unchanged. The referee passed 99.5% of tool calls.

**The faults are at the hand-offs.** Nearly every driver finding is about the moment one party
stops and another has to pick up:

| Hand-off | What goes wrong | Findings |
|---|---|---|
| Session → park | A verify session's work is thrown away; three questions become three parks | 1, 7 |
| Owner's answer → next session | A note has no route; the answer is not counted as permission; the refusal reason is not passed on | 2, 5 |
| Check → repair | A failure that would pass on a re-run starts a repair; the repair is not told which test failed | 3 |
| Park → resume | "Resume" re-runs a check that must fail the same way; each answer needed a new run | 7, 8 |
| Step → step | Worktrees, processes and scratch data are left for the next step | 10, 11 |
| Verify → merge | The merge gate judges verify by a rule verify was never told | 2 |

Verify is where most of these land, because it is the one step the driver rolls back, limits to
`docs/`, and judges again at the merge gate. Build parks behave well.

**What it costs is clock time, not session time.** For the 15 epics autopilot merged here:

| | Session time | First start to merged |
|---|---|---|
| The 4 epics that never parked (YorqPLf, XwqEXaC, 6zfUb3k, DlUgpng) | 4.5 h | 4.7 h |
| The 11 epics that parked at least once | 13.0 h | 45.2 h |
| All 15 | 17.5 h | 49.9 h |

An epic that never parks takes about as long as its sessions. An epic that parks takes three and
a half times as long on average, and up to ten times (A79w9ap: half an hour of sessions, 5.6
hours end to end). Nearly two thirds of the elapsed time across these epics is outside any session, almost all of it an epic sitting
parked.

**How much of that is avoidable.** There were 32 parks. About 12 were the owner's look before
verify, which is the design in full mode. About 16 were caused by the hand-off faults in this
report:

- 3 repeats of the same `test-integrity` failure (xI5RS4q);
- 2 extra parks for questions already asked at once (U8pEKNP);
- 3 merge gates that undid sound work (Rn6orG5, DR5Cw5N, eMVpUZs);
- 1 park for a fix that had been lost at the previous park (Rn6orG5-4);
- 2 parks on shared-doc conflicts (Rn6orG5-3, eMVpUZs-3);
- 2 parks re-asking what the owner had already settled (RFJWWNV-2, RFJWWNV-4);
- 3 parks on a flaky test, each answered "Accept as pre-existing" (yZQYIVE-2, eMVpUZs-2, Jc6zg9k-2).

Session time wasted on these is small by comparison: about two hours of the 19 (the YorqPLf and
xI5RS4q repairs, the rebuilt Rn6orG5 fix, the repeat verifies, the second DlUgpng audit), plus a
minute or two of setup at each relaunch.

**What follows.** Fixing the hand-offs would not make sessions faster, but it would remove about
half of the parks, and parks are where the time goes. How many hours that saves depends on how
quickly a park is answered, which this evidence cannot predict: the long waits here include
overnight and away periods. The remaining parks are the owner's looks; whether those can be
batched or moved is a design choice, not a fault.

This does not cover finding 4 (defects the checks miss). That one is about what verify and build
sessions are asked to check, and fixing hand-offs will not change it.

## Incidents

### 1. "Thin review"

**What happened here.** Run `20261202-012313`, log 08:10:24Z: "DlUgpng: audit-1 — 0 finding(s) …
read 13 of 33 changed code file(s) in 58 s — a thin review". Audit-2 ran with the same bundle and
one added section ("Your first try was too thin … Open at least 15"), and logged "read 32 of 33".
Also `20261127-091723`: "yZQYIVE … read 0 of 0".

**How the count works.** `audit.mjs:200-218` (`reviewCoverage`). It counts distinct changed code
files that appear as a finished `Read` call in the step's `hooks.jsonl`, and only when the path
is inside the clone. Grep does not count. Reading `bundle/diff.patch` does not count, because the
bundle is outside the clone. A Read of three lines counts the same as a Read of the whole file.
The auditor has no Bash at all (`driver.mjs:1392`, tools are Read, Grep, Glob), so the Mac's
"git diff / cat" theory cannot apply: an auditor cannot run them. The threshold is
`min(ceil(M × 0.5), 15)` (`lib.mjs:106`, `audit.mjs:225`).

**What the auditor really did (DlUgpng audit-1).** 24 Reads (11 in the bundle, 13 distinct clone
files, mostly partial), 10 Greps, and four slices of `diff.patch` totalling about 150 of 2,491
lines. Files it looked at by Grep or diff slice (`app-shell.tsx`, the board/run/waiting routes,
`CHANGELOG.md`) were not counted. But about twelve changed files (seven e2e specs,
`support/electron.ts`, `overview.test.tsx`, three licence files) were never opened in any way.
Its summary says "I opened … app-shell, … the board/run/waiting changes" for files it only
grepped. It did not read the diff whole; the diff is 310 KB because one line is a 185,923-character
`logo.svg`.

**The count can be met without reviewing.** 6zfUb3k audit-1 logged "42 of 43" with about a dozen
Reads of the form `launch.spec.ts[1+3]`. Audit-2 on DlUgpng opened 33 files, most as 5–80 line
windows. The prompt tells the auditor the driver counts opened files, and the auditor opens them.

**"0 of 0".** yZQYIVE's diff held three docs files only (the epic had already been built and
merged earlier), docs are excluded, so the need is 0 and the test passes without comment.

**Root cause.** The driver measures file opens as a stand-in for review depth. The stand-in
under-counts honest reading (Grep, diff slices) and over-counts token reads.

**Verdict.** Both. The DlUgpng review was really thin, and the number is not a sound measure of
that. On the Mac's "read 0 of 24": with these tools, 0 means the auditor made no Read inside the
clone; whether it read the bundle's diff instead cannot be told from this computer. Check that
step's `hooks.jsonl` for Reads of `bundle/diff.patch`.

**Proposed change.**
- `audit.mjs` `reviewCoverage`: credit a file when the auditor read the diff lines that cover it
  (a Read of `diff.patch` with offset/limit maps to files), and count Grep on a single file as
  "looked at". Require a minimum share of a file's changed lines, not any Read.
- `audit.mjs` bundle: leave binary-like text (svg, minified one-line files) out of `diff.patch`,
  so the diff can be read whole.
- Wording in the log line: "opened" rather than "read"; say "no code changed" for 0 of 0.
- Reconsider telling the auditor the exact number the driver counts (`driver.mjs:1321`).

### 2. A verify park discards the verifier's uncommitted work

**What happened here.** Run `20261130-000857`, epic Rn6orG5, `verify-1`. The owner had answered
"Fix on this branch" on gate 2. Between 05:15:34Z and 05:19:37Z the verifier made 13 edits (a new
`apps/web/src/lib/use-focus-on-reopen.ts`, both drawers, two e2e specs, the test-change record).
Its `git status --short` at 05:21:15Z shows five files modified and one untracked; no commit. It
asked a second question at 05:28:32Z. The clone reflog shows "checkout: moving from feature/… to
develop" and "reset: moving to …" at 05:28:35Z. No "committed uncommitted work" log line. The
resumed session (run `20261130-094653`, 14:48Z) wrote the fix again from scratch as
`use-drawer-focus.ts`.

The same checkout-and-reset pair follows every verify-gate park in the reflog (yZQYIVE-2,
U8pEKNP-2/3/4, RFJWWNV-4, Rn6orG5-2/4, eMVpUZs-2, Jc6zg9k-2). In the other eight the verifier had
changed nothing, so nothing was lost.

**Root cause.** `driver.mjs:2927`:

```js
const undo = () => { if (kind === 'verify') this.rollback(e); else if (moved) this.resetIntegration(e, devBefore); };
```

`undo()` runs before `park()` on every verify ending that is not a success: a new question, STOP,
a usage limit that is not waited for, budget, wall clock, turns. `rollback` calls
`resetIntegration` (`driver.mjs:2248-2261`: `checkout -q -f develop`, `reset -q --hard`,
`clean -fdq`) and then moves the epic branch back to its pre-verify tip (2276). `park()` calls
`wipCommit` afterwards (2586-2592), but by then the clone is on develop and clean. For a build,
`undo` does nothing unless develop moved, so `park()` commits the work. That is the whole
difference. The resume prompt even says the working copy "may have been put back to how it was
when you started" (`driver.mjs:1777`). Present since `ee68f77` (2026-11-11).

**Verdict.** Defect: work is lost, and commits the verifier made on the branch without merging
survive only in the reflog. This matches the Mac's UmgL8Ow incident exactly.

**Proposed change.** `driver.mjs`, at 2927: before `rollback` for a verify step, commit the
working tree on the epic branch (or pin it under `refs/autopilot/…`, as the merge-gate failure
already does with `refs/autopilot/verified/<id>`), and resume from that tip. Leave `park()` and
the build-park wip commit as they are.

Other places that wipe the tree without a guard, found in the same reading and not yet seen to
lose work: `envForBranch` (`driver.mjs:2424`, on the epic branch after a setup run) and
`doCatchUp`/`recover` (3996, 4378).

### 3. The merge gate refused work the owner asked for

**The Mac incident (zXxmI78, `tests/manual/TOR-13-RgSXiBj.md`)** is not on this computer. The
code explains it:

- A verify session may change only `docs/**` and the epic's sidecar (`driver.mjs:3744-3746`).
  Anything else fails the `verdict` check: "commits added during verify touch files outside
  docs/". `tests/manual/*.md` is outside `docs/`.
- Only an approval widens that: an owner answer that reads "Fix now" or "Fix on this branch"
  (`lib.mjs:387`), an approval on a re-check gate, or the standing small-fix answer (2 per epic,
  5 files, 80 lines; `lib.mjs:124`). No code reads the owner's note in `checkVerify`.
- The verifier is never told this rule; `verifyRules` (`driver.mjs:1667-1699`) does not mention it.
- The refusal becomes a "resume" gate marked technical (`driver.mjs:4775-4813`, line 4800), so
  the standing answer takes it. The standing answer carries no note (4424, 3910, 5029), and the
  new verify session gets the same prompt as before with no reason for the refusal. It will do the
  same thing again. Nothing separates a refusal that must repeat from a passing fault, except at
  CHECK_BUILD (`stuckAfterFix`, `lib.mjs:228-231`).
- Notes are not checked against anything when recorded (`driver.mjs:5215-5279`).

**The same pattern here.**
- Rn6orG5, 2026-11-30 15:04Z: the owner answered "Fix on this branch" on gates 2 and 4, the
  verifier fixed and committed, every test passed, and the merge gate rolled develop back because
  the changes were ones "that nobody allowed". The owner merged the kept work by hand three
  minutes later. Fixed for that answer wording in `40c8df6`.
- DR5Cw5N, 2026-12-01 06:36Z: a 99-line verifier fix against an 80-line limit, reported as a
  verdict failure; merged unchanged once the owner approved. Fixed in `e0db596` (asks instead of
  undoing).

**Verdict.** Defect, in three parts: the verifier isn't told what it may touch; an owner's
instruction given as a note has no effect on the scope; and an automatic continue is spent on a
refusal that will repeat.

**Proposed change.**
- Should verify be allowed a file the owner asked for? Yes, but by an explicit answer, not by
  reading free text: when a gate answer names files (or the owner picks "Fix on this branch"),
  record the allowed paths in the gate file and have `checkVerify` honour them.
- When a note is recorded on a gate whose answer cannot carry it out, say so at once in the
  attending session ("this answer re-runs the check; your note will not reach anyone") rather
  than store it silently. That is a check at recording time, in `decideGate`/`attend.mjs`.
- `driver.mjs` 4800: do not mark a scope refusal technical. Put the refusal reason into the next
  verify session's prompt.
- `verifyRules`: state the docs-only rule.

### 4. A repair spent its budget on a flake

**The Mac incident** (a 60-minute repair on an intermittent "not wrapped in act(…)" warning) is
not here, but the same flake is, three times:

- eMVpUZs, run `20261201-015243`: merge gate `tests-green-on-integration` failed with "612 pass /
  0 fail … The fast test suite printed a React 'not wrapped in act(…)' warning … exited with code
  1". Develop was rolled back. The next run merged the same commits and passed.
- YorqPLf, 2026-11-27: CHECK_BUILD failed on "444 pass / 0 fail" plus the warning. The repair
  session took 2,427 s of its 3,600 s and did find a real ordering fault in a new test (`3427a35`).
- xI5RS4q, 2026-11-27: "516 pass, 12 fail, 3 errors [455 s]", all 5-second timeouts; the repair
  session saw the suite pass in 62 s and raised the suite timeout to 60 s. Around that time a
  plugin test suite was running on the same four-core machine (transcript `171725dc`: "51s to
  455s, with 12 timeouts").

**Two causes.**
- In the project: the fast suite's own guard turns any act warning into exit 1
  (`scripts/run-fast-tests.ts`). The warning was intermittent; a later fix measured "0 warnings
  in 32 loaded runs, against 10 of 24 before" (transcript `710011fa`). That guard is right to
  exist; the tests were at fault.
- In the driver: pass or fail is the exit code only (`driver.mjs:2297-2304`). CHECK_BUILD runs
  the tests once and goes straight to a repair session on a failure (3162-3166, 3246-3267). The
  base check and the merge gate retry once (2310; 2328 since `e0db596`). The repair session gets
  only the last 15 lines of output, which for these failures did not name the test: the YorqPLf
  and xI5RS4q repair sessions both said they could not tell what had failed.

**Verdict.** Defect in the driver (no re-run at CHECK_BUILD, too little output kept), on top of a
real intermittent defect in the project that has since been fixed here.

**Should a repair spend its budget on it?** No. Proposed:
- `doCheckBuild`: on a `tests-green` failure, run the command once more before starting a
  repair. If it passes, continue and record a "flaky" note for the owner (as `prepare` already
  does with `tries: 2, flaky: true`).
- Keep the whole test output in the step folder and give the repair session its path, not a tail.
- Tell the repair session when a failure did not repeat, with a short cap for that case.
- What the evidence cannot say: which test printed the warning in the eMVpUZs run (only 600
  characters were kept), and for certain why the xI5RS4q run took 455 s.

### 5. A gate note was not carried out

**The Mac incident** (4DYL9tu, the live suite's checks to be listed under "not proven for real")
is not here. The code path:

- A note is stored as `decided.note` in the gate file (`driver.mjs:5270`).
- A note on a question a session asked goes to sessions of the same step kind (1740-1743, 2697).
- A note on a look gate answered "Looks right" goes to the verify session only, in
  `owner-look.md`, framed as an observation the verifier "must not add to" (1065, 4252).
- A note on "Not right", on an audit finding, or on a stuck CHECK_BUILD goes into the repair
  brief (4266-4272).
- A note on any other "resume" gate (merge gate, budget, thin review, no verdict) is stored and
  never read.
- The "not proven" list is written after the merge by `noteUnconfirmed` (3931-3954) from three
  sources only: auditor findings in certain categories, bullets the verifier writes under a "Not
  proven for real" heading in its last message (`attend.mjs:108`), and the driver's own lines for
  unseen screens. There is no path from a note to that list. A note gets there only if it reaches
  a verify session and the verifier chooses to repeat it under that heading.

So an empty list after such a note means either the note was on a gate whose notes aren't read,
or it reached the verifier as an "observation" and the verifier did not turn it into list lines.
Which of the two happened on the Mac needs that gate's kind.

**Here.** Every free-text note on a look or a session's question reached the next session word
for word and was carried out (xpyZToJ-1, xpyZToJ-2, xI5RS4q-3). Two notes that fitted none of the
offered answers were dropped: the owner's "garbage can" request on the DR5Cw5N look (it became
issue #37) and free text on Jc6zg9k-2.

**Verdict.** Defect: an instruction is accepted and then has no route.

**Proposed change.** Give a note a declared destination per gate kind, and refuse or warn when
there is none. Add a direct route for "list this as not proven" (an owner entry in `e.unproven`),
so it does not depend on a verifier's wording.

### 6. Budget widening on relaunch

`driver.mjs:5069-5071` and `attend.mjs:292-294`: the chain's budget is
`max(first run's budget, the project's autopilot.json budget)`. A relaunch gets what is left of
that. A launch that is not a relaunch starts a new chain with a full budget, and the run budget
is checked only between steps, so one session can overshoot by its own cap.

**Here.** No chain widened; each relaunch logged a falling "left of $250".

**Verdict.** By design (documented in `SKILL.md:1147-1150`), with a wording fault: nothing in the
log says the budget was raised. Proposed: one log line when the project's figure replaces the
first run's.

### 7. Leftover worktree

**Here.** `git worktree list` shows only the clone, but five scratch worktree folders remain on
disk with a full `node_modules` each (about 375–848 MB each, about 3.7 GB together):
`20261127-161118/U8pEKNP/build-1/scratch/base`, `20261129-234359` and `20261130-000857`
`Rn6orG5/verify-1/scratch/base`, `20261201-012241/eMVpUZs/verify-1/scratch/base`,
`20261201-154409/Jc6zg9k/verify-1/scratch/wt`. In each, the session's own
`git worktree remove --force` failed with "Filename too long": git dropped the registration and
left the files.

**Root cause.** The verify rules and the wrapup skill tell sessions to make a scratch worktree
for the base (`driver.mjs:1688-1691`, `skills/wrapup-epic/SKILL.md:639`) and trust them to remove
it. The driver never prunes or removes worktrees; its leftover checks look at processes in the
clone and `git status`, and scratch is outside the clone. On the Mac the registration was left
too (`wt-base`); here Windows path length left the files.

**Verdict.** Defect (gap). Proposed: at step end the driver runs `git worktree prune`, removes
any worktree under the step's scratch folder, and deletes the folder with a long-path-safe
remove. A worktree left holding `develop` or the epic branch would make a later checkout fail;
that is inferred from git's rules, not seen.

### 8. Defects every check passed and the owner caught

The five named defects (a declined call shown as "Wrote", pending calls shown as done, a docked
status line over the conversation, clipped text, a look picture taken mid-transition) belong to
the chat epics and were **not seen on this computer**. What the owner caught here after every
check had passed:

| Defect | Why the checks missed it (as the sessions concluded) |
|---|---|
| #23 the whole window scrolls; sidebars scroll away | No requirement said what scrolls |
| #18 "Newer autopilot driver" on every run | Tests use a recorded sample from driver 0.2.0 |
| #19 Board shows the epic being built under Not Started | The screen did what its requirement said |
| Waiting shows 1 with nothing to do | A gate was cleared, not answered; no sample has that state |
| Status badges outlined on some screens, filled on others | No requirement decides; merged in a provisional run with no look |
| Two layouts failed only in the real app at 320 px | The real window has a 15 px scrollbar; headless Chromium hides it |

**Common gap.** Build and verify sessions prove each requirement's Given/When/Then against
recorded samples in a hidden or headless window. They do not check:
- states the samples don't contain (a newer driver, a cleared gate, a run in progress);
- how the real window behaves (scrollbars, what scrolls, what stays put);
- consistency across screens, which no single requirement owns;
- the look pictures themselves — they are taken by the builder and described by the verifier,
  and nothing checks that a picture shows a settled screen. Here the attending session accepted
  one look after "4 of its 13 pictures", and one picture "didn't show its tooltip".

The Mac's five defects fit the same shape: each is a state between two settled states (a call
declined, a call pending, a screen mid-transition) or an overlap that only shows at a real size.
That is a prediction from this pattern, not something this computer's evidence shows.

**Proposed change** (prompts, not driver): a short "states and overlap" pass in the verify rules
— for each screen the epic touches, list its in-between states and prove one picture of each;
check for overlap and clipping at the layout floor in the real window; take look pictures only
after the screen has stopped changing. And keep the samples current with the driver version.
Given the standing preference for few, outcome-level requirements, this belongs in the verify
checklist rather than in new requirements.

### 9. Friction

**Referee refusals.** 21 refusals in 4,883 tool calls (about 0.5%); each cost one or two
rephrased calls. Not a material cost here.
- The `git rev-parse` case: the only refused command with such a capture is Jc6zg9k verify-1,
  2026-12-01 20:48:48Z: `n=$(git rev-parse --short HEAD); … PROBE_OUT="$AUTOPILOT_SCRATCH/p-$n" …`.
  The rule that fired is `pretool.mjs:292`, which refuses an assignment whose value holds
  `$AUTOPILOT_SCRATCH` followed by anything outside `[\w.@%+=,\/-]` (`pretool.mjs:234`). The `$n`
  inside the value tripped it. A bare `BASE=$(git rev-parse HEAD)` passes. The message ("do not
  copy it into a variable") blames the wrong thing. Verdict: defect, small; wrong message.
- Six refusals were a harmless `gh auth status` or `gh --version` tacked onto a compound, which
  refused the whole command (R4).
- Two were a backslash in a `sed` script read as a path ("\ is outside the private clone").
- Two were a resumed session reading its own earlier run's scratch folder: the scratch path
  changes between runs and only the current run's is exempt (`pretool.mjs:92`).
- Not seen here but confirmed by calling the rule: `git log --grep push` and
  `git show HEAD:src/push.ts` are refused as pushes (`pretool.mjs:348`).

**"BLOCKED — dependency not merged".** Logged at `driver.mjs:4458`, once per dependent epic per
run, and again in every relaunch because the queue is rebuilt each time. Here: five lines over
five runs (A79w9ap ×4, Jc6zg9k ×1). Verdict: by design; noise. Proposed: say it once per chain,
or only when the state changes.

## Other patterns found in the 37 runs

**Steps ending on a cap.** None. No step reached 90% of its wall clock (highest: yZQYIVE verify-1
at 87%, which ran the full e2e suite three times; DR5Cw5N build-1 at 81%). No step ended on turns
or with an error.

**Retries repeating a failure unchanged.**
- xI5RS4q, 2026-11-28 00:34–00:40Z: CHECK_BUILD failed `test-integrity` (one missing reason line
  for a changed test file) three times. "Resume from where it stopped" re-ran the same check on
  the same commit with no session. The gate named only "(test-integrity)", not the file. Fixed
  by `c168838`; the eventual repair took $0.32.
- U8pEKNP, 2026-11-27 22:53–22:58Z: the verifier asked three questions in one call. The driver
  parked on the first; each relaunch resumed the session, which re-asked the next one, and parked
  again (sessions of 18 s and 10 s). Three runs and three owner round-trips for one set of
  answers.
- Until `fb6731b` (2026-12-01) every answered gate needed a new run: 37 run folders for 16 epics.

**Gates whose answer wasn't followed.** Rn6orG5-2 (fix lost at the next park, incident 2),
Rn6orG5-4 (fix made, then refused at the merge gate, incident 3), RFJWWNV-1 (the deferral was
made, then CHECK_BUILD refused the handoff for it; a parsing fault fixed in `c04e100`), and the
two dropped notes in incident 5. RFJWWNV-3's "minor" note came back as a new gate (RFJWWNV-4)
asking about the thing the owner had just called minor.

**Cost.** $203.39 over 84 sessions and 19.2 session-hours. Builds $92.48, verifies $57.88, audits
$29.33, plans $20.90, repairs $2.33, catch-ups $0.46. Outliers: xpyZToJ build-1 $10.79 (244
turns), DR5Cw5N build-1 $9.34 (280 turns). Per epic $6.65–$17.96. Audits cost $1.1–2.7 for one to
two minutes each; DlUgpng paid for two. Plans went from about $1.0 to $1.6–2.4 after the plan
model was changed to opus on 2026-12-01. The repeats above cost little money; they cost owner
round-trips and clock time (Rn6orG5 waited from 22:26Z to 04:37Z for a look while the owner was
away).

**Shared-file conflicts.** Every epic merge touches `docs/architecture.md` and
`docs/design-notes.md`; most touch `CHANGELOG.md` and `.autopilot/test-changes.jsonl`. Both times
two epics were built from the same base in one run, the second did not merge cleanly (Rn6orG5
after rH33hOF, eMVpUZs after DR5Cw5N). Each cost a catch-up session (about $0.23), an owner gate
and a fresh verify.

**Who answered.** Every gate file and log line says "Todd Schavey answered", including about ten
gates on 2026-11-28 whose notes say "Answered by the attending session under Todd's delegation"
and a human check whose note ends "the browser was driven by the proxy session through
playwright-cli, not by a person's hand". The record cannot tell an owner's answer from a
delegate's.

**The driver's own commands leave processes.** Six "left 3 process(es) running in the clone;
stopped: vite.exe …" lines on 2026-11-27 and 11-28. None of those sessions started vite. The
driver ran the project's `bun run dev` for up to two minutes at each human-check park and killed
only the shell at the time limit; the children survived and were blamed on the next session. It
stopped when the project dropped its web start-up (2026-11-28), not because the kill was fixed.
Driver-run commands are not followed by the stray-process sweep (`driver.mjs:2805` covers
sessions only), and a timeout kills `sh` only (2297-2304).

**A build ran the app on the owner's real settings.** 2026-11-29 (transcript `187ea43a`): "The
build ran the app once on the owner's real settings. The clone's `samples/ledger` became a recent
project… A Pilot Light running at the time later stopped for an unknown reason." Again on
2026-11-30. No issue filed. The cause of the running app stopping is not established; the
single-instance hand-off is a guess.

**Run sizes.** `runs/` is about 2.6 GB: the five worktrees above, and one 263 MB test output
(`20261127-175725/xI5RS4q/build-1/scratch/fast2.txt`, five million lines of DOM diffs).

**A check that may be doing nothing.** The skipped-test comparison reads the count with a pattern
for node:test output (`# skipped N`). Bun prints a different line, and every `skips` value in
this workspace is `null`. Read from the code and the data; not tested.

## Windows-specific findings

**The preflight's format guard fails from PowerShell.** Confirmed cause. The guard is
`sh <plugin>/scripts/tor-lifecycle --root … format`, spawned directly (`driver.mjs:382-384`).
This computer's machine and user PATH hold `C:\Program Files\Git\cmd` only, which has `git.exe`
but not `sh.exe`. Claude Code's Git Bash adds Git's `usr\bin`, so `sh` is found there. When `sh`
is missing the spawn fails, the driver maps that to exit code 1 (`driver.mjs:82`), and the
message is "tor-lifecycle format exited 1", which points at the project instead of the PATH. The
same dependency sits under three more things:
- the project's setup and test commands run through `sh -c` on Windows (`driver.mjs:105`); a
  missing `sh` reads as "setup failed" or "tests red", not "could not run";
- the clone-growth cap uses `du -sk` (`driver.mjs:2071`); without `du` the size reads as 0 and
  the cap is silently off;
- the session hooks (`pretool.mjs:446`).

Verdict: defect. Proposed: at preflight on Windows, find Git's `usr\bin` from `git --exec-path`
and add it to the driver's own PATH, or fail with "sh was not found; start from Git Bash or add
…". Treat a failed spawn as "could not run".

**Console windows.** Seen once, 2026-11-27 04:24Z, in the plugin's own tests: "it start to spawn
100s of terminal windows over powering the machine". Cause: `detached: true` on Windows gives a
process with no console, so every console grandchild opens a window. Fixed in `1f96a79` (sessions
not detached on Windows; `windowsHide` on every spawn). No windows in any real run since. Still
missing `windowsHide` on two `spawnSync('git')` calls in `report.mjs:144` and `:529`.

**Ending processes.** `process.kill(-pid)` did nothing on Windows; replaced by `taskkill /T /F`
(`1f96a79`, `driver.mjs:106-112`). Leftovers are found with PowerShell `Get-CimInstance` by
executable path or command line, because Windows cannot read another process's working folder; a
server started by a relative path is not seen (`driver.mjs:127`). The driver's own timed-out
commands are not tree-killed (above).

**Path separators and names.**
- The user name has a space, so `%TEMP%` is the short form `C:\Users\TODDSC~1\…`; `realpathSync`
  kept it and the driver reported "is not the root of a git repository". Fixed with
  `realpathSync.native` (`1f96a79`).
- Git Bash path forms (`/c/…`) in the referee: fixed (`fromBash`, `1f96a79`). The audit coverage
  count does not apply the same conversion (`audit.mjs:210`); no audit here used such a path.
- Backslashes in `sed` scripts read as paths (two refusals).
- Long paths: `git worktree remove` fails inside `node_modules` (incident 7).
- Line endings: Git for Windows converted on checkout, giving 194 lint errors and 3 failing
  tests on the first day. Fixed in the project (`* text=auto eol=lf`) and in the plugin (`c092dec`,
  `d24ac98`).
- `pretool.mjs:92` compares paths with a case-sensitive `startsWith`; not seen to misfire.

**Sleep.** Nothing keeps Windows awake; the preflight only warns (`driver.mjs:4622-4626`). The
Mac launch uses `caffeinate`. This computer is set never to sleep on mains power, and every run
recorded `sleptSec: 0`, so the gap was not exercised here.

**Other Windows differences.**
- Speed: e2e takes 9–10 minutes here and was run two or three times per epic; a second heavy job
  on this four-core machine turned a 51 s suite into 455 s with 12 timeouts (incident 4). Claude
  Code killed one e2e run for low memory (2026-11-30).
- The skill's `cmd.exe /c` page opener did nothing from Git Bash; fixed with PowerShell
  `Start-Process` (`23f683a`).
- A failed `&&` chain before a backgrounded launch started a stray driver that made a folder
  named `--run` in the project (2026-11-29).
- The Windows photo viewer could not open the look pictures; fixed with one HTML page per look
  (`cc9579b`).
- Two "stale lock taken over" lines after the owner interrupted `prepare`; handled correctly.
- Antivirus was off on this computer, so its effect on speed and file locks is untested.

## What worked and should not regress

- **STOP handling:** 2026-12-01 07:17Z, "A79w9ap: stopped by you during the wait before its plan,
  before anything was built… run ended: STOP file" (`driver.mjs:2069`, 2074, 2797-2801, 2936).
- **Commit at a build park:** 2026-11-28 09:16Z, "RFJWWNV: committed uncommitted work … as
  wip(autopilot)" (`0c433fd`); it resumed at BUILD with the owner's answer (`driver.mjs:2128-2137`,
  2586-2592). A fix for incident 2 should act before `undo()` at 2927 and leave these alone.
- **The 5-hour usage-limit wait:** not exercised on this computer (`driver.mjs:630-661`,
  2862-2875). Note that a limit that is *not* waited for goes through the same `undo()` as
  incident 2 (2940), so a verify session cut off by a limit loses its work too.
- Also sound here: resume after a park, stale-lock takeover, catch-up sessions for doc conflicts,
  keeping rejected and verified work under `refs/autopilot/`, and a full run launched from the
  packaged app's chat window.

## What the evidence here cannot determine

- Anything about the Mac's own incidents beyond the code path: the UmgL8Ow reflog, the zXxmI78
  gate note, the 4DYL9tu note's gate kind, the `wt-base` worktree, and the five chat defects.
- Which plugin commit each run used. It can be narrowed from the checkout's reflog, not proved.
- Which test printed the act warning in the eMVpUZs merge-gate run, and exactly why the xI5RS4q
  suite took 455 s.
- Why the owner's running Pilot Light stopped on 2026-11-29.
- Whether the skipped-test comparison works for Bun output (read, not run).
