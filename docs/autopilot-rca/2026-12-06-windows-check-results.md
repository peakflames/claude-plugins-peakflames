# Windows check of the trusted agent model — results

Done on 2026-12-06 on the owner's Windows PC, following `2026-12-06-windows-check-prompt.md`. The branch was
`feature/peak-workflow-autopilot-poc` at `b7ae7dd` ("Windows check prompt for the trusted agent model").

**Verdict:** the real run on Windows ended clean:
- 2 of 2 epics merged in 22 min for $6.21 of $40.
- There were no parks, no retries, no time-outs, and no referee refusals in any of the 8 sessions.
- No `sh`/`du` failures, no leftover processes, and no leftover worktrees.

The full suite (step 3) was **not completed**: the owner stopped it about 17 minutes in, so the step 3.4 tests
were not recorded. One failure was found: `scripts/autopilot-lab/metrics.mjs` crashes on a workspace with no `gates`
folder (step 6.4).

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
| 3 | Full suite | **not completed** | The owner stopped it at about 17 min. Before the stop, 160 `✔` lines. The three `✖` lines are the files still running when it was killed (`attend`, `driver` and `handoff`, about 1040 s each), not test failures. No `node --test` process was left behind |
| 3.4 | Named Windows tests | not recorded | The suite was stopped before its results |
| 4.1 | Referee, path case | not recorded | Windows reports `C:\projects\github\peakflames\claude-plugins-peakflames`. Its test is in the suite that was stopped |
| 4.2 | Review count, Git Bash paths | **pass (live)** | Both audits: "read 5 of 5 changed code file(s)", N = 5, M = 5. The test is in the stopped suite |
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

### Step 3: the suite was not completed

The suite ran from `plugins/peak-workflow` as `node --test scripts/autopilot/test/ > $env:TEMP\autopilot-suite.txt 2>&1`.
The owner stopped it about 17 minutes in so the real run could go ahead. The partial output has 179 lines,
including 160 `✔` lines. The three `✖` lines are whole files cut off by the stop:

```
✖ scripts\autopilot\test\attend.test.mjs (1040236.7058ms)
✖ scripts\autopilot\test\driver.test.mjs (1040212.7456ms)
✖ scripts\autopilot\test\handoff.test.mjs (1040203.5701ms)
```

Step 3.5's gate (stop before the real run on more than three failures or a failure in the key files) was
therefore not applied: the owner chose to go on. The tests for `aa2afdb`, `1a0e0aa`, `2fd16b6`, `177e749` and
H1 still need a full suite run on Windows.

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
  still proven by the suite only, and the suite was not completed here.

## Compared with 2026-12-04

| | 2026-12-04 rerun (`6056eb3`) | 2026-12-06 (`b7ae7dd`) |
|---|---|---|
| Suite time | 52.9 min | stopped by the owner at about 17 min |
| Suite counts | 457 tests, 440 pass, 1 fail ("sync, C ahead of P"), 16 skipped | not completed (160 `✔` before the stop) |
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
