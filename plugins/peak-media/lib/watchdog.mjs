// Run a child process synchronously under a watchdog that does not depend on the child-exit
// signal reaching node. A small Node wrapper (lib/watchdog-child.mjs) runs the step with stdout and
// stderr going to files and writes the exit status to a file when the step ends. This process
// polls for that file and, past the deadline, kills the step's whole process tree.
// Why: under emulation (linux/amd64 on Apple silicon via Rosetta) spawnSync was seen to sleep in
// epoll forever after its children had exited, ignoring its own `timeout` (WP9 verify-1 F1).
// One implementation on every OS (DEC-53): no /bin/sh, so it runs the same on Windows.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const CHILD = path.join(path.dirname(fileURLToPath(import.meta.url)), 'watchdog-child.mjs');

const sleeper = new Int32Array(new SharedArrayBuffer(4));
const nap = (ms) => Atomics.wait(sleeper, 0, 0, ms);

/** Step timeout in ms: PEAK_MEDIA_STEP_TIMEOUT_S (seconds) overrides every default. */
export function stepTimeoutMs(defaultMs) {
  const s = Number(process.env.PEAK_MEDIA_STEP_TIMEOUT_S);
  return Number.isFinite(s) && s > 0 ? s * 1000 : defaultMs;
}

export const fmtDuration = (ms) => (ms >= 60_000 && ms % 60_000 === 0 ? `${ms / 60_000} min` : `${Math.round(ms / 100) / 10} s`);

/** How long a stopped step gets to exit on its own before it is killed (#29: it cleans up its temp files). */
export const GRACE_MS = 1500;

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/**
 * Stop pid and everything it started: ask first, wait up to graceMs, then force.
 * win32: `taskkill /T`, then `taskkill /T /F` (the tree by parent pid).
 * POSIX: SIGTERM, then SIGKILL, to the process group pid leads (the watchdog wrapper is spawned detached).
 * beforeForce runs between the two (the wrapper uses it to remove the step's folder before it takes
 * its own group down).
 */
export function killTree(pid, platform = process.platform, { graceMs = GRACE_MS, beforeForce } = {}) {
  const end = Date.now() + graceMs;
  if (platform === 'win32') {
    const taskkill = process.env.SystemRoot ? path.join(process.env.SystemRoot, 'System32', 'taskkill.exe') : 'taskkill';
    spawnSync(taskkill, ['/PID', String(pid), '/T'], { stdio: 'ignore', windowsHide: true, timeout: 30_000 });
    while (alive(pid) && Date.now() < end) nap(50);
    beforeForce?.();
    spawnSync(taskkill, ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 30_000 });
  } else {
    try { process.kill(-pid, 'SIGTERM'); } catch { beforeForce?.(); return; /* already gone */ }
    while (alive(-pid) && Date.now() < end) nap(50);
    beforeForce?.();
    try { process.kill(-pid, 'SIGKILL'); } catch { /* already gone */ }
  }
}

/** env with TMPDIR, TEMP and TMP (any case) all set to dir. */
function withTmp(env, dir) {
  const out = Object.fromEntries(Object.entries(env).filter(([k]) => !['TMPDIR', 'TEMP', 'TMP'].includes(k.toUpperCase())));
  return { ...out, TMPDIR: dir, TEMP: dir, TMP: dir };
}

/**
 * Delete dir, retrying for up to ms: on win32 a just-killed process releases its open files a moment
 * after it ends, and until then the folder can't be removed. Returns true when it is gone.
 */
export function removeDir(dir, ms = 0) {
  const end = Date.now() + ms;
  for (;;) {
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* still held */ }
    if (!existsSync(dir)) return true;
    if (Date.now() >= end) return false;
    nap(100);
  }
}

/** Read an env var case-insensitively (Windows keeps `Path`, not `PATH`, in a copied env). */
function envVar(env, name) {
  const key = Object.keys(env).find((k) => k.toUpperCase() === name);
  return key === undefined ? undefined : env[key];
}

const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };

/**
 * Absolute path of bin (as given, or found on PATH), or null when it doesn't exist. On win32 each
 * PATHEXT extension is tried (`ffmpeg` finds `ffmpeg.exe`). `platform`/`pathMod` are for tests.
 */
export function resolveBin(bin, env = process.env, { platform = process.platform, pathMod = platform === 'win32' ? path.win32 : path.posix, exists = isFile } = {}) {
  const win = platform === 'win32';
  const exts = win ? String(envVar(env, 'PATHEXT') || '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean) : [];
  const candidates = (p) => (win ? [...(pathMod.extname(p) ? [p] : []), ...exts.map((e) => p + e)] : [p]);
  const first = (p) => candidates(p).find(exists) ?? null;
  if (pathMod.isAbsolute(bin) || bin.includes('/') || bin.includes(pathMod.sep)) return first(bin);
  for (const dir of String(envVar(env, 'PATH') ?? '').split(pathMod.delimiter)) {
    const hit = dir && first(pathMod.join(dir, bin));
    if (hit) return hit;
  }
  return null;
}

/**
 * Run `bin args` and wait (synchronously) for it, at most timeoutMs.
 * ownTmp: the step's TMPDIR/TEMP/TMP is a folder inside the watchdog's own, so whatever it leaves
 * there (HyperFrames' hf-render-*, Chrome profiles) goes when the step ends, times out or is
 * interrupted. Only for steps that return nothing through their temp folder.
 * Returns {status, stdout, stderr, error?, timedOut}. error.code = 'ENOENT' when the binary is missing.
 */
export function runWatched(bin, args = [], { cwd, env, input, timeoutMs = 10 * 60_000, encoding = 'utf8', ownTmp = false } = {}) {
  // "not found" only when the binary itself doesn't exist, never from the step's own output
  const resolved = resolveBin(bin, env ?? process.env);
  if (!resolved) return { status: null, stdout: '', stderr: '', timedOut: false, error: Object.assign(new Error(`${bin}: not found`), { code: 'ENOENT' }) };
  const dir = mkdtempSync(path.join(os.tmpdir(), 'pm-run-'));
  const f = (n) => path.join(dir, n);
  try {
    if (ownTmp) { mkdirSync(f('tmp')); env = withTmp(env ?? process.env, f('tmp')); }
    if (input !== undefined) writeFileSync(f('in'), input);
    const child = spawn(process.execPath, [CHILD, f('status'), input !== undefined ? f('in') : '', f('out'), f('err'), dir, String(process.pid), resolved, ...args],
      // detached on every OS: POSIX, so the wrapper leads the step's process group; win32, so it
      // leaves libuv's kill-on-close job object and outlives this process to clean up after it
      { cwd, env, detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', () => {});
    child.unref();
    const deadline = Date.now() + timeoutMs;
    let wait = 1, timedOut = false;
    while (!existsSync(f('status'))) {
      if (Date.now() > deadline) {
        timedOut = true;
        if (child.pid) killTree(child.pid);
        break;
      }
      nap(wait);
      wait = Math.min(wait * 2, 50);
    }
    const read = (n) => (existsSync(f(n)) ? readFileSync(f(n), encoding === 'buffer' ? undefined : encoding) : (encoding === 'buffer' ? Buffer.alloc(0) : ''));
    const stdout = read('out'), stderr = read('err');
    if (timedOut) return { status: null, stdout, stderr, timedOut: true };
    const status = Number(readFileSync(f('status'), 'utf8').trim());
    return { status, stdout, stderr, timedOut: false };
  } finally {
    removeDir(dir, process.platform === 'win32' ? 5000 : 1000); // a just-killed step may still hold or write a file
  }
}
