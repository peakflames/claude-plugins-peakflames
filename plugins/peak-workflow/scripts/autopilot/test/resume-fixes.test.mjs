// Resume from a decided gate (autopilot-poc-plan.md §10 P3.5 Part 2), all against fake-claude:
// one test per row of the gate-kind table. Each parks an epic in one run, records the owner's
// answer through `driver.mjs decide`, and checks that the next run re-enters at the named phase on
// the branch the first run left, without running an earlier session again.
// This file: the standing answer for small fixes, a requirement that lacks its test, a failed merge check, requirements read together. Shared helpers: resume-helpers.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ANSWERS, continueRun, ensureResumeGates, mergeCheckGate, ownerAnswers, status } from '../driver.mjs';
import { E1, TL, addEpic, buildActions, git, happy, makeProject, planScript, readJson, wrapupActions, wrapupScript } from './helpers.mjs';
import { gate, decide, again, ask, tools, audit, roundSpent, merged, settle, appended, confirmed, setAutoContinue } from './resume-helpers.mjs';

// ---- the final check is trusted: its fixes are listed, never refused (the trusted agent model, 3.1.0) ----

const PRE_OPTS = ['Accept as pre-existing', 'Fix on this branch', 'Stop — epic FAILs'];
const PRE_Q = 'Tests failed on test/ledger.test.js "totals add up", which this epic did not change, and they fail the same way on develop: 1 failing, expected 10 got 9. Recommendation: Accept as pre-existing — the ledger epic owns it. How to proceed?';
/** A final check that meets a test another epic owns, already failing on develop: asks the one question, then merges and lists it. */
const preExistingWrapup = (e) => {
  const a = wrapupActions(e);
  return { actions: [a[0], ask(PRE_Q, PRE_OPTS), ...a.slice(1)], result: { total_cost_usd: 1.3, result: 'Verdict: PASS\n\n## Seen but not fixed\n- test/ledger.test.js "totals add up" — fails the same way on develop: expected 10 got 9' } };
};

test('a test that already fails on develop at the final check: a full run parks with the three options; "Accept as pre-existing" goes back to the final check, which merges (#46 item 2)', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: preExistingWrapup(E1) });
  const s = await p.go();
  assert.equal(s.queue[0].state, 'PARKED');
  const g = gate(p, E1.id);
  assert.deepEqual([g.kind, g.options, g.decided, g.session], ['pre-existing', PRE_OPTS, null, 'verify-1']);
  assert.equal(decide(p, E1.id, 'Accept as pre-existing').enters, 'VERIFY');
  const r = await again(p);
  assert.deepEqual(r.steps, [`${E1.id}/verify-1`], 'nothing is planned or built again');
  assert.equal(r.state.queue[0].state, 'MERGED', r.state.queue[0].reason);
  assert.equal(gate(p, E1.id).decided.used.session, 'verify-1');
  assert.deepEqual(status(p.project, p.state).decidedForYou, [], 'the owner decided it');
});

// "Fix on this branch" (a failure that was there before) allows its fix at the merge (Pilot Light Rn6orG5, 2026-11-30).
const PRE_Q2 = PRE_Q.replace('test/ledger.test.js "totals add up"', 'test/ledger.test.js "dates sort"');
const repairOf = (e) => [{ do: 'checkout', name: e.branch }, { do: 'write', path: 'src/ledger.js', content: 'export const total = 10;\n' }, { do: 'write', path: 'test/ledger.test.js', content: "import test from 'node:test';\ntest('totals add up', () => {});\n" }, { do: 'commit', message: `fix(epic-${e.id}): the ledger total` }];
const repairing = (e) => ({ actions: [...repairOf(e), ...wrapupActions(e)], result: { result: 'Verdict: PASS' } });
const REPAIRED = ['src/ledger.js', 'test/ledger.test.js'];
const fixedBy = (p, id) => { const x = p.epic(id).fixedAtWrapup; return [x?.count, x?.files]; };

test('"Fix on this branch": the final check\'s fix merges on that answer, with the handoff counting no deferral', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
  await p.go();
  assert.equal(gate(p, E1.id).kind, 'pre-existing');
  assert.equal(decide(p, E1.id, PRE_OPTS[1]).enters, 'VERIFY');
  p.scenario({ [`${E1.id}/verify`]: repairing(E1) });
  const r = await again(p);
  assert.deepEqual(r.steps, [`${E1.id}/verify-1`]);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.deepEqual(fixedBy(p, E1.id), [0, REPAIRED]);
  assert.match(readJson(p.dir(E1.id, 'check-verify-1.json')).checks.find((c) => c.name === 'no-waivers').evidence.countLine, /^Count: 0 /);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /Fixed by the final check, checked by itself: src\/ledger\.js, test\/ledger\.test\.js\./);
});

test('"Fix on this branch" and then "Accept as pre-existing": the first answer still allows its fix, also past a technical stop', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
  await p.go();
  const tip = git(p.clone, 'rev-parse', E1.branch);
  decide(p, E1.id, PRE_OPTS[1]);
  // It makes the fix, then meets the second failure: parked, and the branch is put back.
  p.scenario({ [`${E1.id}/verify`]: { actions: [...repairOf(E1), ask(PRE_Q2, PRE_OPTS)] } });
  await again(p);
  assert.deepEqual([gate(p, E1.id, 2).kind, git(p.clone, 'rev-parse', E1.branch)], ['pre-existing', tip], p.epic(E1.id).reason);
  decide(p, E1.id, PRE_OPTS[0], { n: 2 });
  p.scenario({ [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
  await again(p);
  const g3 = gate(p, E1.id, 3);
  assert.deepEqual([g3.kind, g3.phase, g3.technical], ['resume', 'VERIFY', true], p.epic(E1.id).reason);
  setAutoContinue(p, 1);
  assert.equal(continueRun(p.state, { by: 'Pat Owner' }).continued.length, 1);
  p.scenario({ [`${E1.id}/verify`]: repairing(E1) });
  await again(p);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.deepEqual(fixedBy(p, E1.id), [0, REPAIRED]);
});

test('"Fix on this branch" still allows its fix after a catch-up session settled a clash on the branch', async (t) => {
  const p = makeProject(t);
  const d = addEpic(p.project, { id: 'Lg7Cfg2', slug: 'config', name: 'Config file', nn: '07' });
  const clashing = (e, content) => { const a = buildActions(e); return { actions: [...a.slice(0, -1), { do: 'write', path: 'src/shared.js', content }, a.at(-1)], result: { total_cost_usd: 0.3 } }; };
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: clashing(E1, 'export const mode = "a";\n'), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] }, ...happy(d), [`${d.id}/build`]: clashing(d, 'export const other = "b";\n') });
  const s = await p.go({ queue: [E1.id, d.id] });
  assert.deepEqual(s.queue.map((q) => q.state), ['PARKED', 'MERGED'], s.queue.map((q) => q.reason).join(' | '));
  decide(p, E1.id, PRE_OPTS[1]);
  assert.deepEqual(ensureResumeGates(p.state), [`${E1.id}-2.json`]);
  decide(p, E1.id, ANSWERS.resume, { n: 2 });
  p.scenario({ [`${E1.id}/catchup`]: settle('src/shared.js', 'export const mode = "a";\nexport const other = "b";\n'), [`${E1.id}/verify`]: repairing(E1) });
  const r = await again(p, { queue: [E1.id] });
  assert.deepEqual(r.steps, ['catchup-1', 'verify-1'].map((x) => `${E1.id}/${x}`));
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.deepEqual(fixedBy(p, E1.id), [0, REPAIRED]);
});

test('a fix after "Accept as pre-existing", and after "Start over": the final check is trusted, so it merges and is listed', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
  await p.go();
  decide(p, E1.id, PRE_OPTS[0]);
  p.scenario({ [`${E1.id}/verify`]: repairing(E1) });
  await again(p);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.deepEqual(fixedBy(p, E1.id), [0, REPAIRED]);

  const q = makeProject(t);
  q.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
  await q.go();
  decide(q, E1.id, PRE_OPTS[1]);
  q.scenario({ [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
  await again(q);
  decide(q, E1.id, ANSWERS.startOver, { n: 2 });
  q.scenario({ ...happy(E1), [`${E1.id}/verify`]: repairing(E1) });
  const r = await again(q);
  assert.ok(r.steps.includes(`${E1.id}/build-1`), r.steps.join(' '));
  assert.equal(q.epic(E1.id).state, 'MERGED', q.epic(E1.id).reason);
  assert.deepEqual(fixedBy(q, E1.id), [0, REPAIRED]);
});

const testFile = `test/${E1.slug}.test.js`;
const testLines = (body = '') => E1.tors.map((t) => `test('${t} is met', ${body ? 'async ' : ''}() => {${body}});`).join('\n');
const wrappedTest = { do: 'write', path: testFile, content: `import test from 'node:test';\nif (false) {\n${testLines()}\n}\n` };

test('"Fix on this branch" answered before a repair: the next final check\'s fix merges, and a test it made check less is listed, not refused', async (t) => {
  for (const weak of [false, true]) {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
    await p.go();
    decide(p, E1.id, PRE_OPTS[1]);
    // The final check fails, its repair commits to the branch, and the second one asks about another failure.
    const failed = { actions: [], result: { result: 'Verdict: FAIL\nTOR-01-Hd3Yc8L: the description is trimmed' } };
    p.scenario({ [`${E1.id}/verify-1`]: failed, [`${E1.id}/fix`]: { actions: [{ do: 'checkout', name: E1.branch }, { do: 'write', path: 'src/trim.js', content: 'export const trim = false;\n' }, { do: 'commit', message: `fix(epic-${E1.id}): trim` }] }, [`${E1.id}/verify-2`]: { actions: [ask(PRE_Q2, PRE_OPTS)] } });
    await again(p);
    assert.equal(gate(p, E1.id, 2).kind, 'pre-existing', p.epic(E1.id).reason);
    decide(p, E1.id, PRE_OPTS[0], { n: 2 });
    const weaker = [{ do: 'checkout', name: E1.branch }, wrappedTest, { do: 'commit', message: `fix(epic-${E1.id}): weaker` }];
    p.scenario({ [`${E1.id}/verify`]: weak ? { actions: [...weaker, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } : repairing(E1) });
    await again(p);
    assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
    if (weak) assert.deepEqual(p.epic(E1.id).fixedAtWrapup.weakened, [{ path: testFile, what: ['has a check that never runs'], reason: null }]);
    else assert.deepEqual(fixedBy(p, E1.id), [0, REPAIRED]);
  }
});

const FIXQ = 'Console error on the home page: 404 for /favicon.ico. Recommendation: Fix now — a one-line link tag. How to proceed?';
const FIXOPTS = ['Fix now (Recommended)', 'Leave as is', 'Stop — epic FAILs'];
const smallFix = (files) => [{ do: 'checkout', name: E1.branch }, ...files.map((f) => ({ do: 'write', path: f, content: 'export const fixed = 1;\n' })), { do: 'commit', message: `fix(epic-${E1.id}): what the verifier found` }];

test('a fix the verifier recommends is taken: no stop, and listed afterwards with what it asked', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(FIXQ, FIXOPTS), ...smallFix(['src/favicon.js']), ...wrapupActions(E1, { counts: [1, 0, 0, 1, 0, 0] })], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  const [answer] = tools(p, E1.id, 'verify-1');
  assert.deepEqual(Object.values(answer.hookSpecificOutput.updatedInput.answers), ['Fix now (Recommended)']);
  assert.match(answer.hookSpecificOutput.permissionDecisionReason, /answered with your own recommendation.*list every file you change in your final report/);
  assert.deepEqual([e.fixedAtWrapup.count, e.fixedAtWrapup.files, e.fixedAtWrapup.asked], [1, ['src/favicon.js'], [{ question: FIXQ, tor: null, answer: 'Fix now (Recommended)' }]]);
  assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)), 'the owner is not asked');
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /Fixed by the final check, checked by itself: src\/favicon\.js\. What it asked, answered with its own recommendation: "Console error on the home page: 404 for \/favicon\.ico\./);
});

test('a verifier fix of 90 lines in 6 files outside docs/ merges in a full run and a provisional one, and every file is listed', async (t) => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `src/${x}.js`);
  const big = [{ do: 'checkout', name: E1.branch }, ...files.map((f, i) => ({ do: 'write', path: f, content: Array.from({ length: 15 }, (_, k) => `export const l${i}_${k} = ${k};`).join('\n') + '\n' })), { do: 'commit', message: `fix(epic-${E1.id}): what the verifier found` }];
  for (const mode of ['full', 'provisional']) {
    const p = makeProject(t, { config: { mode } });
    p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(FIXQ, FIXOPTS), ...big, ...wrapupActions(E1, { counts: [1, 0, 0, 1, 0, 0] })], result: { result: 'Verdict: PASS' } } });
    await p.go();
    const e = p.epic(E1.id);
    assert.equal(e.state, 'MERGED', `${mode}: ${e.reason}`);
    assert.deepEqual(e.fixedAtWrapup.files, files, mode);
    assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)), `${mode}: nobody is asked`);
    assert.equal(readJson(p.dir(E1.id, 'check-verify-1.json')).pass, true);
  }
});

test('a driver killed after a re-check was decided and before the merge: the kept work is merged and checked, nothing is asked', async (t) => {
  const p = redAfterMerge(t);
  await p.go({ run: confirmed(p, 0) });
  const g = gate(p, E1.id); const run = p.runName(); const file = path.join(p.runDir(), 'state.json');
  assert.equal(g.phase, 'CHECK_VERIFY', p.epic(E1.id).reason);
  fs.rmSync(path.join(p.clone, 'ledger.json'));
  fs.writeFileSync(path.join(p.state, 'gates', `${E1.id}-1.json`), JSON.stringify({ ...g, decided: { answer: ANSWERS.resume, by: 'Pat Owner', standing: true, used: { run, phase: 'CHECK_VERIFY' } } }));
  const s = readJson(file); const q = s.queue.find((x) => x.id === E1.id);
  Object.assign(q, { state: 'CHECK_VERIFY', reason: null, endedAt: null, recheck: { gate: `gates/${E1.id}-1.json` }, resumed: { gate: `gates/${E1.id}-1.json`, kind: 'resume', answer: ANSWERS.resume, by: 'Pat Owner', phase: 'CHECK_VERIFY', branch: g.branch, branchTip: g.branchTip, fromRun: run, verifiedTip: g.verifiedTip, verifyStep: g.verifyStep, standing: true, unasked: 'standing' } });
  fs.writeFileSync(file, JSON.stringify({ ...s, status: 'running', endedAt: null, stoppedBecause: null }));
  const before = p.steps().length;
  await p.go({ run, resume: true });
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.equal(git(p.clone, 'rev-parse', 'develop~1^2'), g.verifiedTip);
  assert.equal(p.steps().length, before, 'no session');
});

test('a merge check an earlier autopilot refused under a rule since dropped (a small-fix limit, files nobody allowed): its gate checks the kept merge again', () => {
  for (const evidence of [['the fix made on the standing answer changes 4 files (the limit is 3): tests/a.cs, tests/b.cs, tests/c.cs, tests/d.cs'], ['commits added during verify touch files outside docs/: src/a.js']]) {
    const g = mergeCheckGate('L', { checks: [{ name: 'verdict', pass: false, evidence }] }, { verifiedTip: 'abc' });
    assert.deepEqual([g.phase, g.technical, g.approvesFix, g.scope], ['CHECK_VERIFY', true, undefined, undefined]);
    assert.match(g.question, /held back a fix it made under a rule that has since been dropped\. The merge was undone and its work is kept\. Check the merge again\?$/);
  }
  const req = mergeCheckGate('L', { checks: [{ name: 'verdict', pass: false, evidence: ['the fix made on the standing answer changes a requirement file (docs/requirements/01-a.feature.md)'] }] }, { verifiedTip: 'abc' });
  assert.equal(req.phase, 'VERIFY', 'a requirement file changed outside an amendment is still refused');
});

test('a failed merge check an earlier driver parked with no gate and no usable undone merge: the gate runs the final check again', async (t) => {
  const p = redAfterMerge(t);
  await p.go();
  assert.match(p.epic(E1.id).reason, /^merge gate failed \(tests-green-on-integration\)/);
  asLegacy(p, E1.id);
  for (const ref of p.epic(E1.id).rejected) git(p.clone, 'update-ref', '-d', ref);
  fs.rmSync(path.join(p.clone, 'ledger.json'));
  assert.deepEqual(ensureResumeGates(p.state), [`${E1.id}-1.json`]);
  const g = gate(p, E1.id);
  assert.deepEqual([g.phase, g.technical, g.verifiedTip], ['VERIFY', true, undefined]);
  assert.match(g.question, /the tests failed once its work was merged\. It was not merged\. Run the final check again\?/);
});

/** As an earlier driver left a failed merge check: rolled back, parked, and no gate written. */
function asLegacy(p, id) {
  for (const f of fs.readdirSync(path.join(p.state, 'gates')).filter((f) => f.startsWith(`${id}-`))) fs.rmSync(path.join(p.state, 'gates', f));
  git(p.clone, 'update-ref', '-d', `refs/autopilot/verified/${id}`);
}

// ---- a requirement that only lacks its test, and the final check's own repair (issue #41 B5) ------

const TORQ = `${E1.tors[0]} is FAIL: no test mirrors the Then; the code itself looks right. Recommendation: Fix now — one small test. How to proceed?`;
const TOROPTS = ['Fix now', 'Defer — depends on a later epic', 'The requirement may be wrong, not the code', 'Stop — epic FAILs'];
const addTest = (files) => [{ do: 'checkout', name: E1.branch }, ...files.map((f) => ({ do: 'write', path: f, content: "import test from 'node:test';\ntest('the Then holds', () => {});\n" })), { do: 'commit', message: `test(epic-${E1.id}): the test the requirement lacked` }];
// One undisclosed deferral, fixed at the final check: its mark stays in the count (wrapup-epic Step 1.4b).
const UNDISCLOSED_FIXED = { counts: [1, 1, 0, 1, 0, 0] };

test('a requirement that only lacks its test: the final check adds the test on its own recommendation and the epic merges', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(TORQ, TOROPTS), ...addTest(['test/then.test.js']), ...wrapupActions(E1, UNDISCLOSED_FIXED)], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  const [answer] = tools(p, E1.id, 'verify-1');
  assert.deepEqual(Object.values(answer.hookSpecificOutput.updatedInput.answers), ['Fix now']);
  assert.deepEqual([e.fixedAtWrapup.files, e.fixedAtWrapup.asked], [['test/then.test.js'], [{ question: TORQ, tor: E1.tors[0], answer: 'Fix now' }]]);
  assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)), 'the owner is not asked');
});

test('a requirement the final check judged FAIL, fixed in the product itself: merged, and the product file is listed', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(TORQ, TOROPTS), ...addTest(['test/then.test.js', 'src/patch.js']), ...wrapupActions(E1, UNDISCLOSED_FIXED)], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual(e.fixedAtWrapup.files, ['src/patch.js', 'test/then.test.js']);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /Fixed by the final check, checked by itself: src\/patch\.js, test\/then\.test\.js\./);
});

// ---- a failed merge check keeps the final check's work and always asks (issue #35) -----------------

/** A final check that passes, and a test command that fails while ledger.json (git-ignored) is in the clone. */
function redAfterMerge(t, mode = 'full') {
  const p = makeProject(t, { config: { testCommand: 'test ! -e ledger.json', mode } });
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [{ do: 'exec', cmd: 'touch ledger.json' }, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  return p;
}

test('tests red only once the final check\'s work is merged: a technical gate; the standing answer checks the merge again, with no new final check', async (t) => {
  const p = redAfterMerge(t);
  await p.go();
  const e1 = p.epic(E1.id);
  assert.deepEqual([e1.state, e1.reason], ['PARKED', 'merge gate failed (tests-green-on-integration); develop rolled back']);
  const g = gate(p, E1.id);
  assert.deepEqual([g.kind, g.phase, g.technical, g.approvesFix ?? false, g.artifacts], ['resume', 'CHECK_VERIFY', true, false, [`${p.rel()}/epics/${E1.id}/check-verify-1.json`]]);
  assert.match(g.question, /the final check passed, but the tests failed once its work was merged\. The merge was undone and its work is kept\. Check the merge again\?$/);
  assert.doesNotMatch(`${g.question} ${g.why}`, /\/peak-workflow|CHECK_VERIFY|\.json/, 'in the owner\'s words');
  assert.equal(e1.verifiedKept, `refs/autopilot/verified/${E1.id}`);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /the final check's work is kept in the clone at `refs\/autopilot\/verified\/Lg1Csv7`/);
  // Its verified lines, Complete status and handoff are in the kept commit, not on develop.
  assert.match(git(p.clone, 'show', `${g.verifiedTip}:docs/implementation-plan/status/epic-${E1.id}.md`), /status: Complete/);
  assert.equal(merged(p, g.verifiedTip), false);

  fs.rmSync(path.join(p.clone, 'ledger.json'));
  setAutoContinue(p, 2);
  const c = continueRun(p.state, { by: 'Pat Owner' });
  assert.deepEqual(c.continued.map((x) => [x.gate, x.enters, x.did]), [[`gates/${E1.id}-1.json`, 'CHECK_VERIFY', 'checked the final check\'s merge again']]);
  p.scenario({});
  const r = await again(p);
  assert.deepEqual(r.steps, [], 'no session');
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.equal(git(p.clone, 'rev-parse', 'develop~1^2'), g.verifiedTip);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', 'develop~1'), `Merge branch '${E1.branch}' into develop`);
});

test('tests that fail once on the merge and pass when run again: merged, listed, and nothing undone (Pilot Light eMVpUZs)', async (t) => {
  const p = makeProject(t, { config: { testCommand: 'if [ -e ledger.json ]; then rm ledger.json; echo "612 pass, a warning"; exit 1; fi' } });
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [{ do: 'exec', cmd: 'touch ledger.json' }, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)), 'nobody is asked');
  const tests = readJson(p.dir(E1.id, 'check-verify-1.json')).checks.find((c) => c.name === 'tests-green-on-integration');
  assert.deepEqual([tests.pass, tests.evidence.retried.tries.map((x) => x.pass)], [true, [false, true]]);
  assert.match(tests.evidence.retried.firstTail, /612 pass, a warning/);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'events.jsonl'), 'utf8'), /"type":"merge-retried"/);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /The tests failed once after Lg1Csv7 was merged and passed when run again: a flaky test, or a rare fault/);
});

test('a provisional run: tests red once the final check\'s work is merged keep that work and ask the same way; nothing is taken on the run\'s own say (Step 6)', async (t) => {
  const p = redAfterMerge(t, 'provisional');
  await p.go();
  assert.equal(readJson(path.join(p.runDir(), 'state.json')).mode, 'provisional');
  const e1 = p.epic(E1.id);
  assert.deepEqual([e1.state, e1.reason, e1.verifiedKept], ['PARKED', 'merge gate failed (tests-green-on-integration); develop rolled back', `refs/autopilot/verified/${E1.id}`]);
  const g = gate(p, E1.id);
  assert.deepEqual([g.kind, g.phase, g.technical, g.decided ?? null], ['resume', 'CHECK_VERIFY', true, null], 'a technical stop: the provisional run does not answer it');
  assert.match(g.question, /The merge was undone and its work is kept\. Check the merge again\?$/);
  assert.equal(merged(p, g.verifiedTip), false);
  fs.rmSync(path.join(p.clone, 'ledger.json'));
  decide(p, E1.id, ANSWERS.resume);
  p.scenario({});
  const r = await again(p);
  assert.deepEqual(r.steps, [], 'no session');
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.equal(git(p.clone, 'rev-parse', 'develop~1^2'), g.verifiedTip);
});

test('the integration line moved before the re-check: the kept work merges onto the new tip', async (t) => {
  const p = redAfterMerge(t);
  await p.go();
  assert.equal(gate(p, E1.id).phase, 'CHECK_VERIFY');
  fs.rmSync(path.join(p.clone, 'ledger.json'));
  // The owner commits to develop meanwhile: the next run brings the clone up to it.
  fs.writeFileSync(path.join(p.project, 'src', 'other.js'), 'export const other = 1;\n');
  git(p.project, 'add', '-A'); git(p.project, 'commit', '-q', '-m', 'feat: other work');
  const moved = git(p.project, 'rev-parse', 'develop');
  decide(p, E1.id, ANSWERS.resume);
  p.scenario({});
  const r = await again(p);
  assert.deepEqual(r.steps, []);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.deepEqual(git(p.clone, 'rev-list', '--parents', '-n', '1', 'develop~1').split(' ').slice(1), [moved, gate(p, E1.id).verifiedTip]);
});

test('the kept work no longer merges at the re-check: the epic parks with a gate to run the final check again, nothing merged', async (t) => {
  const p = redAfterMerge(t);
  await p.go();
  fs.rmSync(path.join(p.clone, 'ledger.json'));
  // A commit on develop that conflicts with the kept work's architecture.md, but not with the branch as built.
  fs.writeFileSync(path.join(p.project, 'docs', 'architecture.md'), '# Architecture\n\nSomeone else.\n');
  git(p.project, 'add', '-A'); git(p.project, 'commit', '-q', '-m', 'docs: architecture by hand');
  const before = git(p.project, 'rev-parse', 'develop');
  decide(p, E1.id, ANSWERS.resume);
  p.scenario({});
  const r = await again(p);
  assert.deepEqual(r.steps, []);
  const e = p.epic(E1.id);
  assert.equal(e.state, 'PARKED');
  assert.match(e.reason, /^the final check's kept work could not be merged again: it conflicts with develop as it now is$/);
  assert.equal(git(p.clone, 'rev-parse', 'develop'), before, 'nothing merged');
  assert.equal(git(p.clone, 'status', '--porcelain'), '', 'no merge left half done');
  const g2 = gate(p, E1.id, 2);
  assert.deepEqual([g2.kind, g2.phase, g2.technical], ['resume', 'VERIFY', true]);
  assert.match(g2.question, /its work could not be merged again \(it conflicts with develop as it now is\)\. Run the final check again\?/);
});

test('a status file missing a verified line: a technical gate that runs the final check again, answered by the standing answer', async (t) => {
  const p = makeProject(t);
  const unmarked = wrapupActions(E1).map((a) => (a.do === 'exec' && a.cmd.includes('--pass') ? { ...a, cmd: `${TL} mark ${E1.id} --pass ${E1.tors.slice(1).join(' ')}` } : a));
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: unmarked, result: { result: 'Verdict: PASS' } } });
  await p.go();
  assert.match(p.epic(E1.id).reason, /^merge gate failed \(sidecar-on-integration[,)]/);
  const g = gate(p, E1.id);
  assert.deepEqual([g.phase, g.technical, g.verifiedTip ?? null], ['VERIFY', true, null]);
  assert.match(g.question, /the epic's status file does not record every requirement as verified\. It was not merged\. Run the final check again\?/);
  setAutoContinue(p, 1);
  assert.deepEqual(continueRun(p.state, { by: 'Pat Owner' }).continued.map((x) => [x.enters, x.did]), [['VERIFY', 'ran the final check again']]);
  p.scenario({ [`${E1.id}/verify`]: wrapupScript(E1) });
  const r = await again(p);
  assert.deepEqual(r.steps, [`${E1.id}/verify-1`]);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
});

test('a missing test and an ordinary fix in one final check: both answers are taken, both files are listed, and the referee\'s record is not', async (t) => {
  const p = makeProject(t);
  fs.writeFileSync(path.join(p.project, 'test', 'old.test.js'), "import test from 'node:test';\ntest('passes', () => {});\n");
  git(p.project, 'add', '-A'); git(p.project, 'commit', '-q', '-m', 'test: an existing test');
  const intoExisting = [{ do: 'checkout', name: E1.branch }, { do: 'write', path: '.autopilot/test-changes.jsonl', content: '{"path":"test/old.test.js","reason":"the Then had no test"}\n' },
    { do: 'exec', cmd: "printf \"test('the Then holds', () => {});\\n\" >> test/old.test.js" }, { do: 'commit', message: 'test(epic-' + E1.id + '): the test the requirement lacked' }];
  p.scenario({ ...happy(E1), [E1.id + '/verify']: { actions: [ask(FIXQ, FIXOPTS), ask(TORQ, TOROPTS), ...intoExisting, ...smallFix(['src/favicon.js']), ...wrapupActions(E1, { counts: [2, 1, 0, 2, 0, 0] })], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual([e.fixedAtWrapup.files, e.fixedAtWrapup.asked.length], [['src/favicon.js', 'test/old.test.js'], 2]);
});

test('an undisclosed deferral no fix covers still fails the merge gate', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: wrapupActions(E1, { counts: [1, 1, 0, 0, 0, 0] }), result: { result: 'Verdict: PASS' } } });
  await p.go();
  assert.equal(p.epic(E1.id).state, 'PARKED');
  assert.deepEqual(readJson(p.dir(E1.id, 'check-verify-1.json')).checks.filter((c) => !c.pass).map((c) => c.name), ['no-waivers']);
});

test('the final check keeps its own fix round when the build\'s checks spent theirs', async (t) => {
  const p = makeProject(t);
  p.scenario({
    ...roundSpent(E1), [`${E1.id}/verify-1`]: { actions: [], result: { result: `Verdict: FAIL\n${E1.tors[2]}: the description is trimmed` } },
    [`${E1.id}/fix-2`]: { actions: [{ do: 'write', path: 'src/fix.js', content: 'export const fixed = true;\n' }, { do: 'commit', message: `fix(epic-${E1.id}): keep the description verbatim` }] },
    [`${E1.id}/verify`]: wrapupScript(E1),
  });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual([e.fixRounds, e.verifyFixRounds], [1, 1]);
  assert.deepEqual(p.steps(), ['plan-1', 'build-1', 'fix-1', 'audit-1', 'verify-1', 'fix-2', 'audit-2', 'verify-2'].map((s) => `${E1.id}/${s}`));
});

test('a final check that fails again after its fix round asks the owner, keeps the branch, and repairs once more on their answer', async (t) => {
  const p = makeProject(t);
  const still = `Verdict: FAIL\n${E1.tors[2]}: the description is still trimmed`;
  p.scenario({
    ...happy(E1), [`${E1.id}/plan-fix`]: planScript(E1),
    [`${E1.id}/verify-1`]: { actions: [], result: { result: `Verdict: FAIL\n${E1.tors[2]}: the description is trimmed` } },
    [`${E1.id}/fix`]: { actions: [{ do: 'write', path: 'src/fix.js', content: 'export const fixed = 1;\n' }, { do: 'commit', message: `fix(epic-${E1.id}): first try` }] },
    [`${E1.id}/verify-2`]: { actions: [], result: { result: still } },
  });
  await p.go();
  const e = p.epic(E1.id);
  assert.deepEqual([e.state, e.reason], ['PARKED', 'verify-2 FAIL after the fix round: Verdict: FAIL']);
  const tip = git(p.clone, 'rev-parse', E1.branch);
  const g = gate(p, E1.id);
  assert.deepEqual([g.kind, g.phase, g.options, g.branchTip], ['resume', 'FIX_BUILD', [ANSWERS.resume, ANSWERS.startOver], tip]);
  assert.match(g.question, /the final check still finds a requirement not met, after one repair \("Verdict: FAIL"\)\. Repair it once more\?/);

  // An epic an earlier driver left FAILED there, with nothing to answer, gets the same question.
  fs.rmSync(path.join(p.state, 'gates', `${E1.id}-1.json`));
  const file = path.join(p.state, 'epics.json'); const recs = readJson(file);
  recs[E1.id].state = 'FAILED';
  fs.writeFileSync(file, JSON.stringify(recs, null, 2));
  assert.deepEqual(ensureResumeGates(p.state), [`${E1.id}-1.json`]);
  assert.deepEqual([gate(p, E1.id).kind, gate(p, E1.id).phase, gate(p, E1.id).question], [g.kind, g.phase, g.question]);

  assert.equal(decide(p, E1.id, ANSWERS.resume).enters, 'FIX_BUILD');
  p.scenario({ [`${E1.id}/plan-fix`]: planScript(E1), [`${E1.id}/fix`]: { actions: [{ do: 'checkout', name: E1.branch }, { do: 'write', path: 'src/fix.js', content: 'export const fixed = 2;\n' }, { do: 'commit', message: `fix(epic-${E1.id}): second try` }] }, [`${E1.id}/verify`]: wrapupScript(E1) });
  const r = await again(p);
  assert.deepEqual(r.steps, ['fix-1', 'audit-1', 'verify-1'].map((s) => `${E1.id}/${s}`), 'nothing is planned or built again');
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.match(fs.readFileSync(p.dir(E1.id, 'fix-1', 'prompt.md'), 'utf8'), /the description is still trimmed/);
  assert.ok(merged(p, tip), 'on the branch the first run left');
});

test('a requirement file changed outside an amendment is still refused, and the question says the next step; a test that checks less is only listed', async (t) => {
  const p = makeProject(t);
  const weaken = [{ do: 'checkout', name: E1.branch }, { do: 'exec', cmd: `f=$(grep -l assert test/*.test.js | head -1); sed -i.bak '/assert\\./d' "$f"; rm -f "$f.bak"; git add -A test` }, { do: 'write', path: 'docs/requirements/note.md', content: 'changed\n' }, { do: 'commit', message: `fix(epic-${E1.id}): quieter` }];
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(FIXQ, FIXOPTS), ...weaken, ...wrapupActions(E1, { counts: [1, 0, 0, 1, 0, 0] })], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'PARKED');
  assert.equal(e.reason, 'merge gate failed (verdict: the final check changed a requirement file outside an approved amendment); develop rolled back');
  const evidence = readJson(p.dir(E1.id, 'check-verify-1.json')).checks.find((c) => c.name === 'verdict').evidence;
  assert.deepEqual(evidence, ['changes a requirement file outside an approved amendment (docs/requirements/note.md)']);
  const g = gate(p, E1.id);
  assert.deepEqual([g.phase, g.technical, g.approvesFix ?? false, g.verifiedTip ?? null], ['VERIFY', true, false, null]);
  assert.match(g.question, /it changed a requirement file outside an approved amendment\. It was not merged\. Run the final check again\?/);
  assert.match(g.why, /^next: "Resume from where it stopped" runs the final check again/);
});

test('three fixes the verifier recommends in one final check: all taken, none past a count', async (t) => {
  const p = makeProject(t);
  const qs = [FIXQ, FIXQ.replace('favicon.ico', 'logo.png'), FIXQ.replace('favicon.ico', 'robots.txt')];
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [...qs.map((q) => ask(q, FIXOPTS)), ...smallFix(['src/favicon.js']), ...wrapupActions(E1, { counts: [3, 0, 0, 3, 0, 0] })], result: { result: 'Verdict: PASS' } } });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual(e.fixedAtWrapup.asked.map((x) => x.question), qs);
  assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)));
});

// A test the final check changed that checks less, by a measure the line count does not show: merged, and listed with its reason.
const withFixture = { actions: [...buildActions(E1, { commit: false }), { do: 'write', path: 'test/fixtures/rows.json', content: '[1, 2]\n' }, { do: 'commit', message: `feat(epic-${E1.id}): implement ${E1.slug}` }], result: { total_cost_usd: 0.3 } };
const onRecommendation = (fix) => ({ actions: [ask(FIXQ, FIXOPTS), { do: 'checkout', name: E1.branch }, ...fix, { do: 'commit', message: `fix(epic-${E1.id}): what the verifier found` }, ...wrapupActions(E1, { counts: [1, 0, 0, 1, 0, 0] })], result: { result: 'Verdict: PASS' } });
const WHY = 'the test pinned the button label; TOR-01 fixes only that a save is offered';

for (const [what, fix, listed] of [
  ['wraps the checks in `if (false)`, with its reason', [wrappedTest, { do: 'write', path: '.autopilot/test-changes.jsonl', content: `${JSON.stringify({ path: testFile, reason: WHY })}\n` }], [{ path: testFile, what: ['has a check that never runs'], reason: WHY }]],
  ['keeps the checks for one platform only (seen live: Pilot Light w2OIwOM)', [{ do: 'write', path: testFile, content: `import test from 'node:test';\nif (process.platform === 'win32') {\n${testLines()}\n}\n` }, { do: 'write', path: '.autopilot/test-changes.jsonl', content: `${JSON.stringify({ path: testFile, reason: WHY })}\n` }], [{ path: testFile, what: ['checks only on some platforms'], reason: WHY }]],
  ['moves the test out of the test directories', [{ do: 'exec', cmd: `git mv ${testFile} src/${E1.slug}-cases.js` }], [{ path: testFile, what: ['deleted'], reason: null }]],
  ['rewrites a fixture the test compares with', [{ do: 'write', path: 'test/fixtures/rows.json', content: '[1, 2, 3]\n' }], [{ path: 'test/fixtures/rows.json', what: ['rewrites an expected result'], reason: null }]],
]) {
  test(`a fix that ${what} merges and is listed`, async (t) => {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), [`${E1.id}/build`]: withFixture, [`${E1.id}/verify`]: onRecommendation(fix) });
    await p.go();
    const e = p.epic(E1.id);
    assert.equal(e.state, 'MERGED', e.reason);
    assert.deepEqual(e.fixedAtWrapup.weakened, listed);
    assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), new RegExp(`Tests it changed that now check less: ${listed[0].path.replace(/[./]/g, '\\$&')} \\(`));
  });
}

// wrapup-epic Step 1.4c: a test removed as redundant under the requirements-based testing rule, and a kept test
// cited to its requirement, are each listed on their own line, not as a test that checks less (seen live, dogfood run).
for (const [what, fix, key, listed, line] of [
  ['removes a redundant test', [{ do: 'exec', cmd: `git rm -q ${testFile}` }, { do: 'write', path: '.autopilot/test-changes.jsonl', content: `${JSON.stringify({ path: testFile, reason: 'redundant: duplicate-case; TOR-01 kept by test/other.test.js:4' })}\n` }],
    'redundant', [{ path: testFile, kind: 'duplicate-case', reason: 'TOR-01 kept by test/other.test.js:4' }], `Redundant tests removed by the final check (the project's requirements-based testing rule): ${testFile} (duplicate-case; TOR-01 kept by test/other.test.js:4).`],
  ['cites a kept test to its requirement', [{ do: 'write', path: testFile, content: `import test from 'node:test';\n// ${E1.tors[0]}\n${testLines()}\n` }, { do: 'write', path: '.autopilot/test-changes.jsonl', content: `${JSON.stringify({ path: testFile, reason: `cited: ${E1.tors[0]}` })}\n` }],
    'cited', [{ path: testFile, tors: E1.tors[0] }], `Tests it cited to their requirement: ${testFile} → ${E1.tors[0]}.`],
]) {
  test(`the final check ${what}: listed on its own line, not as checking less`, async (t) => {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), [`${E1.id}/build`]: withFixture, [`${E1.id}/verify`]: onRecommendation(fix) });
    await p.go();
    const e = p.epic(E1.id);
    assert.equal(e.state, 'MERGED', e.reason);
    assert.deepEqual([e.fixedAtWrapup[key], e.fixedAtWrapup.weakened], [listed, undefined]);
    const md = fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8');
    assert.ok(md.includes(line), md);
    assert.doesNotMatch(md, /now check less/);
  });
}

test('a fix that only waits before a click, with a new fixture beside it, merges with nothing listed as checking less', async (t) => {
  const p = makeProject(t);
  const fix = [{ do: 'write', path: testFile, content: `import test from 'node:test';\nconst settle = () => new Promise((r) => setImmediate(r));\n${testLines(' await settle(); ')}\n` }, { do: 'write', path: 'test/fixtures/more.json', content: '[3]\n' }];
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: withFixture, [`${E1.id}/verify`]: onRecommendation(fix) });
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual(e.fixedAtWrapup.files.sort(), [testFile, 'test/fixtures/more.json'].sort());
  assert.equal(e.fixedAtWrapup.weakened, undefined);
});

// ---- requirements are read against each other at planning time -----------------------------------

test('the planning session is told to check the requirements first; a plan without the "checked" line fails plan lint', async (t) => {
  const p = makeProject(t);
  p.scenario({ [`${E1.id}/plan`]: planScript(E1, { omit: ['checked'] }) });
  await p.go();
  const call = p.calls()[0];
  assert.match(appended(call), /# Autopilot planning rule: check the requirements first[\s\S]*Do any two contradict each other\?[\s\S]*Requirements checked for contradictions: none found/);
  assert.deepEqual([p.epic(E1.id).state, gate(p, E1.id).kind], ['PARKED', 'plan-lint']);
  assert.match(gate(p, E1.id).why, /missing "Requirements checked for contradictions"/);
});

test('a contradiction the planner finds is asked before any plan or build: an amendment question, answered, and the plan session picks up', async (t) => {
  const p = makeProject(t);
  const tor = E1.tors[0];
  const q = `${tor} — The tool shall import every row looks wrong: its Then contradicts ${E1.tors[1] ?? 'the header rule'}. Proposed: same title / Then: "rows after the header are imported". How to proceed?`;
  const AMEND = [`Amend ${tor} (owner approval)`, 'Implement as written', "Stop — I'll take it from here"];
  p.scenario({ [`${E1.id}/plan`]: { actions: [ask(q, AMEND)] } });
  await p.go();
  assert.deepEqual(p.steps(), [`${E1.id}/plan-1`], 'asked at planning: nothing was built');
  assert.deepEqual([p.epic(E1.id).state, gate(p, E1.id).kind, gate(p, E1.id).tor, gate(p, E1.id).session], ['PARKED', 'amendment', tor, 'plan-1']);
  assert.equal(decide(p, E1.id, AMEND[0]).enters, 'PLAN');
});

test('an approved amendment outlives a start from scratch: the new plan session is told it and the owner is not asked again (issue #41 B9)', async (t) => {
  const p = makeProject(t);
  const tor = E1.tors[0];
  const q = tor + ' — The tool shall import every row looks wrong: its Then contradicts the header rule. Proposed: same title / Then: "rows after the header are imported". How to proceed?';
  const AMEND = ['Amend ' + tor + ' (owner approval)', 'Implement as written', "Stop — I'll take it from here"];
  const asking = { actions: [ask(q, AMEND), ...planScript(E1).actions] };
  const cut = { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } };
  p.scenario({ [E1.id + '/plan']: { actions: [ask(q, AMEND)] } });
  await p.go();
  decide(p, E1.id, AMEND[0]);
  // Approved; the plan is made, and the build is then cut short. The owner starts the epic over.
  p.scenario({ [E1.id + '/plan']: asking, [E1.id + '/build']: cut });
  await again(p);
  assert.equal(gate(p, E1.id, 2).kind, 'resume');
  decide(p, E1.id, ANSWERS.startOver, { n: 2 });

  p.scenario({ [E1.id + '/plan']: asking, [E1.id + '/build']: cut });
  const r = await again(p);
  assert.deepEqual(r.steps, [E1.id + '/plan-1', E1.id + '/build-1'], 'planned again from scratch');
  assert.ok(!r.calls[0].argv.includes('--resume'), 'a new plan session');
  // The same question, asked again by the new planner, is answered from the owner's earlier approval.
  assert.deepEqual(Object.values(tools(p, E1.id, 'plan-1')[0].hookSpecificOutput.updatedInput.answers), [AMEND[0]]);
  assert.match(fs.readFileSync(p.dir(E1.id, 'plan-1', 'owner-answers.md'), 'utf8'), new RegExp('Amend ' + tor));
  assert.match(fs.readFileSync(p.dir(E1.id, 'build-1', 'owner-answers.md'), 'utf8'), new RegExp('Amend ' + tor));
  const gates = fs.readdirSync(path.join(p.state, 'gates')).map((f) => readJson(path.join(p.state, 'gates', f)));
  assert.deepEqual(gates.map((g) => g.kind), ['amendment', 'resume', 'resume'], 'no second amendment question');
  assert.ok(!gates[0].superseded && !gates[0].void, 'the amendment stands');
  assert.deepEqual(ownerAnswers(p.state, E1.id).map((a) => [a.gateKind, a.answer]), [['amendment', AMEND[0]]]);
});
