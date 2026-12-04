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
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TIMEOUT_EXIT = 124;
export const TIMEOUT_MARK = '[autopilot: the command ran past its time limit; its whole process tree was stopped]';
const WINDOWS = process.platform === 'win32';

/** Stops `pid` and everything it started: its process group on macOS and Linux, its tree on Windows. */
export function killTree(pid) {
  if (WINDOWS) return spawnSync('taskkill', ['/T', '/F', '/PID', String(pid)], { windowsHide: true, stdio: 'ignore' }).status === 0;
  try { process.kill(-pid, 'SIGKILL'); return true; } catch { return false; }
}

const main = () => {
  const [ms, command] = process.argv.slice(2);
  // Windows: Git Bash's sh, as the driver's PROJECT_SHELL; elsewhere /bin/sh, as `shell: true` was.
  const child = spawn(WINDOWS ? 'sh' : '/bin/sh', ['-c', command], { stdio: 'inherit', detached: !WINDOWS, windowsHide: true });
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; killTree(child.pid); }, Number(ms));
  child.on('error', (err) => { clearTimeout(timer); process.stderr.write(`${err.message}\n`); process.exit(err.code === 'ENOENT' ? 127 : 126); });
  child.on('exit', (code, signal) => {
    clearTimeout(timer);
    // What the command left behind in its group (a server a test started) goes with it.
    if (!WINDOWS) killTree(child.pid);
    if (timedOut) { process.stderr.write(`\n${TIMEOUT_MARK}\n`); process.exit(TIMEOUT_EXIT); }
    process.exit(code ?? (signal ? 128 : 1));
  });
};

const self = (p) => { try { return fs.realpathSync(path.resolve(p)); } catch { return null; } };
if (process.argv[1] && self(process.argv[1]) === self(fileURLToPath(import.meta.url))) main();
