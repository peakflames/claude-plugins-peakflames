#!/usr/bin/env node
// Runs one project command (tests, setup, a quality gate) the way the driver always has, with `sh -c`, and stops the
// whole process tree when it runs too long. Before this, the driver's own timeout killed only `sh`: the test runner,
// Electron, or a dev server it started kept running, and the next session was blamed for them (root cause 13; six
// times on Windows). The driver calls this synchronously and reads its exit code and output as before.
//
//   node run-tree.mjs <timeout ms> <command>
//
// Exit code: the command's own, or TIMEOUT_EXIT with TIMEOUT_MARK on stderr when it was stopped for time.
// Node 22+, no dependencies.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TIMEOUT_EXIT = 124;
export const TIMEOUT_MARK = '[autopilot: the command ran past its time limit; its whole process tree was stopped]';
const WINDOWS = process.platform === 'win32';

/**
 * Where Git for Windows keeps `sh` and the tools project commands use (`du`, `sed`): `usr\\bin` and `bin` under the Git
 * folder that `git --exec-path` (`<git>/mingw64/libexec/git-core`) names. Pure, for the test; null when nothing is there.
 */
export function gitBashDirs(execPath, exists = fs.existsSync) {
  if (!execPath) return null;
  const root = path.win32.resolve(execPath.trim().replace(/\//g, '\\'), '..', '..', '..');
  const dirs = [path.win32.join(root, 'usr', 'bin'), path.win32.join(root, 'bin')].filter((d) => exists(path.win32.join(d, 'sh.exe')));
  return dirs.length ? dirs : null;
}

/**
 * Root cause 10: a normal Windows PATH (Git's `cmd` folder only) has git but not `sh` or `du`, and every project command
 * then failed as if the project were broken. Adds Git's own folders to this process's PATH once, before anything runs;
 * every command it starts inherits them. The driver calls it when it loads; so does this file, so it also works alone.
 */
export function addGitBash() {
  if (!WINDOWS || spawnSync('sh', ['-c', 'exit 0'], { windowsHide: true }).status === 0) return;
  const dirs = gitBashDirs(spawnSync('git', ['--exec-path'], { encoding: 'utf8', windowsHide: true }).stdout);
  if (dirs) process.env.PATH = [...dirs, process.env.PATH ?? ''].join(path.delimiter);
}

/**
 * Git Bash's own process list (`ps -l`): pid, parent pid, group and Windows pid of each process it started. Pure, for
 * the test. A row may start with a status letter (`I`, `S`, `O`); the header and anything else is skipped.
 */
export function parsePs(text) {
  const rows = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const m = /^\s*[A-Z]?\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s/.exec(line);
    if (m) rows.push({ pid: +m[1], ppid: +m[2], pgid: +m[3], winpid: +m[4] });
  }
  return rows;
}

/**
 * The Windows pids of everything a command's `sh` started, from `ps -l` rows: every process in its group (Git Bash pid
 * `leader`, which a non-interactive sh shares with all it starts) and everything those started, whatever group they
 * moved to. Excludes the leader itself. Pure, for the test.
 */
export function groupWinpids(rows, leader) {
  const inTree = new Set([leader]);
  for (const r of rows) if (r.pgid === leader) inTree.add(r.pid);
  for (let grew = true; grew;) {
    grew = false;
    for (const r of rows) if (!inTree.has(r.pid) && inTree.has(r.ppid)) { inTree.add(r.pid); grew = true; }
  }
  return rows.filter((r) => r.pid !== leader && inTree.has(r.pid)).map((r) => r.winpid);
}

const taskkill = (winpids) => winpids.length > 0
  && spawnSync('taskkill', ['/T', '/F', ...winpids.flatMap((p) => ['/PID', String(p)])], { windowsHide: true, stdio: 'ignore' }).status === 0;

/**
 * Stops `pid` and everything it started: its process group on macOS and Linux. On Windows, `taskkill /T` follows
 * Windows' own parent links, and those do not reach what Git Bash's `sh` runs in the background: its fork stand-in
 * exits and leaves the child with no living Windows parent (seen 2026-12-04: `sleep 4321 & sleep 4321` outlived
 * `taskkill /T` and held the driver's pipes for its extra minute). So, given `leader` (the command's `sh` as Git Bash
 * numbers it), this also stops every process `ps -l` puts in its group, each with its own Windows tree, and repeats
 * until none is left: a shell being stopped can still start one more.
 */
export function killTree(pid, leader = null) {
  if (!WINDOWS) { try { process.kill(-pid, 'SIGKILL'); return true; } catch { return false; } }
  let stopped = pid ? taskkill([pid]) : false;
  if (!leader) return stopped;
  for (let round = 0; round < 5; round++) {
    const ps = spawnSync('sh', ['-c', 'exec /usr/bin/ps -l'], { encoding: 'utf8', windowsHide: true });
    const left = groupWinpids(parsePs(ps.stdout), leader);
    if (!left.length) break;
    stopped = taskkill(left) || stopped;
  }
  return stopped;
}

const main = () => {
  const [ms, command] = process.argv.slice(2);
  addGitBash();
  // Windows: the command's `sh` writes its Git Bash pid first, which names its group for `killTree` (the Windows pid
  // cannot: Git's `bin\\sh.exe` is a launcher, and Windows' parent links miss background jobs). One line before the
  // command; nothing else about it changes.
  const pidFile = WINDOWS ? path.join(os.tmpdir(), `autopilot-run-tree-${process.pid}-${Date.now()}.pid`) : null;
  const script = WINDOWS ? `echo $$ >"$AUTOPILOT_RUN_TREE_PID"\n${command}` : command;
  const env = WINDOWS ? { ...process.env, AUTOPILOT_RUN_TREE_PID: pidFile } : process.env;
  // Windows: Git Bash's sh, as the driver's PROJECT_SHELL; elsewhere /bin/sh, as `shell: true` was.
  const child = spawn(WINDOWS ? 'sh' : '/bin/sh', ['-c', script], { stdio: 'inherit', detached: !WINDOWS, windowsHide: true, env });
  const leader = () => {
    try { return Number.parseInt(fs.readFileSync(pidFile, 'utf8'), 10) || null; } catch { return null; }
  };
  const done = () => { if (pidFile) fs.rmSync(pidFile, { force: true }); };
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; killTree(child.pid, leader()); }, Number(ms));
  child.on('error', (err) => { clearTimeout(timer); done(); process.stderr.write(`${err.message}\n`); process.exit(err.code === 'ENOENT' ? 127 : 126); });
  child.on('exit', (code, signal) => {
    clearTimeout(timer);
    // What the command left behind in its group (a server a test started) goes with it; on Windows, `sh` is gone, so
    // only the group's other processes are left to stop.
    if (!WINDOWS) killTree(child.pid);
    else if (leader()) killTree(null, leader());
    done();
    if (timedOut) { process.stderr.write(`\n${TIMEOUT_MARK}\n`); process.exit(TIMEOUT_EXIT); }
    process.exit(code ?? (signal ? 128 : 1));
  });
};

const self = (p) => { try { return fs.realpathSync(path.resolve(p)); } catch { return null; } };
if (process.argv[1] && self(process.argv[1]) === self(fileURLToPath(import.meta.url))) main();
