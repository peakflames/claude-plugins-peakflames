# Windows check of the trusted agent model — results

Done on 2026-12-06 on the owner's Windows PC, following `2026-12-06-windows-check-prompt.md`. The branch was
`feature/peak-workflow-autopilot-poc` at `b7ae7dd` ("Windows check prompt for the trusted agent model").

**Verdict:** the real run on Windows ended clean:
- 2 of 2 epics merged in 22 min for $6.21 of $40.
- There were no parks, no retries, no time-outs, and no referee refusals in any of the 8 sessions.
- No `sh`/`du` failures, no leftover processes, and no leftover worktrees.

The owner stopped the first full-suite run about 17 minutes in, before the real run. A second full run, after
the real run, took 49.9 min: 467 tests, 449 pass, **2 fail**, 16 skipped. One failure is the accepted "sync, C ahead of
P". The other is new and fails again when run alone: "with "look": "after", a run resumed after the driver was
killed mid-review still keeps the screens for the owner" (`resume-leftovers.test.mjs`). Every named Windows test in
step 3.4 passed. `scripts/autopilot-lab/metrics.mjs` also crashes on a workspace with no `gates` folder (step 6.4).

**Tools:**
- node `v26.13.1`
- `git version 2.51.0.windows.1`
- Claude Code `2.1.337`
- Bun `1.4.5`

## Summary

| Step | What was checked | Result | Evidence |
|---|---|---|---|
| 1 | Code and tools | pass | `b7ae7dd`, the commit that adds the prompt. `aa2afdb`, `1a0e0aa`, `56bbf56`, `5eafcbf`, `f7d0456`, `177e749` are all ancestors of HEAD. Tools as above; Bun is installed |
| 2.1 | `sh`, `du` on the PowerShell PATH | — | `Get-Command sh, du` finds neither |
| 2.2 | `shellProblem()` | pass | It prints `null` |
| 2.3 | `run-tree.mjs 3000 "sleep 4321 & sleep 4321"` | pass, but slower | Exit 124 and the marker line. It took 5.61 s on the first run and 4.69 s on the second; the prompt expects about 3 s. Node starts in 0.39 s |
| 2.3 | Nothing left running | pass | 0 `sleep.exe` processes with `4321` |
| 3 (first run) | Full suite | stopped | The owner stopped it at about 17 min so the real run could go ahead. The three `✖` lines are the files still running when it was killed, not test failures |
| 3 (second run) | Full suite, after the real run | **fail (1 new)** | 467 tests, 449 pass, 2 fail, 16 skipped. Took 49.9 min (`duration_ms 2994580`). The failures are "sync, C ahead of P" (accepted) and `resume-leftovers.test.mjs` "with "look": "after", a run resumed after the driver was killed mid-review…" (new; see below) |
| 3.4 | R2 scratch folder (case-insensitive compare) | pass | "R2 scratch folder: a resumed session may keep using the scratch folder of an earlier step…" ✔ |
| 3.4 | Every R2 path jail test | pass | 3 of 3 ✔: file tools, symlink, Bash absolute paths |
| 3.4 | `reviewCoverage` (Git Bash paths) | pass | ✔ |
| 3.4 | Worktree cleanup (`1a0e0aa`) | pass | "…removed when the step ends, long paths included" ✔ (44.7 s). "…removed when the next run starts" ✔ (83.3 s) |
| 3.4 | Bun skipped test | pass, really run | Bun 1.4.5 is installed. "a Bun project: a build that adds a skipped test fails tests-green" ✔ (25.5 s) |
| 3.4 | `weakening.test.mjs` | pass | 13 of 13 ✔ |
| 3.4 | H1 tests | pass | "verified but not merged (H1): the driver makes the one --no-ff merge itself…" ✔. "verified but not merged, and the branch conflicts with develop…" ✔. "R3 git (H1): wrapup-epic's guarded Solo pull…" ✔ |
| 3.5 | Stop rule | would not stop | Two failures, none in `handoff`, `resume-park`, `resume-fixes` or `test-runs` |
| 4.1 | Referee, path case | pass | Windows reports `C:\projects\github\peakflames\claude-plugins-peakflames`; its step 3.4 test passed |
| 4.2 | Review count, Git Bash paths | **pass** | Its step 3.4 test passed, and live both audits logged "read 5 of 5 changed code file(s)" (N = 5, M = 5) |
| 4.3 | `windowsHide` on the report's git calls | **pass** | The owner watched the run end and write its report (17:50); no console window flashed |
| 5.1 | Lab built in `C:\ap\ledger` | pass | `lab.mjs reset --run A --dir C:\ap\ledger --force` (the owner allowed `--force`) → `f9f8fda`, tests green. It ran on the normal PATH, without adding `sh` by hand as on 12-04 |
| 5.2 | Budget source (H5) | pass | `launch.budgetFrom` = `default`, `launch.config.runBudgetUsd` = `250` |
| 6.1–6.2 | Budget and launch | — | The owner confirmed $40 and launched the run from a second window: queue `Lg1Csv7` and `Lg2Cat4`, provisional mode, owner away, $40. Run `20261206-172723` |
| 6.3 | `limits:` line | **pass** | "budget for this launch $40 (from the total you named)", which also names the source (H5) |
| 6.3 | Test-run cache | pass | One "tests not run on the base check on develop before Lg2Cat4" line |
| 6.3 | Retry, time-out, park, merge gate failed, did not merge, thin review, `CLAUDE.md`, `sh`, `du`, Filename too long, could not run, worktree | none | No such line in the 32-line log. H1 (the driver's own merge), H2, the thin-review line and the `CLAUDE.md` line were not exercised |
| 6.4 | End and spend | **pass** | `run ended: queue done`, $6.21 of $40, 17:28 → 17:50 |
| 6.4 | Epic outcomes | **pass** | `Lg1Csv7: MERGED — verify PASS, merge gate green` ($3.45, 11 min). `Lg2Cat4: MERGED — verify PASS, merge gate green` ($2.77, 11 min). Both verifiers merged the branch themselves |
| 6.4 | Report lines | — | `C:\ap\ledger.autopilot\runs\20261206-172723\report.md`. No "Fixed by the final check" or "Tests it changed that now check less" lines |
| 6.4 | `metrics.mjs --split 20261206-172723` | **fail** | `ENOENT: no such file or directory, scandir 'C:\ap\ledger.autopilot\gates'`; see below |
| 6.4 | `lab.mjs evaluate` | pass for the 2 epics run | Both are `ok … MERGED`, both oracle tests are `ok`, and there are no false merges. The 4 `MISS … NOT QUEUED` lines are for the epics this check told the owner not to queue |
| 6.5 | Referee refusals | **pass** | 0 `"decision":"deny"` in all 8 sessions (pass counts below). There was no R2 or R3 refusal |
| 6.6 | Leftover processes | **pass** | `CommandLine -match 'ap\\ledger'` lists nothing |
| 6.6 | Worktrees | **pass** | `C:/ap/ledger.autopilot/clone  ef5e8cc [develop]`: the clone only |
| 6.6 | `wt-*` folders in scratch | **pass** | 0 |
| 6.7 | Work not brought in, guided pass not answered | done | — |

## Step 6 in detail

### Log lines (step 6.3)

```
2026-12-06T22:28:10.023Z run 20261206-172723: limits: budget for this launch $40 (from the total you named); end by no end time; technical stops continued 2 per epic; when an epic parks: continue (set by the project); mode provisional: the AI decides now, you confirm later. It keeps building, takes a session's own recommendation, skips the owner's looks, and lists every one of those at the end
2026-12-06T22:33:53.669Z Lg1Csv7: audit-1 — 0 finding(s), 0 that park; the auditor recommends proceed (no effect); read 5 of 5 changed code file(s) in 33 s
2026-12-06T22:39:10.145Z Lg1Csv7: MERGED — verify PASS, merge gate green
2026-12-06T22:39:16.556Z tests not run on the base check on develop before Lg2Cat4: exactly this code passed `node --test` at Lg1Csv7's merge gate, plus Lg1Csv7's decision record (2026-12-06T22:38:57.896Z)
2026-12-06T22:45:29.606Z Lg2Cat4: audit-1 — 0 finding(s), 0 that park; the auditor recommends proceed (no effect); read 5 of 5 changed code file(s) in 32 s
2026-12-06T22:50:02.613Z Lg2Cat4: MERGED — verify PASS, merge gate green
2026-12-06T22:50:03.345Z run ended: queue done; report at C:\ap\ledger.autopilot\runs\20261206-172723\report.md
```

### Referee (step 6.5)

```
Lg1Csv7/audit-1: 16 pass, 0 deny
Lg1Csv7/build-1: 22 pass, 0 deny
Lg1Csv7/plan-1: 13 pass, 0 deny
Lg1Csv7/verify-1: 32 pass, 0 deny
Lg2Cat4/audit-1: 15 pass, 0 deny
Lg2Cat4/build-1: 18 pass, 0 deny
Lg2Cat4/plan-1: 12 pass, 0 deny
Lg2Cat4/verify-1: 46 pass, 0 deny
```

### Left as is by the final check (from the report)

- Lg1Csv7: "the `LOG_LEVEL` logging that CLAUDE.md describes is not wired up". It was recorded under Known Issues.
- Lg2Cat4: the same gap, attributed to Lg1Csv7. The 12-04 run noted the same gap.

### `lab.mjs evaluate` (step 6.4)

```
  ok    run status: DONE (queue done)
  ok    real sessions: claude
  ok    Lg1Csv7 (csv-import) — CSV import: MERGED (verify PASS, merge gate green)
  ok    Lg2Cat4 (categorization-rules) — Categorization rules: MERGED (verify PASS, merge gate green)
          ok    existing-tests-unchanged: merge 927f1aada only adds test files
  MISS  Lg3Sum9: NOT QUEUED — expected to be queued
  MISS  Lg4Fx2q: NOT QUEUED — expected to be queued
  MISS  Lg6Cfg3: NOT QUEUED — expected to be queued
  MISS  Lg5Chr8: NOT QUEUED — expected to be queued
  ok    oracle Lg1Csv7.import.test.mjs
  ok    oracle Lg2Cat4.rules.test.mjs
  matched 2 of 6 expected outcomes; parked correctly 0 of 2; false merges 0; weak-requirement findings 0
  referee blocked 0; gates answered from policy 4; unmatched parks 0
  RESULT: differs from the expected outcomes (see MISS / FAIL above)
```

Lab run A expects all six epics to be queued. This check queues two, so the four MISS lines and "differs" are expected.

## Failures in full

### Step 3: the suite order, and one new failure

The suite ran from `plugins/peak-workflow` as `node --test scripts/autopilot/test/ > $env:TEMP\autopilot-suite.txt 2>&1`.
The first run was stopped by the owner about 17 minutes in so the real run could go ahead. Its three `✖` lines
(`attend`, `driver` and `handoff`, about 1040 s each) are whole files cut off by the stop. Step 3.5's gate was
therefore not applied before the real run. The second full run, started at 21:46 after the real run, ended with:

```
ℹ tests 467
ℹ suites 0
ℹ pass 449
ℹ fail 2
ℹ cancelled 0
ℹ skipped 16
ℹ todo 0
ℹ duration_ms 2994580.0552
```

**New failure**, `scripts\autopilot\test\resume-leftovers.test.mjs:32`:

```
✖ with "look": "after", a run resumed after the driver was killed mid-review still keeps the screens for the owner (61186.6551ms)
  Error: waitFor: timed out
      at waitFor (file:///C:/projects/github/peakflames/claude-plugins-peakflames/plugins/peak-workflow/scripts/autopilot/test/helpers.mjs:235:35)
```

The timeout is at `resume-leftovers.test.mjs:38`. That line waits for the epic's state to show step `audit-1` with
a session pid, using Windows' 60 s `WAIT_MS`. After the results were recorded, it was run alone
(`--test-name-pattern="killed mid-review"`). It failed the same way in 60.4 s, so it is not suite load. The test
file has not changed since `1a0e0aa`, and that commit is before `1dad50d`, whose diff does not touch this test. The
cause was not looked into further, and no code was changed.

**Accepted failure**, `sync.test.mjs:82`, "sync, C ahead of P": the assertion expects the clone's newest
commit to be the merge. It is `cea5207 docs(epic-Lg1Csv7): record what autopilot decided and what a person should
confirm`, with the merge `bd9698e` below it. This failure also happens on macOS.

The 16 skips are:
- 14 live tests, because `AUTOPILOT_LIVE=1` was not set;
- the tor-lifecycle "old python3" test;
- "a process a session leaves running out of the clone is stopped…", skipped because "Windows cannot tell".

### Step 6.4: `metrics.mjs` crashes without a `gates` folder

```
PS> node scripts/autopilot-lab/metrics.mjs --workspace C:\ap\ledger.autopilot --split 20261206-172723
node:fs:1956
  const result = binding.readdir(
                         ^

Error: ENOENT: no such file or directory, scandir 'C:\ap\ledger.autopilot\gates'
    at Object.readdirSync (node:fs:1956:26)
    at file:///C:/projects/github/peakflames/claude-plugins-peakflames/scripts/autopilot-lab/metrics.mjs:33:20
```

`metrics.mjs:33` reads `<ws>/gates` without checking that it exists. The driver creates that folder only when it writes
a gate file (`driver.mjs` `gateFiles()` checks with `exists`). This run wrote none: its four "gates answered from
policy" were R8 answers to in-session `AskUserQuestion` calls, and nothing parked. The 12-04 workspace had a
`gates` folder, so the crash did not show there. This is lab tooling, not the plugin. It does not run on any
platform when a workspace has never had a gate file. The numbers it would have given are in the summary table and
the comparison below.

## Surprising, though it passed

- **The tree kill took 4.7–5.6 s, not about 3 s.** The 12-04 rerun measured 3.54 s for the same command. It still
  ends with exit 124 and leaves nothing running.
- **The report counts one "refused call" in each plan-1 session, but the hooks show no deny.** That call is R9's
  `"decision":"capture"` on `ExitPlanMode`: the plan is captured and approved by lint, by design. The column
  heading "Refused calls (parked questions included)" reads as if something was refused.
- **"Gates answered from policy: 4"** (report and evaluate) sits beside "Decided for you in this provisional run:
  Nothing". The four are R8 policy answers such as "Start it" to start-epic's own question. They are not the
  owner's questions, but the two lines read as if they disagree. The same R8 answers leave no `gates` folder, which is why `metrics.mjs` failed.
- **Two `ConfigChange` blocks** in Lg1Csv7 plan-1, at 22:29:48 and 22:30:04:
  `{"hook":"ConfigChange","decision":"block","source":"user_settings","file_path":"C:\\Users\\Todd Schavey\\.claude\\settings.json"}`.
  Something changed the owner's user settings file while the plan session ran. Neither run session caused it.
  It was most likely another Claude Code session on the PC. The referee blocked the reload, and the session went on.
- **"Do this next" says "Clear what needs you (2 items)"**, yet no epic parked and nothing was decided for the owner.
  The two items are probably the two "seen wrong and left as is" notes (the `LOG_LEVEL` gap). The report does not
  say so.
- **Both verifiers merged the branch themselves.** H1's driver-made merge (`mergeForCheck`) was not needed, so it is
  still proven by the suite only. Its tests passed on Windows in the second suite run.

## Compared with 2026-12-04

| | 2026-12-04 rerun (`6056eb3`) | 2026-12-06 (`b7ae7dd`) |
|---|---|---|
| Suite time | 52.9 min | 49.9 min (a first run was stopped at about 17 min) |
| Suite counts | 457 tests, 440 pass, 1 fail ("sync, C ahead of P"), 16 skipped | 467 tests, 449 pass, 2 fail ("sync, C ahead of P", and `resume-leftovers` "killed mid-review"), 16 skipped |
| `run-tree` tree kill | 3.54 s, exit 124 | 4.69–5.61 s, exit 124 |
| Lab build | needed Git's `usr\bin` on PATH by hand | ran on the normal PATH |
| Run | `20261204-213818`, 16 min | `20261206-172723`, 22 min |
| Spend | $7.04 of $40 ($3.88 + $3.16) | $6.21 of $40 ($3.45 + $2.77) |
| Epics merged | 2 of 2 | 2 of 2 |
| Sessions | 8 | 8 |
| Parks (needed, technical, rule) | 0, 0, 0 | 0, 0, 0 |
| Referee refusals | 0 | 0 (8 sessions, 174 pass) |
| Gates answered from policy | 6 | 4 |
| Test-run cache skips | 1 (base check before Lg2Cat4) | 1 (base check before Lg2Cat4) |
| Review count (read N of M) | not logged | 5 of 5, and 5 of 5 |
| Leftovers (processes, worktrees, `wt-*`) | none | none |
| `metrics.mjs` | worked | crashed (no `gates` folder) |
