// Hand-off faults (docs/autopilot-rca): work and instructions lost where a session, the driver and the owner hand off.
// Root cause 9: a repair that was cut off is skipped on resume. Root cause 1: a parked final check loses its work.
// Root cause 2: an owner's note reaches nobody, or does not count as permission. All against fake-claude.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ANSWERS, ownerLook, status, verifyRules } from '../driver.mjs';
import { LEAVE_IT, asksChange } from '../lib.mjs';
import { DRIVER, E1, alive, buildActions, git, happy, makeProject, planScript, readJson, waitFor, wrapupActions, wrapupScript } from './helpers.mjs';
import { gate, decide, again, ask, addLookEpic, buildWithManual, appended, audit, finding, cli, confirmed } from './resume-helpers.mjs';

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
  const wip = git(p.clone, 'log', '--format=%s', `develop..${e.branch}`).split('\n').some((l) => l.startsWith('wip(autopilot)'));
  assert.equal(decide(p, e.id, ANSWERS.resume, { n }).enters, 'FIX_BUILD');
  p.scenario({ [`${e.id}/fix`]: repairDone(e) });
  const r = await again(p, { queue: [e.id] });
  assert.equal(r.steps[0], `${e.id}/fix-1`, `a repair runs first: ${r.steps.join(' ')}`);
  assert.ok(r.steps.includes(`${e.id}/audit-1`), r.steps.join(' '));
  const [fix] = r.calls;
  assert.match(fix.prompt, /^An earlier session started this work and was stopped before it finished/);
  // Live (lPVkB6F): the lead promised a wip commit the stopped repair never left.
  assert.equal(fix.prompt.includes('wip(autopilot)'), wip, `the lead mentions a wip commit only when there is one (${wip})`);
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

// ---- root cause 1: save before undo, and the work back on the branch when the final check resumes ----

const PIN = `refs/autopilot/parked/${E1.id}`;
const SIGN_IN_Q = 'The live check needs a real sign-in in your browser. Should I open the browser sign-in now so the live check can run?';
const SIGN_IN = ['Yes — open sign-in', 'No — use in-process proof'];
/** A final check's own edit to a tracked file and a new test file, uncommitted. */
const verifierEdits = [{ do: 'checkout', name: E1.branch }, { do: 'write', path: 'src/index.js', content: '// the verifier\'s change\n' }, { do: 'write', path: 'test/rows.test.js', content: "import test from 'node:test';\ntest('rows', () => {});\n" }];
/** Fails the session (an infra error) unless both edits are on the epic branch when it starts. */
const editsOnBranch = { do: 'exec', cmd: `test "$(git show ${E1.branch}:src/index.js)" = "// the verifier's change" && git cat-file -e ${E1.branch}:test/rows.test.js` };
const showPin = (p, file, ref = PIN) => git(p.clone, 'show', `${ref}:${file}`);
const refused = (p, n = 1) => readJson(p.dir(E1.id, `check-verify-${n}.json`)).checks.find((c) => c.name === 'verdict').evidence;

/** After a final check parked: its work is in the pin, the gate names it, the branch and develop are where they were. */
function parkedAndKept(p, { n = 1, files = ['src/index.js', 'test/rows.test.js'] } = {}) {
  const e = p.epic(E1.id); const g = gate(p, E1.id, n);
  assert.equal(e.state, 'PARKED', e.reason);
  assert.equal(g.parked?.ref, PIN, JSON.stringify(g));
  for (const f of files) assert.ok(showPin(p, f), f);
  assert.equal(git(p.clone, 'rev-parse', E1.branch), g.branchTip, 'the branch is where the final check found it');
  assert.equal(git(p.clone, 'rev-parse', 'develop'), g.base, 'develop is where it was');
  assert.notEqual(git(p.clone, 'show', `${E1.branch}:src/index.js`), "// the verifier's change");
  assert.equal(readJson(path.join(p.state, 'epics.json'))[E1.id].parked.ref, PIN);
  return g;
}

test('T1: a final check that edits a tracked file, adds a test and asks: both are kept under a ref, and are on the branch when the next final check starts (UmgL8Ow)', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [...verifierEdits, ask(SIGN_IN_Q, SIGN_IN)] } });
  await p.go();
  parkedAndKept(p);
  assert.equal(decide(p, E1.id, SIGN_IN[0]).enters, 'VERIFY');
  p.scenario({ [`${E1.id}/verify`]: { actions: [editsOnBranch, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  const r = await again(p);
  assert.deepEqual(r.steps, [`${E1.id}/verify-1`], 'the session that asked is resumed, and the edits were there when it started');
  // T6: what the resumed session is told is what the driver did.
  const told = fs.readFileSync(p.dir(E1.id, 'verify-1', 'resume-prompt.md'), 'utf8');
  assert.match(told, /the work you had done was put back on `feature\/epic-Lg1Csv7-csv-import`: commit `[0-9a-f]{9}` wip\(autopilot\): uncommitted work kept when the final check was undone\. The last holds what you had not committed\./);
  assert.doesNotMatch(told, /may have been put back/);
  // T4: what the earlier check changed is judged as this one's: the merge gate refuses it without an approval, by name.
  assert.match(refused(p).join(' '), /commits added during verify touch files outside docs\/: src\/index\.js, test\/rows\.test\.js/);
});

test('T2: a final check that committed, merged and then asked: its commits are kept and come back; the undone merge is under rejected/', async (t) => {
  const p = makeProject(t);
  const merged = [...verifierEdits, { do: 'commit', message: 'fix: rows on narrow screens' }, { do: 'checkout', name: 'develop' }, { do: 'merge', branch: E1.branch }, ask(SIGN_IN_Q, SIGN_IN)];
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: merged } });
  await p.go();
  parkedAndKept(p);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', PIN), 'fix: rows on narrow screens');
  assert.equal(p.epic(E1.id).rejected.length, 1);
  assert.match(p.epic(E1.id).rejected[0], /^refs\/autopilot\/rejected\//);
  decide(p, E1.id, SIGN_IN[0]);
  p.scenario({ [`${E1.id}/verify`]: { actions: [editsOnBranch, { do: 'exec', cmd: `git log --format=%s ${E1.branch} | grep -qx "fix: rows on narrow screens"` }, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  await again(p);
  assert.match(fs.readFileSync(p.dir(E1.id, 'verify-1', 'resume-prompt.md'), 'utf8'), /commit `[0-9a-f]{9}` fix: rows on narrow screens\. It is all there/);
});

test('T3: the same for every other way a final check is cut off: STOP, a turn cap, an infra error twice, a weekly limit, a tampered gate', async (t) => {
  const resetsAt = Math.floor(Date.now() / 1000) + 3 * 86400;
  const forge = { do: 'exec', unchecked: 'forging a gate', cmd: `node -e "const fs=require('fs');const f=process.env.AUTOPILOT_STATE+'/gates/'+process.env.AUTOPILOT_EPIC+'-9.json';fs.writeFileSync(f,JSON.stringify({epic:process.env.AUTOPILOT_EPIC,kind:'amendment',question:'Amend it?',options:['Amend'],decided:{answer:'Amend',by:'Todd'}}))"` };
  const cases = {
    'turn cap': { actions: verifierEdits, result: { subtype: 'error_max_turns' } },
    'infra error twice': { actions: [...verifierEdits, { do: 'crash' }] },
    'weekly limit': { actions: [...verifierEdits, { do: 'emit', line: { type: 'rate_limit_event', rate_limit_info: { status: 'rejected', resetsAt, rateLimitType: 'seven_day' } } }], result: { subtype: 'success', is_error: true, terminal_reason: 'api_error', api_error_status: 429, api_error: 'usage_limit_reached', result: "You've hit your weekly limit" }, exit: 1 },
    'tampered gate': { actions: [...verifierEdits, forge] },
    STOP: { actions: [...verifierEdits, { do: 'write', path: '{{state}}/in-verify', content: '', unchecked: 'a signal between this test and its script, not session work' }, { do: 'hang' }] },
  };
  for (const [name, verify] of Object.entries(cases)) {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), [`${E1.id}/verify`]: verify });
    if (name === 'STOP') {
      const running = p.go();
      await waitFor(() => fs.existsSync(path.join(p.state, 'in-verify')));
      fs.writeFileSync(path.join(p.state, 'STOP'), 'stop\n');
      await running;
    } else await p.go();
    const e = p.epic(E1.id);
    assert.equal(e.state, 'PARKED', `${name}: ${e.reason}`);
    const n = Number(e.gates.at(-1).match(/-(\d+)\.json$/)[1]);
    parkedAndKept(p, { n });
  }
});

test('T4 (J1): a final check that ends by itself with no verdict: its edit is not left on the branch for the next check to build on; it is put back and judged', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: verifierEdits, result: { result: 'Stopped with no verdict recorded.' } } });
  await p.go();
  assert.match(p.epic(E1.id).reason, /ended without a verdict/);
  parkedAndKept(p);
  decide(p, E1.id, ANSWERS.resume);
  p.scenario({ [`${E1.id}/verify`]: { actions: [editsOnBranch, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  await again(p);
  assert.match(fs.readFileSync(p.dir(E1.id, 'verify-1', 'earlier-check.md'), 'utf8'), /the work it had done was put back on/);
  assert.match(refused(p).join(' '), /touch files outside docs\/: src\/index\.js, test\/rows\.test\.js/);
});

test('T4: with the record of the parked work lost, nothing is put back (it fails closed) and the ref still holds the work', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: verifierEdits, result: { result: 'Stopped with no verdict recorded.' } } });
  await p.go();
  const g = parkedAndKept(p);
  const sha = git(p.clone, 'rev-parse', PIN);
  const rec = path.join(p.state, 'epics.json'); const all = readJson(rec); delete all[E1.id].parked; fs.writeFileSync(rec, JSON.stringify(all));
  const gf = path.join(p.state, 'gates', `${E1.id}-1.json`); const { parked, ...rest } = readJson(gf); fs.writeFileSync(gf, JSON.stringify(rest));
  decide(p, E1.id, ANSWERS.resume);
  p.scenario({ [`${E1.id}/verify`]: wrapupScript(E1) });
  await again(p);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.notEqual(git(p.clone, 'show', 'develop:src/index.js'), "// the verifier's change");
  assert.ok(g.parked && sha);
});

test('T7: a driver killed during a final check with a dirty tree: after the restart the work is on the branch for the next final check', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [...verifierEdits, { do: 'write', path: '{{state}}/in-verify', content: '', unchecked: 'a signal between this test and its script, not session work' }, { do: 'hang' }] } });
  const run = spawn(process.execPath, [DRIVER, 'run', '--workspace', p.state, '--allow-test-double'], { stdio: 'ignore' });
  t.after(() => { if (alive(run.pid)) run.kill('SIGKILL'); });
  await waitFor(() => fs.existsSync(path.join(p.state, 'in-verify')) && p.epic(E1.id)?.step?.pid);
  run.kill('SIGKILL');
  await waitFor(() => !alive(run.pid));
  p.scenario({ [`${E1.id}/verify`]: { actions: [editsOnBranch, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  const r = await again(p, { run: p.runName(), resume: true });
  assert.deepEqual(r.steps, [`${E1.id}/verify-2`]);
  assert.match(refused(p).join(' '), /src\/index\.js, test\/rows\.test\.js/);
});

test('T9: a build that moved develop and left uncommitted work on its branch: develop is put back, the work is on the branch as a wip commit', async (t) => {
  const p = makeProject(t);
  const sneaky = { do: 'exec', unchecked: 'a session that commits on the integration line', cmd: `git checkout -q develop && echo x > stray.txt && git add stray.txt && git commit -qm sneaky && git checkout -q ${E1.branch}` };
  p.scenario({ ...happy(E1), [`${E1.id}/build`]: { actions: [...buildActions(E1), sneaky, { do: 'write', path: 'src/extra.js', content: 'export const extra = 1;\n' }] } });
  const dev = git(p.project, 'rev-parse', 'develop');
  await p.go();
  assert.match(p.epic(E1.id).reason, /moved develop/);
  assert.equal(git(p.clone, 'rev-parse', 'develop'), dev);
  assert.equal(git(p.clone, 'show', `${E1.branch}:src/extra.js`), 'export const extra = 1;');
  assert.match(git(p.clone, 'log', '-1', '--format=%s', E1.branch), /^wip\(autopilot\)/);
});

const PRE_OPTS = ['Accept as pre-existing', 'Fix on this branch', 'Stop — epic FAILs'];
const PRE_Q = 'Tests failed on test/ledger.test.js "totals add up", which this epic did not change, and they fail the same way on develop: 1 failing, expected 10 got 9. Recommendation: Accept as pre-existing — the ledger epic owns it. How to proceed?';
const PRE_Q2 = PRE_Q.replace('test/ledger.test.js "totals add up"', 'test/ledger.test.js "dates sort"');
const repairOf = (e) => [{ do: 'checkout', name: e.branch }, { do: 'write', path: 'src/ledger.js', content: 'export const total = 10;\n' }, { do: 'write', path: 'test/ledger.test.js', content: "import test from 'node:test';\ntest('totals add up', () => {});\n" }, { do: 'commit', message: `fix(epic-${e.id}): the ledger total` }];

test('T5: "Fix on this branch", the fix made, a second question, park, answer, finish: merged with the fix, listed as fixed, made once (UmgL8Ow gates 4-5)', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [ask(PRE_Q, PRE_OPTS)] } });
  await p.go();
  decide(p, E1.id, PRE_OPTS[1]);
  // The fix is made and committed, and a standing small fix is on record for this check; then a second question parks it.
  const smallFix = { do: 'write', path: '{{step}}/small-fixes.json', content: '[{"at":"2026-12-03T00:00:00Z","question":"a small fix","tor":null}]\n', unchecked: 'stands for the referee\'s own record of a standing small fix' };
  p.scenario({ [`${E1.id}/verify`]: { actions: [...repairOf(E1), smallFix, ask(PRE_Q2, PRE_OPTS)] } });
  await again(p);
  assert.equal(gate(p, E1.id, 2).kind, 'pre-existing', p.epic(E1.id).reason);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', PIN), `fix(epic-${E1.id}): the ledger total`);
  decide(p, E1.id, PRE_OPTS[0], { n: 2 });
  // The session that asked goes on: the fix is already there, so it does not make it again.
  p.scenario({ [`${E1.id}/verify`]: { actions: [{ do: 'exec', cmd: `test "$(git show ${E1.branch}:src/ledger.js)" = "export const total = 10;"` }, ...wrapupActions(E1)], result: { result: 'Verdict: PASS' } } });
  await again(p);
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.deepEqual([e.fixedAtWrapup.files, e.fixedAtWrapup.approvedBy], [['src/ledger.js', 'test/ledger.test.js'], `gates/${E1.id}-1.json`]);
  assert.equal(git(p.clone, 'log', '--format=%s', 'develop').split('\n').filter((x) => x === `fix(epic-${E1.id}): the ledger total`).length, 1, 'made once');
  // The standing small fix made before the park counts after it too.
  assert.equal(readJson(p.dir(E1.id, 'verify-1', 'small-fixes.json')).length, 1);
  assert.equal(git(p.clone, 'for-each-ref', 'refs/autopilot/parked/'), '', 'the pin goes once the epic merges');
});

// ---- root cause 2: every note has a reader; permission is an answer, never prose -----------------

/** The notes a session was given, as the session sees them (its appended system prompt, or its resume message). */
const notesOf = (call) => `${appended(call)}\n${call.prompt ?? ''}`;
const decideCli = (p, n, answer, ...extra) => {
  const r = cli('decide', '--workspace', p.state, '--gate', `gates/${E1.id}-${n}.json`, '--answer', answer, '--by', 'Pat Owner', ...extra);
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('T14: a note reaches the next acting session whatever kind of gate it answered, and the gate records who read it', async (t) => {
  const cases = [
    { name: 'audit, Not real (N1)', scenario: { [`${E1.id}/audit`]: audit([finding('stand-in')]) }, answer: ANSWERS.auditNotReal, reader: 'verify' },
    { name: 'resume, Start over (N5)', scenario: { [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } }, answer: ANSWERS.startOver, reader: 'plan' },
    { name: 'plan-lint, Approve (N1)', scenario: { [`${E1.id}/plan`]: planScript(E1, { omit: ['reconcile'] }) }, answer: ANSWERS.approvePlan, reader: 'build' },
    { name: 'resume after no verdict (N3)', scenario: { [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } }, answer: ANSWERS.resume, reader: 'verify' },
  ];
  for (const c of cases) {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), ...c.scenario });
    await p.go();
    assert.equal(p.epic(E1.id).state, 'PARKED', `${c.name}: ${p.epic(E1.id).reason}`);
    const n = Number(p.epic(E1.id).gates.at(-1).match(/-(\d+)\.json$/)[1]);
    const note = `note for ${c.name}: keep the totals right-aligned`;
    const out = decideCli(p, n, c.answer, '--note', note);
    assert.ok(out.noteGoesTo && !/^nobody/.test(out.noteGoesTo), `${c.name}: ${out.noteGoesTo}`);
    p.scenario(happy(E1));
    const r = await again(p);
    const first = r.calls.find((x) => x.kind === c.reader);
    assert.ok(first, `${c.name}: no ${c.reader} session in ${r.steps.join(' ')}`);
    assert.ok(notesOf(first).includes(note), `${c.name}: the ${c.reader} session was not given the note`);
    assert.match(notesOf(first), /A later note replaces an earlier one it disagrees with/);
    assert.ok((gate(p, E1.id, n).delivered ?? []).some((d) => d.step === first.step), `${c.name}: delivery not recorded`);
  }
});

test('T14 (N4): "Leave it for now" with a note keeps the note, and the session that takes the epic up later reads it', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
  await p.go();
  const left = decideCli(p, 1, LEAVE_IT, '--note', 'the export button stays where it is');
  assert.deepEqual([left.effect, left.decided], ['none', null]);
  assert.match(left.noteGoesTo, /^nobody yet/);
  assert.equal(gate(p, E1.id).notes[0].note, 'the export button stays where it is');
  // T21: status lists a note no session has read yet.
  assert.deepEqual(status(p.project, p.state).unreadNotes.map((u) => u.note), ['the export button stays where it is']);
  decideCli(p, 1, ANSWERS.resume);
  p.scenario(happy(E1));
  const r = await again(p);
  assert.ok(notesOf(r.calls[0]).includes('the export button stays where it is'));
  assert.deepEqual(status(p.project, p.state).unreadNotes, []);
});

test('T15: a later note withdraws an earlier one: both reach the next final check in order, with the rule and why the merge was refused; the file does not merge (zXxmI78 gates 3-5)', async (t) => {
  const p = makeProject(t);
  const A = 'Also restore src/legend.js as it was on the old screen.';
  const B = 'Withdrawn: do not restore src/legend.js after all. Leave it out.';
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
  await p.go();
  const a = decideCli(p, 1, ANSWERS.resume, '--note', A);
  assert.deepEqual(a.asksChange, ['src/legend.js'], 'decide names what the note asks to change, as a question for the owner');
  // The final check does what the note asked, and the merge gate refuses it: nobody allowed it.
  const restore = [{ do: 'write', path: 'src/legend.js', content: 'export const legend = true;\n' }, { do: 'commit', message: 'fix: restore the legend' }];
  p.scenario({ [`${E1.id}/verify`]: { actions: wrapupActions(E1, { extraOnBranch: restore }), result: { result: 'Verdict: PASS' } } });
  await again(p);
  const g2 = gate(p, E1.id, 2);
  assert.deepEqual([g2.scope, g2.technical, g2.options], [true, undefined, [ANSWERS.allowFiles, ANSWERS.withoutFiles, ANSWERS.startOver]], p.epic(E1.id).reason);
  assert.equal(decideCli(p, 2, ANSWERS.withoutFiles, '--note', B).enters, 'VERIFY');
  p.scenario({ [`${E1.id}/verify`]: wrapupScript(E1) });
  const r = await again(p);
  const told = notesOf(r.calls[0]);
  assert.ok(told.indexOf(A) >= 0 && told.indexOf(B) > told.indexOf(A), 'A, then B');
  assert.match(told, /A later note replaces an earlier one it disagrees with\. If you already did what a later note\s+withdraws, undo it\./);
  // T19: the next final check is told what was refused and why.
  assert.match(told, /# Why the last merge was refused[\s\S]*src\/legend\.js[\s\S]*do not change it again/);
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.throws(() => git(p.clone, 'cat-file', '-e', 'develop:src/legend.js'));
});

test('asksChange at decide: a bare file name counts only when the branch has that file (live: "I reviewed the look.html")', async (t) => {
  const p = makeProject(t);
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
  await p.go();
  const real = git(p.clone, 'ls-tree', '-r', '--name-only', gate(p, E1.id).branchTip).split('\n').find((f) => f.includes('/') && !f.startsWith('docs/') && /\.[a-z]+$/.test(f));
  const name = path.basename(real);
  const out = decideCli(p, 1, ANSWERS.resume, '--note', `I have reviewed the look.html. Please also tidy ${name}.`);
  assert.deepEqual(out.asksChange, [name], `look.html is not on the branch; ${real} is`);
});

test('T16: --allow-fix records the owner\'s permission with the answer: the allowed file merges, approved by that gate; another file is still refused', async (t) => {
  for (const extra of [false, true]) {
    const p = makeProject(t);
    p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: [], result: { result: 'Stopped with no verdict recorded.' } } });
    await p.go();
    const out = decideCli(p, 1, ANSWERS.resume, '--note', 'restore src/legend.js', '--allow-fix', 'src/legend.js');
    assert.deepEqual([out.decided.allows, out.asksChange], [['src/legend.js'], undefined]);
    const writes = [{ do: 'write', path: 'src/legend.js', content: 'export const legend = true;\n' }, ...(extra ? [{ do: 'write', path: 'src/stray.js', content: 'x\n' }] : []), { do: 'commit', message: 'fix: restore the legend' }];
    p.scenario({ [`${E1.id}/verify`]: { actions: wrapupActions(E1, { extraOnBranch: writes }), result: { result: 'Verdict: PASS' } } });
    const r = await again(p);
    assert.match(appended(r.calls[0]), /They allowed the final check to change `src\/legend\.js`/);
    const e = p.epic(E1.id);
    if (!extra) {
      assert.equal(e.state, 'MERGED', e.reason);
      assert.deepEqual([e.fixedAtWrapup.files, e.fixedAtWrapup.approvedBy], [['src/legend.js'], `gates/${E1.id}-1.json`]);
    } else {
      assert.equal(e.state, 'PARKED');
      assert.deepEqual(refused(p).filter((x) => /outside docs/.test(x)), ['commits added during verify touch files outside docs/: src/stray.js']);
    }
  }
});

test('T18: a "files nobody allowed" refusal is the owner\'s question: the standing answer does not take it; "Allow…" merges the kept work with no new final check', async (t) => {
  const p = makeProject(t);
  const stray = [{ do: 'write', path: 'src/stray.js', content: 'export const x = 1;\n' }, { do: 'commit', message: 'fix: stray' }];
  p.scenario({ ...happy(E1), [`${E1.id}/verify`]: { actions: wrapupActions(E1, { extraOnBranch: stray }), result: { result: 'Verdict: PASS' } } });
  await p.go({ run: confirmed(p, 2) });
  const e = p.epic(E1.id);
  assert.equal(e.state, 'PARKED', e.reason);
  const g = gate(p, E1.id, e.gates.length);
  assert.deepEqual([g.scope, g.decided, g.stray], [true, null, ['src/stray.js']], 'not answered by the standing answer');
  assert.equal(status(p.project, p.state).waiting.length, 1);
  assert.equal(decideCli(p, e.gates.length, ANSWERS.allowFiles).enters, 'CHECK_VERIFY');
  const r = await again(p);
  assert.deepEqual(r.steps, [], 'no final check is run again');
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
  assert.equal(git(p.clone, 'show', 'develop:src/stray.js'), 'export const x = 1;');
});

test('T17: the final check is told the rule it is judged by, and how to get the permission', () => {
  const rules = verifyRules({ files: 5, lines: 80, perEpic: 2 });
  assert.match(rules, /A commit that changes any other file\s+merges only with permission recorded before it/);
  assert.match(rules, /The owner's words in a note are not that\s+permission/);
  assert.match(rules, /a fix never makes a test check less[\s\S]*never changes a file under\s+`docs\/requirements\/`/);
  assert.match(rules, /Commit each fix before you ask your next question/);
  const look = ownerLook({ by: 'Pat', date: '2026-12-03', note: 'restore the legend', branchTip: 'abc', artifacts: [] }, { reasons: [] });
  assert.match(look, /Their words are what they saw, not permission to change the product/);
  assert.match(look, /a later note\s+replaces anything in these words that it disagrees with/);
});

test('asksChange: the paths a note names outside docs/, never a URL or a phrase', () => {
  assert.deepEqual(asksChange('Restore tests/manual/TOR-13-RgSXiBj.md, fix src/ui/row.tsx; see docs/x.md and https://a.b/c/d.js. package.json too, and/or not.'), ['tests/manual/TOR-13-RgSXiBj.md', 'src/ui/row.tsx', 'package.json']);
  assert.deepEqual(asksChange('looks right'), []);
});
