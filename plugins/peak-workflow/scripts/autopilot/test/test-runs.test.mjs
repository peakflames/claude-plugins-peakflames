// The driver's own test runs: a flaky failure at the build check is run again before a repair starts, and code that
// already passed is not tested again (Pilot Light, 2026-12-03: the fast suite grew from 40 s to 100 s, and the driver
// ran it on every relaunch and on the develop the merge gate had just tested).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { E1, addEpic, buildActions, buildScript, git, happy, makeProject, planScript, wrapupScript } from './helpers.mjs';
import { unprovenLines, leftLines, derivedLines, pictureLines, saysUnproven } from '../attend.mjs';

/** A test file on develop that counts how often the project's tests run (the counter lives outside the clone). */
function countRuns(p) {
  const counter = path.join(p.tmp, 'runs.txt');
  fs.writeFileSync(path.join(p.project, 'test', 'count.test.js'), `import test from 'node:test';\nimport fs from 'node:fs';\ntest('count', () => { fs.appendFileSync(${JSON.stringify(counter)}, 'x'); });\n`);
  git(p.project, 'add', '-A');
  git(p.project, 'commit', '-q', '-m', 'test: count runs');
  return () => (fs.existsSync(counter) ? fs.readFileSync(counter, 'utf8').length : 0);
}

test('a build whose tests fail once and pass when run again is not repaired: the retry is recorded and the epic merges', async (t) => {
  const p = makeProject(t);
  const marker = path.join(p.tmp, 'build-flake-tried');
  const testBody = ` const fs = process.getBuiltinModule('node:fs'); if (!fs.existsSync(${JSON.stringify(marker)})) { fs.writeFileSync(${JSON.stringify(marker)}, 'x'); throw new Error('flaky'); } `;
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: buildScript(E1, { testBody }), [`${E1.id}/verify`]: wrapupScript(E1) });
  const state = await p.go();
  assert.equal(p.epic(E1.id).state, 'MERGED');
  assert.ok(!p.steps().some((s) => /\/fix/.test(s)), `no repair ran: ${p.steps().join(', ')}`);
  assert.equal(state.buildRetried.length, 1);
  assert.deepEqual(state.buildRetried[0].tries.map((x) => x.pass), [false, true]);
  const check = JSON.parse(fs.readFileSync(p.dir(E1.id, 'check-build-1.json'), 'utf8'));
  const green = check.checks.find((c) => c.name === 'tests-green');
  assert.equal(green.pass, true);
  assert.deepEqual(green.evidence.retried.tries.map((x) => x.pass), [false, true]);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'autopilot.log'), 'utf8'), /failed at the build check \(exit 1\); running it once more[\s\S]*passed when run again at the build check/);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'events.jsonl'), 'utf8'), /"type":"build-retried"/);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /The tests failed once at Lg1Csv7's build check \(check-build-1\) and passed when run again: a flaky test, so no repair was started/);
});

test('code that already passed is not tested again: the base check after a merge is the tree the merge gate passed', async (t) => {
  const p = makeProject(t);
  const runs = countRuns(p);
  const b = addEpic(p.project, { id: 'Lg2Cat4', slug: 'categorize', name: 'Categorization rules', nn: '02' });
  p.scenario({ ...happy(E1), ...happy(b) });
  const state = await p.go();
  assert.deepEqual(state.queue.map((q) => q.state), ['MERGED', 'MERGED']);
  // Base before E1, E1's build check, E1's merge gate, b's build check, b's merge gate. The base check before b is the
  // tree E1's merge gate passed.
  assert.equal(runs(), 5);
  const log = fs.readFileSync(path.join(p.runDir(), 'autopilot.log'), 'utf8');
  assert.match(log, /tests not run on the base check on develop before Lg2Cat4: exactly this code passed `node --test` at Lg1Csv7's merge gate, plus Lg1Csv7's decision record/);
  assert.ok(fs.existsSync(path.join(p.state, 'green-trees.json')), 'the passes are kept in the workspace, for later runs too');
});

test('a failure is never remembered, and a dirty clone always runs the tests', async (t) => {
  const p = makeProject(t);
  const marker = path.join(p.tmp, 'flaky-tried');
  fs.writeFileSync(path.join(p.project, 'test', 'flaky.test.js'), `import test from 'node:test';\nimport fs from 'node:fs';\ntest('flaky', () => { if (!fs.existsSync(${JSON.stringify(marker)})) { fs.writeFileSync(${JSON.stringify(marker)}, 'x'); throw new Error('flaky'); } });\n`);
  git(p.project, 'add', '-A');
  git(p.project, 'commit', '-q', '-m', 'test: flaky');
  p.scenario(happy(E1));
  const state = await p.go();
  assert.equal(p.epic(E1.id).state, 'MERGED');
  assert.deepEqual(state.baseRetried[0].tries.map((x) => x.pass), [false, true], 'the failed try was not taken as an answer for the second');
  const kept = JSON.parse(fs.readFileSync(path.join(p.state, 'green-trees.json'), 'utf8'));
  assert.ok(kept.length >= 2 && kept.every((x) => x.key && x.where && x.at), 'only passes are kept, each with where and when');
});

test('report headings with text after them are read (Pilot Light 4DYL9tu: the owner\'s requested list was dropped)', () => {
  const live = 'Verdict: PASS.\n\n**Not proven for real** (checked against the stand-in instead):\n- A real Claude Code\'s cost. Run `bun run test:live`.\n- A real stop.\n\n**Seen but not fixed** (left as it is):\n- a typo in the footer\n\n## Next\n- not this\n';
  assert.deepEqual(unprovenLines(live), ["A real Claude Code's cost. Run `bun run test:live`.", 'A real stop.']);
  assert.deepEqual(leftLines(live), ['a typo in the footer']);
  assert.deepEqual(unprovenLines('### Not proven for real — on Windows\n1. Paths\n'), ['Paths']);
  assert.deepEqual(derivedLines("## Design choices the requirements didn't dictate (for your review)\n- a 30 s timeout\n"), ['a 30 s timeout']);
  assert.deepEqual(pictureLines('**What the pictures show:**\n- the sheet\n'), ['the sheet']);
  assert.deepEqual(unprovenLines('Not proven for real anywhere in this long sentence, it seems\n- x\n'), [], 'a sentence is not a heading');
  assert.deepEqual(leftLines('**Seen but not fixed yet** — Fix now?\n- no\n'), [], 'the Fix now question is not the section');
  assert.equal(saysUnproven('**Not proven for real** (x):\n- y'), true);
  assert.equal(saysUnproven('## Not proven for real\n- None\n'), false);
  assert.equal(saysUnproven('Not proven for real: nothing'), false);
});

test('a provisional answer to a pre-existing failure or a defect is relayed as given, never as "fix it now" (Pilot Light 2W29kRp)', async () => {
  const { eventLine } = await import('../attend.mjs');
  const base = { t: '2026-12-04T02:45:10.971Z', type: 'prototype-answer', epic: '2W29kRp', label: '2W29kRp — Leaving', tor: null };
  assert.equal(eventLine({ ...base, kind: 'pre-existing', answer: 'Accept as pre-existing' }).includes('"Accept as pre-existing"'), true);
  assert.equal(eventLine({ ...base, kind: 'defect', answer: 'Leave as is' }).includes('fix it now'), false);
  assert.match(eventLine({ ...base, kind: 'deferral', tor: 'TOR-01-Kq7Rm2x', answer: 'Defer to a later epic' }), /left for a later epic/);
});

test('a test command that runs past its time limit is stopped with everything it started, and the base check says it timed out (root cause 13)', async (t) => {
  const tag = String(process.pid % 1000).padStart(3, "0"); // sleep 4NNN: a number this test alone uses
  const p = makeProject(t, { config: { testCommand: `sleep 4${tag} & sleep 4${tag}`, budgets: { testRunMin: 0.03 } } });
  p.scenario(happy(E1));
  const state = await p.go();
  assert.equal(state.stoppedBecause, 'base red');
  assert.equal(state.baseRed.timedOut, true, JSON.stringify(state.baseRed));
  assert.equal(leftover(`sleep(\\.exe.)? 4${tag}`), '', 'no process the test command started is still running');
});

/**
 * Processes still running whose command line matches `pattern` (an extended regex), one per line; '' when none. Throws
 * when it cannot look, so a missing tool never reads as "nothing left" (Windows has no `pgrep`: this test passed there
 * with four `sleep` processes still running, 2026-12-04). Git Bash shows `sleep 4321` to Windows as `"…\sleep.exe" 4321`,
 * hence `sleep(\.exe.)?`. The pattern holds no `"`, which would not survive Windows' quoting of the PowerShell argument.
 */
function running(pattern) {
  const r = process.platform === 'win32'
    ? spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match '${pattern}' } | ForEach-Object { [string]$_.ProcessId + ' ' + $_.CommandLine }`],
      { encoding: 'utf8', windowsHide: true })
    : spawnSync('pgrep', ['-f', pattern], { encoding: 'utf8' });
  // pgrep exits 1 when nothing matches.
  if (r.error || !(r.status === 0 || (r.status === 1 && process.platform !== 'win32'))) throw new Error(`could not list processes: ${r.error?.message ?? r.stderr}`);
  return r.stdout.trim();
}

/** `running(pattern)`, after stopping each process it lists: a failed check must not leave a sleep that holds the suite. */
function leftover(pattern) {
  const left = running(pattern);
  for (const line of left.split('\n').filter(Boolean)) { try { process.kill(Number.parseInt(line, 10), 'SIGKILL'); } catch { /* gone already */ } }
  return left;
}

test('run-tree: a timed-out command\'s background jobs and native children are stopped and its pipes close at once; a finished command\'s leftovers go too (root cause 13 on Windows)', async () => {
  const { spawn } = await import('node:child_process');
  const { TIMEOUT_EXIT, TIMEOUT_MARK } = await import('../run-tree.mjs');
  const tag = String(process.pid % 1000).padStart(3, '0'); // 5NNN: a number this test alone uses
  const ours = `(sleep(\\.exe.)? |,)5${tag}`;
  const run = (ms, command) => new Promise((resolve, reject) => {
    const t0 = Date.now();
    // Piped, as the driver's spawnSync is: it returns only when every process holding the pipes has gone.
    const child = spawn(process.execPath, [path.join(import.meta.dirname, '..', 'run-tree.mjs'), String(ms), command], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    const guard = setTimeout(() => { child.kill('SIGKILL'); reject(new Error(`run-tree's pipes were still open after 45 s; left: ${leftover(ours)}`)); }, 45000);
    child.on('close', (code) => { clearTimeout(guard); resolve({ code, err, seconds: (Date.now() - t0) / 1000 }); });
  });
  const timedOut = await run(2000, `sleep 5${tag} & node -e "setTimeout(() => {}, 5${tag}000)" & sleep 5${tag}; wait`);
  assert.equal(timedOut.code, TIMEOUT_EXIT, timedOut.err);
  assert.ok(timedOut.err.includes(TIMEOUT_MARK), timedOut.err);
  assert.ok(timedOut.seconds < 20, `closed after ${timedOut.seconds} s`);
  assert.equal(leftover(ours), '', 'nothing the timed-out command started is still running');
  const finished = await run(30000, `sleep 5${tag} & echo started`);
  assert.equal(finished.code, 0, finished.err);
  assert.ok(finished.seconds < 20, `closed after ${finished.seconds} s`);
  assert.equal(leftover(ours), '', 'nothing the finished command left behind is still running');
});

test('run-tree: Git Bash\'s `ps -l` is read, and a group is everything its sh started, whatever group a child moved to', async () => {
  const { parsePs, groupWinpids } = await import('../run-tree.mjs');
  const rows = parsePs([
    '      PID    PPID    PGID     WINPID   TTY         UID    STIME COMMAND',
    '      924     921     921      35728  ?         197609 17:42:04 /c/Program Files/nodejs/node',
    '      923     921     921       9304  ?         197609 17:42:04 /usr/bin/sleep',
    'S     930     924     930       4400  ?         197609 17:42:05 /usr/bin/sh',
    '      931     930     930       4401  ?         197609 17:42:05 /usr/bin/sleep',
    '      926       1     926      15048  ?         197609 17:42:07 /usr/bin/ps',
    '      921       1     921      23320  ?         197609 17:42:04 /usr/bin/sh',
  ].join('\n'));
  assert.equal(rows.length, 6);
  assert.deepEqual(rows[2], { pid: 930, ppid: 924, pgid: 930, winpid: 4400 });
  assert.deepEqual(groupWinpids(rows, 921).sort(), [35728, 9304, 4400, 4401].sort());
  assert.deepEqual(groupWinpids(rows, 999), []);
});

test('Windows: the driver finds Git\'s own sh beside git, and preflight names a missing sh instead of blaming the project (root cause 10)', async () => {
  const { gitBashDirs, shellProblem } = await import('../driver.mjs');
  const has = (p) => /\\(usr\\bin|bin)\\sh\.exe$/.test(p);
  assert.deepEqual(gitBashDirs('C:/Program Files/Git/mingw64/libexec/git-core\n', has), ['C:\\Program Files\\Git\\usr\\bin', 'C:\\Program Files\\Git\\bin']);
  assert.equal(gitBashDirs('C:/Program Files/Git/mingw64/libexec/git-core', () => false), null);
  assert.equal(gitBashDirs('', has), null);
  assert.equal(shellProblem(() => ({ status: 0 })), null);
  assert.match(shellProblem(() => ({ status: null, error: { code: 'ENOENT' } })), /needs `sh`/);
});

// Cause 16: Bun prints ` 1 skip` (to stderr, and nothing at all for zero), which the old `# skipped N` match never read,
// so the skipped-test check was silently off for every Bun project. Real Bun, when it is installed.
const hasBun = spawnSync('bun --version', { shell: true, stdio: 'ignore' }).status === 0;
test('a Bun project: a build that adds a skipped test fails tests-green', { skip: !hasBun && 'bun is not installed' }, async (t) => {
  const p = makeProject(t, { config: { testCommand: 'bun test' } });
  const skipping = buildActions(E1);
  skipping.splice(-1, 0, { do: 'write', path: 'test/later.test.js', content: "import test from 'node:test';\ntest.skip('later', () => {});\n" });
  p.scenario({
    [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { actions: skipping, result: { total_cost_usd: 0.3 } },
    [`${E1.id}/plan-fix`]: planScript(E1), [`${E1.id}/fix`]: { actions: [{ do: 'commit', message: `feat(epic-${E1.id}): try again` }] },
  });
  const state = await p.go();
  const green = JSON.parse(fs.readFileSync(p.dir(E1.id, 'check-build-1.json'), 'utf8')).checks.find((c) => c.name === 'tests-green');
  assert.deepEqual([green.pass, green.evidence.skips, green.evidence.baseSkips, green.evidence.skipsUnread], [false, 1, 0, undefined]);
  assert.equal(state.skipsUnread, undefined, 'the count was read');
});

test('a test command whose output has no summary the driver can read: tests-green passes, and the check being off is said', async (t) => {
  const p = makeProject(t, { config: { testCommand: 'node --test --test-reporter=dot' } });
  p.scenario(happy(E1));
  const state = await p.go();
  assert.equal(p.epic(E1.id).state, 'MERGED');
  const green = JSON.parse(fs.readFileSync(p.dir(E1.id, 'check-build-1.json'), 'utf8')).checks.find((c) => c.name === 'tests-green');
  assert.deepEqual([green.pass, green.evidence.skipsUnread], [true, true]);
  const note = "the skipped-test check could not read a count from `node --test --test-reporter=dot`'s output; it is off for this run";
  assert.equal(state.skipsUnread.note, note);
  const log = fs.readFileSync(path.join(p.runDir(), 'autopilot.log'), 'utf8');
  assert.equal(log.split(note).length - 1, 1, 'said once');
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /Skipped tests: the skipped-test check could not read a count/);
  const { status } = await import('../driver.mjs');
  assert.equal(status(p.project, p.state).skipsUnread.note, note);
});
