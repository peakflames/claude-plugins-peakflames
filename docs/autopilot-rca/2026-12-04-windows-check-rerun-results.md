# Windows check of the autopilot fixes — rerun after the cause-13 fix

This rerun was done on 2026-12-04 on the owner's Windows PC. It followed `2026-12-04-windows-check-prompt.md` (step 4.3's
query was corrected in `6056eb3`). The branch was `feature/peak-workflow-autopilot-poc` at `6056eb3` ("a timed-out
command's Git Bash jobs are stopped on Windows"). The first check, `2026-12-04-windows-check-results.md`,
failed step 4 and skipped step 5.

**Verdict:** causes 10 and 13 are fixed on Windows. Step 5 is the first real run on Windows since the fixes, and it
ended clean:
- 2 of 2 epics merged in 16 min for $7.04.
- No parks and no repeated sessions.
- No `sh`/`du` failures and no leftover processes or worktrees.

One script outside the plugin, `scripts/autopilot-lab/lab.mjs`, still needs `sh` on PATH. The suite still takes 53 min.

## Summary

| Step | What was checked | Result | Evidence |
|---|---|---|---|
| 1 | Code and tools | pass | `6056eb3`, which includes `5804a05`. node `v26.13.1`, `git version 2.51.0.windows.1`, Claude Code `2.1.337`. Python under Git's `sh`: `py -3` → 3.15.2 |
| 2.1 | `sh`, `du` on the PowerShell PATH | — | Neither is found. The only Git folder on PATH is `C:\Program Files\Git\cmd` |
| 2.2–2.3 | `shellProblem()` | **pass, fix exercised** | It prints `null` |
| 3 | Full suite, on exactly `6056eb3` | pass (1 accepted failure) | 457 tests, 440 pass, 1 fail ("sync, C ahead of P"), 16 skipped. Took 52.9 min |
| 3 | Cause-13 tests in `test-runs.test.mjs` | pass, and now real | `test-runs` 9/9. The check is a PowerShell process list, which throws if it cannot list processes, so it no longer passes on a `pgrep` miss. Run against the old `run-tree.mjs`, both cause-13 tests failed |
| 4.1–4.2 | `run-tree.mjs 3000 "sleep 4321 & sleep 4321"` | **pass** | Exit 124 and the marker, at 3.54 s |
| 4 (extra) | The same command, run as the driver runs it (piped output) | **pass** | Pipes close at about 5.0 s. The first check never saw them close in 90 s |
| 4.3 | Nothing left running (`Name -eq 'sleep.exe'`, `-match '4321'`) | **pass** | 0 processes |
| 5.1 | Lab built in `C:\ap\ledger` | pass, with a finding | `lab.mjs reset --run A --dir C:\ap\ledger --force` → `f9f8fda`, tests green. On a normal PATH it fails first; see below |
| 5.2–5.3 | Budget and launch | — | The owner confirmed $40. The run was launched by a second session (`ledger-69`) with the owner's answers: queue `Lg1Csv7`, `Lg2Cat4`; provisional; away; $40 |
| 5.4 | Log lines to record | pass | One "tests not run on" line (the cache, below). No "running it once more", "timed out", park, `sh`, `du`, "Filename too long" or "could not run" line |
| 5.5 | End, spend, outcomes | **pass** | `run ended: queue done`, $7.04 of $40, 21:38 → 21:54. `Lg1Csv7` MERGED ($3.88, 8 min). `Lg2Cat4` MERGED ($3.16, 8 min) |
| 5.5 | Report | — | `C:\ap\ledger.autopilot\runs\20261204-213818\report.md` |
| 5.5 | `metrics.mjs --split 20261204-213818` | pass | 2 merged. Parks, needed, technical, rule and wasted stops: all 0. Friction per epic 0, 0.3 session-hours, $7.04 |
| 5.6 | Leftover processes | **pass** | Nothing from the run is left: no `node`, `bun`, `sh`, `claude` or `sleep` |
| 5.6 | Worktrees | **pass** | `C:/ap/ledger.autopilot/clone  8618e4b [develop]`: the clone only |
| 5 (extra) | Bringing the work into the project | **pass** | Done by `ledger-69` on my word, using the closing screen's flow: fetch into `autopilot/develop`, then `merge --ff-only` "Updating f9f8fda..8618e4b / Fast-forward" (23 files), then the branch is deleted. Status afterwards is clean, the branches are `develop` and `main` only, and nothing was pushed |

## Step 5 in detail

### Log lines (step 5.4)

```
2026-12-05T02:46:24.588Z tests not run on the base check on develop before Lg2Cat4: exactly this code passed `node --test` at Lg1Csv7's merge gate, plus Lg1Csv7's decision record (2026-12-05T02:46:21.207Z)
```

There were no other matches. Both audits ended "0 that park":
- `Lg1Csv7`: 0 findings.
- `Lg2Cat4`: 1 low finding.

Six gates were answered from policy. Both plans were approved by lint, not by a person, as provisional mode intends.

### Metrics (step 5.5)

```
## Totals by period
period  mergedEpics  parks  needed  technical  rule  frictionPerEpic  wasted  wastedPerEpic  sessionH  checkH  personWaitH  cost
before  0            0      0       0          0     NaN              0       NaN            0         0       0            0
after   2            0      0       0          0     0                0       0              0.3       0       0            7.04

## Runs after the split
run              epics            sessions  needed  technical  rule  wasted  merged           min   cost  end
20261204-213818  Lg1Csv7,Lg2Cat4  8         0       0          0     0       Lg1Csv7,Lg2Cat4  15.7  7.04  DONE: queue done
```

There is nothing in "before" because the lab workspace was new.

Compared with run `210955`, on the Mac with the pilot-light project:
- **Both runs:** 2 epics, 0 parks, 0 friction, and one base check skipped by the test-run cache.
- **Cost:** about $14 per epic there and $3.50 here. The lab epics are much smaller, so this is not a like-for-like cost comparison.
- **Windows:** this is the first run on Windows to end like that. The Windows run in the combined RCA had six cause-13 incidents and the `sh`/`du` failures.

### Decided for the owner (provisional)

The run took "Leave as is" on two defect gates:
- `Lg1Csv7-1`: `ledger.json.tmp` is left behind if the rename fails (`src/store.js:44-45`).
- `Lg2Cat4-1`: "Categorized 1 transactions" (`src/categorize.js:74`).

The final check also noted on both epics that a CLAUDE.md logging convention is not implemented. That gap was already there.

### Processes (step 5.6)

`CommandLine -like '*ap?ledger*'` matched only this session's own Bash shells, whose command text contains the
path. Other processes running at the time do not belong to the run:
- **Started 21:53:26, during the run:** a `claude.exe` (31976), launched from `pwsh` with `--plugin-dir`, with a `bunx shadcn mcp` child (27260). Its parent is a PowerShell window, not the driver, so the run did not start it.
- **`ledger-69`:** `claude.exe` 35892, started 21:33.
- **Desktop app:** Claude Desktop helper processes.

The driver (pid 31584) exited at 21:54.

## Failures in full

None in the steps as written.

### Finding: `lab.mjs` needs `sh` on PATH (step 5.1)

On the normal PowerShell PATH:

```
PS> node scripts/autopilot-lab/lab.mjs reset --run A --dir C:\ap\ledger --force
tor-lifecycle format exited 1:
```

The message has no detail. `scripts/autopilot-lab/lab.mjs` spawns a bare `sh` (`sh('sh', [tl, ...args], …)`), the same
root cause 10 as the driver had. Only the driver and `run-tree.mjs` call `addGitBash()`. The lab was built by
putting Git's `usr\bin` on PATH for that one command. This affects the lab tooling, not alpha testers. The likely
fix is to call `addGitBash()` from `run-tree.mjs` at the top of `lab.mjs`, with a `scripts/CHANGELOG.md` entry.

## Surprising, though it passed

- **The suite still takes 52.9 min**, the same as before the fix, against the 32 min the prompt expects. The
  cause-13 stall explained only about 2 min of it. The rest has not been looked into.
- **`claude.exe` processes from earlier today, and three `electron.exe` from pilot-light dated 2 December, are still running.** The
  `electron.exe` processes are probably cause-13 leftovers from the earlier Windows runs, before the fix. They were left alone because they are outside
  this check's scope.
- **The prompt's leftover query fails when run from Git Bash:** `-match 'ap\\ledger'` reaches PowerShell as
  `ap\ledger` ("Unrecognized escape sequence \l"). Typed in PowerShell, as the prompt says, it is fine. This rerun used
  `-like '*ap?ledger*'`.
- **The run took 16 minutes** of the 90 allowed. Each epic took about 8 min from the start of planning to the merge.
