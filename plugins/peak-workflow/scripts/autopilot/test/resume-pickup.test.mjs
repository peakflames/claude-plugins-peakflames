// A parked epic picked up again in the same run (`pickUp`): an answer given while the run goes on, and a technical stop
// the standing answer covers (Pilot Light v0.4.0: both waited for another run, and dependent epics were blocked).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ANSWERS, gateFacts } from '../driver.mjs';
import { E1, addEpic, buildActions, buildScript, git, happy, makeProject, planScript, readJson, waitFor, wrapupScript } from './helpers.mjs';
import { addLookEpic, again, ask, buildWithManual, cli, confirmed, decide, gate, settle } from './resume-helpers.mjs';

const look = (e) => ({ [`${e.id}/plan`]: planScript(e), [`${e.id}/build`]: buildWithManual(e), [`${e.id}/verify`]: wrapupScript(e) });
const parked = (p, id) => { try { return p.epic(id).state === 'PARKED'; } catch { return false; } };
/** Starts the run, does `act` once `id` is parked and the run goes on, and waits for the end. */
async function during(p, id, act, opts) {
  const done = p.go(opts);
  await waitFor(() => parked(p, id));
  act();
  return done;
}
const order = (p, id) => p.steps().filter((s) => s.startsWith(`${id}/`)).map((s) => s.split('/')[1]);
const events = (p) => fs.readFileSync(path.join(p.runDir(), 'events.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const SEEN = { note: 'one bar per category, labels readable' };

test('a look answered while the run goes on: the epic goes on in this run, before new work, and the epic that depends on it runs', async (t) => {
  const p = makeProject(t);
  const chart = addLookEpic(p);
  const dep = addEpic(p.project, { id: 'Lg2Cat4', slug: 'categorize', name: 'Categorization rules', nn: '02', deps: [chart.id] });
  const other = addEpic(p.project, { id: 'Lg6Cfg3', slug: 'config', name: 'Config validation', nn: '06' });
  p.scenario({ ...look(chart), ...happy(E1), ...happy(dep), ...happy(other) });
  const s = await during(p, chart.id, () => assert.equal(decide(p, chart.id, ANSWERS.looksRight, SEEN).enters, 'VERIFY'), { queue: [chart.id, E1.id, other.id, dep.id] });
  assert.deepEqual(s.queue.map((q) => [q.id, q.state]), [[chart.id, 'MERGED'], [E1.id, 'MERGED'], [other.id, 'MERGED'], [dep.id, 'MERGED']], s.queue.map((q) => q.reason).join(' | '));
  assert.equal(fs.readdirSync(path.join(p.state, 'runs')).length, 1, 'one run');
  assert.deepEqual(order(p, chart.id), ['plan-1', 'build-1', 'audit-1', 'verify-1'], 'nothing is rebuilt');
  const at = (k) => p.steps().indexOf(k);
  assert.ok(at(`${chart.id}/verify-1`) < at(`${other.id}/plan-1`), `before new work: ${p.steps().join(' ')}`);
  assert.equal(gate(p, chart.id).decided.used.run, p.runName());
  assert.deepEqual(events(p).filter((x) => x.epic === chart.id && ['parked', 'picked-up', 'epic-start', 'merged'].includes(x.type)).map((x) => x.type), ['epic-start', 'parked', 'picked-up', 'epic-start', 'merged']);
  const e = p.epic(chart.id);
  assert.deepEqual([e.pickedUp, e.sessions.length, e.look?.by], [1, 4, 'Pat Owner'], 'its sessions are counted once');
  assert.ok(!events(p).some((x) => x.type === 'blocked'));
});

test('"Start over" given while the run goes on waits for the next run; an unanswered look still blocks what depends on it', async (t) => {
  const p = makeProject(t);
  const chart = addLookEpic(p);
  const dep = addEpic(p.project, { id: 'Lg2Cat4', slug: 'categorize', name: 'Categorization rules', nn: '02', deps: [chart.id] });
  p.scenario({ ...look(chart), ...happy(E1) });
  const s = await p.go({ queue: [chart.id, dep.id, E1.id] });
  assert.deepEqual(s.queue.map((q) => q.state), ['PARKED', 'BLOCKED', 'MERGED']);
  assert.equal(s.stoppedBecause, 'queue done');

  const q = makeProject(t);
  const stopped = { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true, total_cost_usd: 1 } };
  const other = addEpic(q.project, { id: 'Lg6Cfg3', slug: 'config', name: 'Config validation', nn: '06' });
  q.scenario({ ...happy(E1), [`${E1.id}/build`]: stopped, ...happy(other) });
  const r = await during(q, E1.id, () => decide(q, E1.id, ANSWERS.startOver), { queue: [E1.id, other.id] });
  assert.deepEqual(r.queue.map((x) => x.state), ['PARKED', 'MERGED']);
  assert.equal(gate(q, E1.id).decided.used, undefined, 'kept for the next run');
});

test('an answer whose branch has moved since is not acted on: the epic parks on the question that follows, once', async (t) => {
  const p = makeProject(t);
  const chart = addLookEpic(p);
  p.scenario({ ...look(chart), ...happy(E1) });
  const s = await during(p, chart.id, () => {
    const tip = git(p.clone, 'rev-parse', chart.branch);
    git(p.clone, 'update-ref', `refs/heads/${chart.branch}`, git(p.clone, 'commit-tree', `${tip}^{tree}`, '-p', tip, '-m', 'moved'));
    decide(p, chart.id, ANSWERS.looksRight, SEEN);
  }, { queue: [chart.id, E1.id] });
  assert.deepEqual(s.queue.map((q) => q.state), ['PARKED', 'MERGED']);
  assert.deepEqual([gate(p, chart.id, 2).restart, gate(p, chart.id, 2).decided], ['moved', null]);
  assert.equal(events(p).filter((x) => x.type === 'picked-up').length, 1, 'never a loop');
  assert.deepEqual(order(p, chart.id), ['plan-1', 'build-1', 'audit-1'], 'no session on an answer that no longer fits');
});

test('the standing answer continues a technical stop in the same run, as often as it covers, whatever onPark or the mode; then the owner is asked', async (t) => {
  const cut = { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true, total_cost_usd: 1 } };
  for (const [mode, n] of [['full', 1], ['full', 0], ['provisional', 1]]) {
    const p = makeProject(t, { config: { onPark: 'stop' } });
    const name = confirmed(p, n); const file = path.join(p.state, 'runs', name, 'config.json');
    fs.writeFileSync(file, JSON.stringify({ ...readJson(file), mode }));
    p.scenario({ ...happy(E1), [`${E1.id}/build-1`]: cut, [`${E1.id}/build-2`]: buildScript(E1) });
    const s = await p.go({ run: name });
    const g = gate(p, E1.id);
    if (!n) { assert.deepEqual([s.queue[0].state, s.stoppedBecause, g.decided], ['PARKED', `${E1.id} parked (onPark: stop)`, null]); continue; }
    assert.equal(s.queue[0].state, 'MERGED', `${mode}: ${s.queue[0].reason}`);
    assert.deepEqual([g.decided.standing, g.decided.by, g.decided.used.run], [true, 'Pat Owner', name]);
    assert.deepEqual(order(p, E1.id).slice(0, 3), ['plan-1', 'build-1', 'build-2'], 'the plan is kept and the build is continued');
    assert.match(events(p).find((x) => x.type === 'picked-up').did, /continued it from where it stopped/);
  }
  const p = makeProject(t, { config: { onPark: 'stop' } });
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: cut });
  const s = await p.go({ run: confirmed(p, 2) });
  assert.deepEqual([s.queue[0].state, s.stoppedBecause], ['PARKED', `${E1.id} parked (onPark: stop)`]);
  assert.deepEqual([1, 2, 3].map((n) => gate(p, E1.id, n).decided?.standing ?? null), [true, true, null], 'two standing answers, then the question');
});

test('an answer given while the other epic merged work that clashes: brought up to date and finished in the same run', async (t) => {
  const p = makeProject(t);
  const d = addEpic(p.project, { id: 'Lg7Cfg2', slug: 'config', name: 'Config file', nn: '07' });
  const PRE_Q = 'Gate failed: "npm test" fails on test/ledger.test.js "totals add up", which this epic did not change, and they fail the same way on develop: assert. Recommendation: Accept as pre-existing — old. How to proceed?';
  const clashing = (e, content) => { const a = buildActions(e); return { actions: [...a.slice(0, -1), { do: 'write', path: 'src/shared.js', content }, a.at(-1)], result: { total_cost_usd: 0.3 } }; };
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: clashing(E1, 'export const mode = "a";\n'), [`${E1.id}/verify-1`]: { actions: [ask(PRE_Q, ['Accept as pre-existing', 'Fix on this branch', 'Stop — epic FAILs'])] }, [`${E1.id}/verify-2`]: wrapupScript(E1),
    ...happy(d), [`${d.id}/build`]: clashing(d, 'export const other = "b";\n'), [`${E1.id}/catchup`]: settle('src/shared.js', 'export const mode = "a";\nexport const other = "b";\n') });
  const s = await during(p, E1.id, () => decide(p, E1.id, gate(p, E1.id).options[0]), { run: (() => { const name = confirmed(p, 1); const f = path.join(p.state, 'runs', name, 'config.json'); fs.writeFileSync(f, JSON.stringify({ ...readJson(f), queue: [E1.id, d.id] })); return name; })() });
  assert.deepEqual(s.queue.map((q) => q.state), ['MERGED', 'MERGED'], s.queue.map((q) => q.reason).join(' | '));
  assert.deepEqual(order(p, E1.id), ['plan-1', 'build-1', 'audit-1', 'verify-1', 'catchup-1', 'verify-2']);
});

test('an answer the epic stopped on before any session ran (the other epic merged first in this run, and they clash): the record says no session ran (Pilot Light hTO7PZa-2)', async (t) => {
  const p = makeProject(t);
  const d = addEpic(p.project, { id: 'Lg7Cfg2', slug: 'config', name: 'Config file', nn: '07' });
  const PRE_Q = 'Gate failed: "npm test" fails on test/ledger.test.js "totals add up", which this epic did not change, and they fail the same way on develop: assert. Recommendation: Accept as pre-existing — old. How to proceed?';
  const clashing = (e, content) => { const a = buildActions(e); return { actions: [...a.slice(0, -1), { do: 'write', path: 'src/shared.js', content }, a.at(-1)], result: { total_cost_usd: 0.3 } }; };
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: clashing(E1, 'export const mode = "a";\n'), [`${E1.id}/verify-1`]: { actions: [ask(PRE_Q, ['Accept as pre-existing', 'Fix on this branch', 'Stop — epic FAILs'])] } });
  await p.go({ queue: [E1.id] });
  decide(p, E1.id, 'Accept as pre-existing');
  // The next run merges the other epic first; it changed the same lines, so E1 stops on the clash before its final check runs.
  p.scenario({ ...happy(d), [`${d.id}/build`]: clashing(d, 'export const other = "b";\n') });
  await again(p, { queue: [d.id, E1.id] });
  assert.match(p.epic(E1.id).reason, /does not merge cleanly/, p.epic(E1.id).reason);
  assert.match(gate(p, E1.id, 1).decided.used.note, /^no session ran before the epic stopped again/);
});

test('a driver killed after it picked an epic up: the resumed run goes on from the answer', async (t) => {
  const p = makeProject(t);
  const chart = addLookEpic(p);
  p.scenario(look(chart));
  await p.go({ queue: [chart.id] });
  decide(p, chart.id, ANSWERS.looksRight, SEEN);
  // As `pickUp` leaves it.
  const file = path.join(p.runDir(), 'state.json'); const s = readJson(file); const q = s.queue[0];
  s.queue = [{ ...q, state: 'QUEUED', reason: null, pickedUp: 1, pickedGates: [`gates/${chart.id}-1.json`] }];
  fs.writeFileSync(file, JSON.stringify({ ...s, gateFacts: Object.fromEntries(gateFacts(p.state, 'develop')), status: 'running', endedAt: null, stoppedBecause: null }));
  const r = await p.go({ run: p.runName(), resume: true });
  assert.equal(r.queue[0].state, 'MERGED', r.queue[0].reason);
  assert.deepEqual(order(p, chart.id), ['plan-1', 'build-1', 'audit-1', 'verify-1']);
  assert.equal(cli('status', '--project', p.project, '--json').status, 0);
});
