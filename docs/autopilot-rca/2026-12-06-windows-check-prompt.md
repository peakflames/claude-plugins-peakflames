# Windows check of the trusted agent model (prompt for a Claude Code session on the PC)

Paste everything below the line into a Claude Code session started in this repository on the Windows PC
(`claude` in the repository folder, from PowerShell). It replaces `2026-12-04-windows-check-prompt.md`,
which checked `6056eb3`. Since then, 23 commits have been made and tested on macOS only. This prompt
checks them on Windows: the test suite, the Windows fixes by hand, and a short real run on the lab project.

---

You are checking the peak-workflow autopilot on Windows before alpha testers use it. The last Windows check
(2026-12-04, at `6056eb3`) passed: see `docs/autopilot-rca/2026-12-04-windows-check-rerun-results.md`. Since
then the branch has changed a lot, and only on macOS:
- the **trusted agent model**: the final check's own fixes merge and are listed, never refused; a thin
  review is a line in the report; any `CLAUDE.md` change is in scope (`56bbf56`, `4ccd7bc`, `3e18ba6`);
- **H1**: the verifier's guarded pull is let through, and the driver merges a passed final check itself
  (`5eafcbf`);
- **H2 and H5**: a refused merge names its checks; the launch and relaunch name where the budget comes
  from (`6864502`, `f7d0456`);
- **three Windows fixes** never run on Windows (`aa2afdb`), worktree cleanup with long paths (`1a0e0aa`),
  the skipped-test reader (`2fd16b6`), and the platform-guard listing (`177e749`).

Background: `docs/autopilot-rca/2026-12-03-combined.md`, sections "Progress since this analysis", "Trusted
agent model, 2026-12-06" and "The trusted agent model, checked live". Read those three first.

**Rules for this session**
- Report what happened, with the exact output. Do not explain a failure away, and do not change any code
  to make something pass. A failure is a finding: write it down and go on where you can.
- Never push. Never touch any repository other than this one and the lab folder below.
- Real spend happens only in step 6, and only after I confirm the budget.
- Use the PowerShell PATH as it is. Do **not** add Git's `usr\bin` to PATH yourself.
- Work from this repository's normal folder, never a copy under `%TEMP%`: the referee lets sessions write
  in temp folders, so a check run from there passes or fails for the wrong reason.

## 1. The code

1. `git fetch origin`, then `git checkout feature/peak-workflow-autopilot-poc` and `git pull --ff-only`.
2. Record `git log --oneline -1`. It must be at or after the commit that adds this file. These must all be
   in `git log`: `aa2afdb`, `1a0e0aa`, `56bbf56`, `5eafcbf`, `f7d0456`, `177e749`. If one is missing, stop
   and tell me.
3. Record `node --version` (22 or newer), `git --version`, `claude --version`, and `bun --version` (say if
   Bun is not installed: one suite test needs it and is skipped without it).

## 2. Causes 10 and 13, still fixed (a quick regression check)

Both were proven on 2026-12-04. Check that nothing since broke them.
1. `Get-Command sh, du -ErrorAction SilentlyContinue`: record what it finds.
2. `node -e "import('./plugins/peak-workflow/scripts/autopilot/driver.mjs').then(m => console.log(m.shellProblem()))"`
   must print `null`.
3. From the repository root: `node plugins/peak-workflow/scripts/autopilot/run-tree.mjs 3000 "sleep 4321 & sleep 4321"`
   must end after about 3 seconds with exit code 124 and the line
   `[autopilot: the command ran past its time limit; its whole process tree was stopped]`. Then
   `Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'sleep.exe' -and $_.CommandLine -match '4321' }`
   must list nothing. If it lists anything, record it, stop those processes with
   `Stop-Process -Id <pid> -Force`, and record a failure.

## 3. The full test suite (about 55 minutes)

1. From `plugins/peak-workflow`, run `node --test scripts/autopilot/test/ > $env:TEMP\autopilot-suite.txt 2>&1`.
   Do not run single files first, and do not re-run failures before recording them.
2. Record the `ℹ tests / pass / fail / skipped` lines, the time it took, and every `✖` test name. On macOS at
   `e9a2381`: 467 tests, 1 failure.
3. The one accepted failure is "sync, C ahead of P", which fails on macOS too. For every other failure, copy
   its assertion message and the first stack line into the results.
4. Record the result of each of these tests by name. Each one covers a change that matters most on Windows:
   - `hooks.test.mjs`: "R2 scratch folder: a resumed session may keep using the scratch folder of …" (the
     case-insensitive path compare, `aa2afdb`), and every "R2 path jail" test.
   - `audit.test.mjs`: "reviewCoverage: the changed code files the reviewer read, from its referee …" (a Git
     Bash path such as `/c/…` read as the same file, `aa2afdb`).
   - "a worktree a session makes in its scratch folder is removed when the step ends, long paths included",
     and "a worktree left registered under an earlier run's folder is removed when the next run starts"
     (`1a0e0aa`; the first makes a path over 260 characters).
   - "a Bun project: a build that adds a skipped test fails tests-green" (skipped without Bun: say so).
   - `weakening.test.mjs`: all of it (`177e749`).
   - `driver.test.mjs`: "verified but not merged (H1): the driver makes the one --no-ff merge itself …" and
     "verified but not merged, and the branch conflicts with develop: …"; `hooks.test.mjs`: "R3 git (H1):
     wrapup-epic's guarded Solo pull on the integration line is allowed for the verifier; …".
5. If more than three tests fail, or any test in `handoff.test.mjs`, `resume-park.test.mjs`,
   `resume-fixes.test.mjs` or `test-runs.test.mjs` fails, stop after step 3 and write the results (step 7).
   The real run would not be worth its cost.

## 4. The three Windows fixes, by hand (`aa2afdb`)

The suite checks two of them. These checks look at them on this machine.
1. **Referee, path case.** Find the case of this repository's path as Windows reports it
   (`(Get-Item .).FullName`). The fix makes the referee compare scratch-folder paths without regard to case.
   Record that the step 3.4 test passed. There is nothing more to do by hand.
2. **Review count, Git Bash paths.** Record that the step 3.4 test passed. In step 6, read each audit's log
   line "read N of M changed code file(s)" and record N and M: N must not be 0 when the review plainly
   opened files.
3. **`windowsHide` on the report's git calls.** It has no test. In step 6, watch the desktop when the run
   ends and writes its report: no console window may flash open. Record what you saw.

## 5. Where the run budget comes from (H5), before any spend

1. Build the lab project in a short path (Windows path length):
   `node scripts/autopilot-lab/lab.mjs reset --run A --dir C:\ap\ledger`
   If `C:\ap\ledger` exists from an earlier check, ask me before using `--force`.
2. Run `node plugins/peak-workflow/scripts/autopilot/driver.mjs preflight --project C:\ap\ledger --json`
   and record `launch.budgetFrom` and `launch.config.runBudgetUsd`. A freshly reset lab project has no
   budget of its own, so expect `default` and `250`. Anything else: record where it came from.

## 6. A short real run on the lab project (real spend; ask me first)

1. Ask me to confirm a budget of **$40** for this run. Do not continue without my yes.
2. Tell me to open a **second** PowerShell window and run:
   `cd C:\ap\ledger; claude --plugin-dir <this repository>\plugins\peak-workflow`, then
   `/peak-workflow:autopilot`. My launch answers will be:
   - queue only `Lg1Csv7` and `Lg2Cat4`;
   - provisional mode;
   - I will be away;
   - budget $40.
   The run is mine. This session only watches it.
3. While it runs, check every few minutes (not more often) with
   `node plugins/peak-workflow/scripts/autopilot/driver.mjs status --project C:\ap\ledger`.
   Read `C:\ap\ledger.autopilot\runs\<run>\autopilot.log` and record each of these lines:
   - the `limits:` line at the start: it must say `budget for this launch $40`;
   - "tests not run on …" (the test-run cache);
   - "running it once more" (a retry);
   - "timed out";
   - any park, and any "merge gate failed (…)" line, whole (H2: it must name its checks);
   - "did not merge; autopilot merged … itself and checks that merge" (H1: the driver's own merge, then
     the merge gate);
   - "was a thin review" (it must go on to the final check, never run the review again);
   - "changed CLAUDE.md" (it must say "listed for the owner to read", never park);
   - any line naming `sh`, `du`, "Filename too long", "could not run" or "worktree".
4. When the run ends (or after 90 minutes, whichever comes first; if it is still running, tell me so I can
   stop it from the second window), record:
   - the end reason and the spend;
   - each epic's outcome, and for each its log line `MERGED — …`;
   - the report path, and from the report any "Fixed by the final check" or "Tests it changed that now
     check less" lines, whole;
   - `node scripts/autopilot-lab/metrics.mjs --workspace C:\ap\ledger.autopilot --split <the run's name>`,
     its "Totals" and "Runs after the split" tables;
   - `node scripts/autopilot-lab/lab.mjs evaluate --run A --dir C:\ap\ledger --run-name <the run's name>`,
     its verdict for each epic.
5. Count the referee's refusals in every session of the run:
   ```powershell
   Get-ChildItem C:\ap\ledger.autopilot\runs\<run>\epics\*\*\hooks.jsonl | ForEach-Object {
     $deny = (Select-String -Path $_ -Pattern '"decision":"deny"').Count
     $pass = (Select-String -Path $_ -Pattern '"decision":"pass"').Count
     "$($_.Directory.Parent.Name)/$($_.Directory.Name): $pass pass, $deny deny" }
   ```
   For each refusal, record its rule and the first 160 characters of its reason
   (`Select-String -Path <file> -Pattern '"decision":"deny"'`). An R7 (test integrity) refusal the builder
   recovers from is expected. Any R2 refusal of a path inside `C:\ap\ledger.autopilot\clone`, or an R3
   refusal in a `verify-*` session, is a failure.
6. After the run, check for leftovers:
   - `Get-CimInstance Win32_Process | Where-Object CommandLine -match 'ap\\ledger'` must list no `node`,
     `bun`, `sh` or `claude` process. Record any that remain; do not kill them yourself.
   - `git -C C:\ap\ledger.autopilot\clone worktree list` must show only the clone itself.
   - `Get-ChildItem C:\ap\ledger.autopilot\runs\<run>\epics\*\*\scratch -Directory -Recurse -Depth 1 | Where-Object Name -like 'wt-*'`
     must list nothing (`1a0e0aa`).
7. Do not bring the work into the lab project, and do not answer the closing screen's guided pass: that
   is not part of this check.

## 7. Results

Write `docs/autopilot-rca/2026-12-06-windows-check-results.md` with:
- the commit checked, and the tools from step 1;
- one table: step, what was checked, pass or fail, evidence (a short quote, a path, a number);
- every failure in full, with its output;
- anything surprising, even if it passed;
- a last section, "Compared with 2026-12-04": the suite's time and counts, the run's time, spend, parks
  and refusals, side by side with the rerun results.

Commit it on this branch as
`docs(autopilot): Windows check results for the trusted agent model`, ending with the commit trailer lines
your system instructions give. Do not push: tell me it is committed and give me the summary table.
