# Windows check of the autopilot fixes — results

Run 2026-12-04 on the owner's Windows PC, following `2026-12-04-windows-check-prompt.md`. Branch
`feature/peak-workflow-autopilot-poc` at `267aa2f`. Step 5 (the real lab run) was **not run**: after step 4
failed, the owner chose to skip it.

**Verdict:** cause 10 is fixed on Windows. **Cause 13 is not:** on a time-out, the command's own children
keep running, and the driver blocks for an extra 60 s waiting on them. The suite's test for cause 13 passes on
Windows without checking anything.

## Summary

| Step | What was checked | Result | Evidence |
|---|---|---|---|
| 1.1 | Fetch, checkout, `pull --ff-only` | pass | "Already up to date." (the branch is on `origin`, so it is pushed) |
| 1.2 | At or after the prompt's commit; `5804a05` in `git log` | pass | `267aa2f docs(autopilot): Windows check prompt…`; `5804a05` present |
| 1.3 | Tool versions | pass | node `v26.13.1`, `git version 2.51.0.windows.1`, Claude Code `2.1.337` |
| 1.3 | Python found by `sh …/tor-lifecycle format` | — (expected) | `sh` is not found in PowerShell. Through Git's `sh.exe` by full path: exit 0, `verdict: new`; the probe settles on `py -3` → Python 3.15.2 (`python3` is not found) |
| 2.1 | `sh`, `du` on PowerShell PATH | — | `Get-Command sh, du` finds nothing. PATH Git entries: `C:\Program Files\Git\cmd` only (plus `GitHub CLI`) |
| 2.2 | `driver.mjs` `shellProblem()` | **pass** | prints `null`; the driver added `C:\Program Files\Git\usr\bin` and `C:\Program Files\Git\bin` |
| 2.3 | Which case | **fix exercised** | `sh` was missing in 2.1 and the driver still prints `null` |
| 3 | Full suite | pass (1 accepted failure) | 455 tests, 438 pass, 1 fail, 16 skipped, 0 cancelled; 52 min, not the expected 32 |
| 3.3 | Failures other than "sync, C ahead of P" | none | — |
| 3.4 | Gate for step 5 | met on paper | but see step 4: the `test-runs.test.mjs` cause-13 test is a false pass on Windows |
| 4.1–4.2 | `run-tree.mjs 3000 "sleep 4321 & sleep 4321"` as written | **fail** | exit 127 in 0.1 s: `spawn sh ENOENT` |
| 4 (extra) | Same, run as the driver runs it (child of a process that loaded `driver.mjs`) | marker right, ending wrong | exit 124 and the marker at 3.17 s, but its pipes never closed (watched for 90 s) |
| 4.3 | Nothing left running | **fail** | the prompt's query (`-match 'sleep 4321'`) lists nothing, but 6 `sleep.exe 4321` (2 per attempt) and 4 `sleep.exe 4768` from the suite were alive; all 10 stopped by hand |
| 5 | Real lab run | **not run** | owner's decision after step 4 |

## Failures in full

### Step 4.1: `run-tree.mjs` run by itself cannot find `sh`

```
PS> node plugins/peak-workflow/scripts/autopilot/run-tree.mjs 3000 "sleep 4321 & sleep 4321"
spawn sh ENOENT
exit: 127  seconds: 0.1
```

`run-tree.mjs` spawns a bare `sh` on Windows. Only `driver.mjs` adds Git's `usr\bin` to PATH (`addGitBash()`, on
load), and `run-tree.mjs` does not import it. Through the driver this works, because the child inherits the
driver's PATH. Run alone, as in this step, it fails. This is a problem for the check itself, not for the driver,
but anything else that calls `run-tree.mjs` directly would fail the same way.

### Step 4.3: a timed-out command's children survive on Windows (cause 13 not fixed)

Run as the driver runs it (scratch script: import `driver.mjs`, then spawn `run-tree.mjs` with the inherited
PATH and piped stdio, and log each event):

```
0.00 run-tree pid 19212
1.51 probe; sleeps: ["19212/15488/node.exe","19464/19212/sh.exe"]
3.17 stderr: "\n[autopilot: the command ran past its time limit; its whole process tree was stopped]\n"
3.18 exit event, code 124; sleeps: []
6.01 probe; sleeps: []
20.00 probe; sleeps: []
45.01 probe; sleeps: []
90.02 giving up at 90 s; sleeps: []
```

`run-tree` exits on time with the right code and marker, but the `close` event (all pipes closed) never comes.
The "sleeps" probe uses the prompt's own pattern and sees nothing. Searching by process name shows why:

```
ProcessId ParentProcessId Name      CreationDate         CommandLine
    20668           18832 sleep.exe 12/4/2026 4:11:42 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4768
    26204           38596 sleep.exe 12/4/2026 4:11:42 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4768
    21548           30028 sleep.exe 12/4/2026 4:12:44 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4768
     5632           18128 sleep.exe 12/4/2026 4:12:44 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4768
    42736           39072 sleep.exe 12/4/2026 4:24:54 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
    21708           38664 sleep.exe 12/4/2026 4:24:54 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
    10212           24668 sleep.exe 12/4/2026 4:27:13 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
    22328           31756 sleep.exe 12/4/2026 4:27:13 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
    29700           33612 sleep.exe 12/4/2026 4:28:31 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
    32360            8128 sleep.exe 12/4/2026 4:28:31 PM "C:\Program Files\Git\usr\bin\sleep.exe" 4321
```

- Every parent PID listed is gone. Git Bash's `sh` starts each background job as a separate Windows process, and
  `taskkill /T /F /PID <sh's pid>` does not reach it.
- The command line is `"…\sleep.exe" 4321`, so `-match 'sleep 4321'` (the prompt's leftover check, steps 4.3
  and 5.6 alike) never matches. The leftover check needs `-match 'sleep\.exe"? 4321'`, or a match on `Name`.
- `4768` is the suite's own cause-13 test (`sleep 4${pid % 1000}`): its leftovers, two pairs started 62 s apart.
- All ten were stopped with `Stop-Process -Id <pid> -Force`, and none remained.

**The driver waits for the orphans.** `projectSh` calls `run-tree.mjs` through `sh(…, { timeout: timeoutMs + 60000 })`,
and the orphans hold its stdout/stderr open, so each timed-out command blocks the driver for about a minute more
than its limit. That matches the suite: "a test command that runs past its time limit…" took **128.8 s** with a
1.8 s limit (`testRunMin: 0.03`). Two runs of the command (the base check and, apparently, its "running it once
more" retry) each waited the 60 s. The run still reports a time-out, because `r.timedOut` is set. In a real run,
a test runner, Electron or dev server started in the background by a timed-out command would keep running, as in
the original cause 13, plus a minute's stall each time.

### The suite's cause-13 test passes on Windows without checking anything

`test/test-runs.test.mjs`:

```js
const left = (spawnSync('pgrep', ['-f', `sleep 4${tag}`], { encoding: 'utf8' }).stdout ?? '').trim();
assert.equal(left, '', 'no process the test command started is still running');
```

Windows has no `pgrep`. `spawnSync` fails with ENOENT, `stdout` is `null`, `?? ''` turns that into `''`, and the
assertion passes while four `sleep.exe 4768` were still running. The suite's "1 failure" therefore hides this one.

## Surprising, though it passed

- **The suite took 52 min**, not the expected 32 (`duration_ms 3118133`). About 2 min of that is the cause-13
  test's stall above. The rest was not investigated.
- **The branch is on `origin`.** `git pull` reported "up to date with 'origin/feature/peak-workflow-autopilot-poc'",
  but the combined RCA says the commits since `eadc0fc` are not pushed.
- **`python3` is not found under Git's `sh`** on this machine. `tor-lifecycle` falls through to `py -3`, which works.
  The test "an old python3 first on PATH does not hide a newer one" is skipped on Windows (`# SKIP`).
- **One Windows-only skip in the suite:** "a process a session leaves running out of the clone is stopped when the
  session ends" (`# Windows cannot tell a process working in the clone by a relative path`). The other 14 skips
  are the `AUTOPILOT_LIVE=1` tests.
- **My first attempt at the extra step-4 check hung for over 120 s.** That was a `node -e` one-liner that used `spawnSync`
  with piped output. Its process list showed no `run-tree` or `sleep`, but that was the pattern miss: its two
  `sleep 4321` (4:24:54) were among the leftovers. It is the same pipe stall, seen from the caller's side.

## What this means for the alpha

Item 1 of "Before the Windows alpha test" is not met: cause 13 needs a Windows fix (stop processes that Git
Bash's `sh` starts, not only its own Windows process tree, and not block on their pipes), and the cause-13 test
needs a Windows process check in place of `pgrep`. Step 5 should be run after that.
