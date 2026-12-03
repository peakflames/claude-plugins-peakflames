// Hand-off faults (docs/autopilot-rca): work and instructions lost where a session, the driver and the owner hand off.
// Root cause 9: a repair that was cut off is skipped on resume. Root cause 1: a parked final check loses its work.
// Root cause 2: an owner's note reaches nobody, or does not count as permission. All against fake-claude.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ANSWERS } from '../driver.mjs';
import { DRIVER, alive, git, makeProject, planScript, readJson, waitFor } from './helpers.mjs';
import { gate, decide, again, addLookEpic, buildWithManual } from './resume-helpers.mjs';

// ---- root cause 9: a stopped repair is owed until a repair ends by itself ------------------------

const NOTE = 'the bars overlap; the legend is cut off';
const repairDone = (e) => ({ actions: [{ do: 'checkout', name: e.branch }, { do: 'write', path: 'src/bars.js', content: 'export const gap = 4;\n' }, { do: 'commit', message: `fix(epic-${e.id}): space the bars` }] });
const signal = (name) => ({ do: 'write', path: `{{state}}/${name}`, content: '', unchecked: 'a signal between this test and its script, not session work' });

/** A finished build the owner looked at and found "Not right": the next run's repair is the one the tests cut off. */
async function lookSaysNotRight(t, opts = {}) {
  const p = makeProject(t, opts);
  const e = addLookEpic(p);
  p.scenario({ [`${e.id}/plan`]: planScript(e), [`${e.id}/build`]: buildWithManual(e) });
  await p.go({ queue: [e.id] });
  assert.equal(gate(p, e.id).kind, 'human-check', p.epic(e.id).reason);
  assert.equal(decide(p, e.id, ANSWERS.notRight, { note: NOTE }).enters, 'FIX_BUILD');
  return { p, e };
}

/** After the cut-off repair: "Resume" re-enters the repair with the same brief, the continue lead, and the round it already had. */
async function resumesTheRepair(p, e, { n = 2 } = {}) {
  const g = gate(p, e.id, n);
  assert.deepEqual([g.kind, g.decided], ['resume', null], p.epic(e.id).reason);
  assert.equal(decide(p, e.id, ANSWERS.resume, { n }).enters, 'FIX_BUILD');
  p.scenario({ [`${e.id}/fix`]: repairDone(e) });
  const r = await again(p, { queue: [e.id] });
  assert.equal(r.steps[0], `${e.id}/fix-1`, `a repair runs first: ${r.steps.join(' ')}`);
  assert.ok(r.steps.includes(`${e.id}/audit-1`), r.steps.join(' '));
  const [fix] = r.calls;
  assert.match(fix.prompt, /^An earlier session started this work and was stopped before it finished/);
  assert.ok(fix.prompt.includes(NOTE), 'the owner\'s look note is in the repair\'s brief');
  assert.equal(p.epic(e.id).fixRounds, 1, 'the continued repair keeps its round');
  assert.match(fs.readFileSync(path.join(p.runDir(), 'autopilot.log'), 'utf8'), /resuming at FIX_BUILD/);
  // The repaired build is shown to the owner again.
  assert.deepEqual([gate(p, e.id, n + 1).kind, git(p.clone, 'show', `${e.branch}:src/bars.js`)], ['human-check', 'export const gap = 4;']);
  return r;
}

test('T10: a look repair stopped by STOP (killed mid-session) on a finished build resumes as the repair, not the build check (lPVkB6F)', async (t) => {
  const { p, e } = await lookSaysNotRight(t);
  p.scenario({ [`${e.id}/fix`]: { actions: [signal('in-fix'), { do: 'hang' }] } });
  const running = p.go({ queue: [e.id] });
  await waitFor(() => fs.existsSync(path.join(p.state, 'in-fix')) && p.epic(e.id)?.step?.pid);
  fs.writeFileSync(path.join(p.state, 'STOP'), 'stop\n');
  await running;
  assert.match(p.epic(e.id).reason, /stopped by the STOP file during fix-1/);
  fs.rmSync(path.join(p.state, 'STOP'), { force: true });
  await resumesTheRepair(p, e);
});

test('T11: the same when the referee ends the repair at the STOP file (a success line, hook_stopped)', async (t) => {
  // The driver's own poll is slow here, so the referee is what ends the session.
  const { p, e } = await lookSaysNotRight(t, { config: { timing: { pollMs: 60000, killGraceMs: 300, infraRetryMs: 0 } } });
  // The STOP file appears, and the referee ends the session at its next tool call.
  p.scenario({ [`${e.id}/fix`]: { actions: [{ do: 'write', path: '{{state}}/STOP', content: 'stop\n', unchecked: 'the owner\'s STOP, written while the session runs' }, { do: 'write', path: 'src/bars.js', content: 'x\n', refused: true }] } });
  await p.go({ queue: [e.id] });
  const result = readJson(p.dir(e.id, 'fix-1', 'result.json'));
  assert.deepEqual([result.subtype, result.terminal_reason], ['success', 'hook_stopped']);
  fs.rmSync(path.join(p.state, 'STOP'), { force: true });
  await resumesTheRepair(p, e);
});

test('T13: a repair cut off by its budget with nothing committed resumes at FIX_BUILD', async (t) => {
  const { p, e } = await lookSaysNotRight(t);
  p.scenario({ [`${e.id}/fix`]: { actions: [], result: { subtype: 'error_max_turns' } } });
  await p.go({ queue: [e.id] });
  assert.match(p.epic(e.id).reason, /^budget: fix-1/);
  await resumesTheRepair(p, e);
});

test('T10b: the state an earlier driver left (stopped repair, the build check passed, a resume gate at AUDIT): "Resume" runs the repair', async (t) => {
  const { p, e } = await lookSaysNotRight(t);
  p.scenario({ [`${e.id}/fix`]: { actions: [], result: { subtype: 'error_max_turns' } } });
  await p.go({ queue: [e.id] });
  // As lPVkB6F stands: the earlier driver checked the build, passed it, and stopped again before the audit.
  const file = path.join(p.state, 'gates', `${e.id}-2.json`);
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), phase: 'AUDIT', reason: 'run stopped (STOP file) before AUDIT' }));
  await resumesTheRepair(p, e);
});

test('a repair that finished is not run again: a resume gate after it re-enters where it says', async (t) => {
  const { p, e } = await lookSaysNotRight(t);
  p.scenario({ [`${e.id}/fix`]: repairDone(e), [`${e.id}/audit`]: { actions: [], result: { subtype: 'error_max_turns' } } });
  await p.go({ queue: [e.id] });
  const g = gate(p, e.id, 2);
  assert.deepEqual([g.kind, g.phase], ['resume', 'AUDIT'], p.epic(e.id).reason);
  assert.equal(decide(p, e.id, ANSWERS.resume, { n: 2 }).enters, 'AUDIT');
});

test('T12: a driver killed mid-repair on a finished build runs the repair again, once', async (t) => {
  const { p, e } = await lookSaysNotRight(t);
  p.scenario({ [`${e.id}/fix`]: { actions: [signal('in-fix'), { do: 'hang' }] } });
  const run = spawn(process.execPath, [DRIVER, 'run', '--workspace', p.state, '--queue', e.id, '--allow-test-double'], { stdio: 'ignore' });
  t.after(() => { if (alive(run.pid)) run.kill('SIGKILL'); });
  await waitFor(() => fs.existsSync(path.join(p.state, 'in-fix')) && p.epic(e.id)?.step?.pid);
  run.kill('SIGKILL');
  await waitFor(() => !alive(run.pid));
  p.scenario({ [`${e.id}/fix`]: repairDone(e) });
  const r = await again(p, { run: p.runName(), resume: true });
  assert.deepEqual(r.steps.slice(0, 2), [`${e.id}/fix-2`, `${e.id}/audit-1`], r.steps.join(' '));
  assert.match(r.calls[0].prompt, /^An earlier session started this work and was stopped before it finished/);
  assert.ok(r.calls[0].prompt.includes(NOTE));
  assert.match(fs.readFileSync(path.join(p.runDir(), 'autopilot.log'), 'utf8'), /driver restarted while FIX_BUILD \(fix-1\); re-entering at FIX_BUILD/);
  assert.equal(git(p.clone, 'show', `${e.branch}:src/bars.js`), 'export const gap = 4;');
});
