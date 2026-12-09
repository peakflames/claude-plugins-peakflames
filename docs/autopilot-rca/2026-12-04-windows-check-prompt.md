# Windows check of the autopilot fixes (prompt for a Claude Code session on the PC)

> **Superseded** by `2026-12-06-windows-check-prompt.md`, which checks the trusted agent model and every
> commit since `6056eb3`. This one is kept as the record of the 2026-12-04 checks.

Paste everything below the line into a Claude Code session started in this repository on the Windows PC
(`claude` in the repository folder, from PowerShell). It checks the branch on Windows before the alpha
testers use it: first the test suite, then a short real run on the lab project.

---

You are checking the peak-workflow autopilot on Windows before alpha testers use it. The fixes were made
and tested on macOS only. Background: `docs/autopilot-rca/2026-12-03-combined.md`, sections "Progress since
this analysis" and "Before the Windows alpha test". Read those two sections first.

**Rules for this session**
- Report what happened, with the exact output. Do not explain a failure away, and do not change any code
  to make something pass. A failure is a finding: write it down and go on where you can.
- Never push. Never touch any repository other than this one and the lab folder below.
- Real spend happens only in step 5, and only after I confirm the budget.
- Use the PowerShell PATH as it is. Do **not** add Git's `usr\bin` to PATH yourself: step 2 checks that
  the driver finds it on its own.

## 1. The code

1. `git fetch origin`, then `git checkout feature/peak-workflow-autopilot-poc` and
   `git pull --ff-only`.
2. Record `git log --oneline -1`. It must be at or after the commit that adds this file. Commit `5804a05`
   ("Windows finds Git's sh, and a timed-out command stops its whole tree") must be in `git log`.
   If it is not, stop and tell me.
3. Record `node --version` (22 or newer), `git --version`, `claude --version`, and the Python that
   `sh plugins/peak-workflow/scripts/tor-lifecycle format` finds. If `sh` is not found here, say so: that
   is expected, and step 2 is about it.

## 2. Root cause 10: `sh` on a normal PATH

1. In PowerShell, run `Get-Command sh, du -ErrorAction SilentlyContinue` and record what it finds. Run
   `$env:PATH -split ';' | Select-String -Pattern 'Git'` and record that too.
2. Run `node -e "import('./plugins/peak-workflow/scripts/autopilot/driver.mjs').then(m => console.log(m.shellProblem()))"`.
   It must print `null`. The driver puts Git's `usr\bin` on its own PATH when it loads.
3. Record which case this machine is:
   - `sh` was missing in 2.1 and the driver still prints `null`: the fix was exercised.
   - `sh` was already on PATH: the fix was not exercised here.

## 3. The full test suite (about 32 minutes)

1. From `plugins/peak-workflow`, run `node --test scripts/autopilot/test/ > $env:TEMP\autopilot-suite.txt 2>&1`.
   Do not run single files first, and do not re-run failures before recording them.
2. Record the `ℹ tests / pass / fail / skipped` lines and every `✖` test name.
3. The one accepted failure is "sync, C ahead of P", which fails on macOS too. For every other failure,
   copy its assertion message and the first stack line into the results.
4. If more than three tests fail, or any test in `handoff.test.mjs`, `resume-park.test.mjs` or
   `test-runs.test.mjs` fails, stop after step 3 and write the results (step 6). The real run would
   not be worth its cost.

## 4. Root cause 13: a timed-out command leaves nothing running

The suite's test "a test command that runs past its time limit is stopped with everything it started"
covers this, but `pgrep` does not exist on Windows. Check it by hand:

1. In PowerShell, from the repository root:
   `node plugins/peak-workflow/scripts/autopilot/run-tree.mjs 3000 "sleep 4321 & sleep 4321"`
2. It must end after about 3 seconds with exit code 124 and the line
   `[autopilot: the command ran past its time limit; its whole process tree was stopped]`.
3. Then `Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'sleep.exe' -and $_.CommandLine -match '4321' }`
   must list nothing. (Windows shows Git Bash's `sleep 4321` as `"…\sleep.exe" 4321`, so a match on `sleep 4321`
   finds nothing even when they are running: the first check, 2026-12-04, missed them that way.)
   If it lists anything, record it, stop those processes with `Stop-Process -Id <pid> -Force`, and record
   the result as a failure.

## 5. A short real run on the lab project (real spend; ask me first)

1. Build the lab project in a short path (Windows path length):
   `node scripts/autopilot-lab/lab.mjs reset --run A --dir C:\ap\ledger`
   If `C:\ap\ledger` exists from an earlier check, ask me before using `--force`.
2. Ask me to confirm a budget of **$40** for this run. Do not continue without my yes.
3. Tell me to open a **second** PowerShell window and run:
   `cd C:\ap\ledger; claude --plugin-dir <this repository>\plugins\peak-workflow`, then
   `/peak-workflow:autopilot`. My launch answers will be:
   - queue only `Lg1Csv7` and `Lg2Cat4`;
   - provisional mode;
   - I will be away;
   - budget $40.
   The run is mine. This session only watches it.
4. While it runs, check every few minutes (not more often) with
   `node plugins/peak-workflow/scripts/autopilot/driver.mjs status --project C:\ap\ledger`.
   Read `C:\ap\ledger.autopilot\runs\<run>\autopilot.log` for these lines, and record each one:
   - "tests not run on …" (the test-run cache);
   - "running it once more" (a retry);
   - "timed out";
   - any park;
   - any line naming `sh`, `du`, "Filename too long" or "could not run".
5. When the run ends (or after 90 minutes, whichever comes first; if it is still running, tell me so I can
   stop it from the second window), record:
   - the end reason and the spend;
   - each epic's outcome;
   - the report path;
   - `node scripts/autopilot-lab/metrics.mjs --workspace C:\ap\ledger.autopilot --split <the run's name>`,
     its "Totals" and "Runs after the split" tables.
6. After the run, check for leftovers:
   - `Get-CimInstance Win32_Process | Where-Object CommandLine -match 'ap\\ledger'` must list no
     `node`, `bun`, `sh` or `claude` process. Record any that remain; do not kill them yourself.
   - `git -C C:\ap\ledger.autopilot\clone worktree list` must show only the clone itself.

## 6. Results

Write `docs/autopilot-rca/2026-12-04-windows-check-results.md` with:
- one table: step, what was checked, pass or fail, evidence (a short quote, a path, a number);
- every failure in full, with its output;
- anything surprising, even if it passed.

Commit it on this branch as
`docs(autopilot): Windows check results for the alpha fixes`, ending with the commit trailer lines your
system instructions give. Do not push: tell me it is committed and give me the summary table.
