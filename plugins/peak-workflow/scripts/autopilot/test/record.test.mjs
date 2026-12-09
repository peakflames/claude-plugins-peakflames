// The epic's decision record: what autopilot asked, was told, decided itself, changed without asking and left for a
// person, written into the project beside the epic's handoffs when it merges (`recordEpic`), or later (`record`).
// Regenerate the golden file after an intended change with:
//   UPDATE_GOLDEN=1 node --test plugins/peak-workflow/scripts/autopilot/test/record.test.mjs
process.env.TZ = 'UTC'; // the record prints the merge time in local time; the golden file is written in UTC
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { ANSWERS } from '../driver.mjs';
import { epicRecord, recordPath, renderEpicRecord } from '../report.mjs';
import { E1, buildActions, git, happy, makeProject, planScript, readJson, wrapupScript } from './helpers.mjs';
import { addLookEpic, buildWithManual, cli, decide, gate, again } from './resume-helpers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN = path.join(HERE, 'fixtures', 'record', 'record.md');
const SUBJECT = (id) => `docs(epic-${id}): record what autopilot decided and what a person should confirm`;

/** A record as `epicRecord` returns it, by hand: two runs, a standing answer, the owner's look, every section filled. */
const REC = {
  id: 'Lg5Chr8', label: 'Lg5Chr8 (chart) — Spending chart', integration: 'develop', workspace: '/work/ledger.autopilot',
  merged: { run: '20261202-090000', sha: '0123456789abcdef0123456789abcdef01234567', date: '2026-12-02T09:40:00.000Z' },
  runs: [
    { name: '20261201-220000', mode: 'full', outcome: 'PARKED', reason: 'human check needed before verify', costUsd: 3.5, wallMs: 1500000, planApprovedBy: 'lint, not a person', steps: [{ name: 'plan-1', model: 'sonnet', effort: 'high' }, { name: 'build-1', model: 'sonnet', effort: 'high' }, { name: 'build-2', model: 'sonnet', effort: 'high' }, { name: 'audit-1', model: 'opus', effort: 'medium' }], fix: null, mergeRetried: false,
      findings: [{ id: 'F1', step: 'audit-1', severity: 'medium', category: 'never-ran-real', evidence: 'src/chart.js:10', explanation: 'The chart is drawn only\nagainst a fake data set.' }] },
    { name: '20261202-090000', mode: 'full', outcome: 'MERGED', reason: 'verify PASS, merge gate green', costUsd: 1.25, wallMs: 600000, planApprovedBy: null, steps: [{ name: 'verify-1', model: 'opus', effort: 'medium' }],
      fix: 'Fixed by the final check, checked by itself: src/chart.js. What it asked, answered with its own recommendation: "The legend overlaps the axis. Recommendation: Fix now. How to proceed?" → Fix now. No separate review ran on these changes.', mergeRetried: true, findings: [] },
  ],
  gates: [
    { file: 'gates/Lg5Chr8-1.json', kind: 'resume', run: '20261201-220000', tor: null, question: 'The build stopped: it reached its turn limit. Continue it in the next run?', answer: 'Continue', by: "autopilot, on Pat Owner's standing answer for technical stops", how: 'standing', date: '2026-12-01', note: null, observations: [], fate: null, approvesFix: false, did: 'continued it from where it stopped' },
    { file: 'gates/Lg5Chr8-2.json', kind: 'human-check', run: '20261201-220000', tor: 'TOR-05-Lg5Chr8', question: 'TOR-05-Lg5Chr8 needs a person to check it. Does what was built look right?', answer: 'Looks right', by: 'Pat Owner', how: 'owner', date: '2026-12-02', note: 'one bar per category, labels readable', observations: [{ n: 1, tor: 'TOR-05-Lg5Chr8', clause: 'one bar per category', answer: 'yes', how: 'live' }], fate: null, approvesFix: false, did: null },
    { file: 'gates/Lg5Chr8-3.json', kind: 'deferral', run: '20261201-220000', tor: 'TOR-05-Qq1Ww2E', question: 'TOR-05-Qq1Ww2E needs the export epic. How to proceed?', answer: null, by: null, how: null, date: null, note: null, observations: [], fate: 'the epic started over', approvesFix: false, did: null },
  ],
  testChanges: [{ path: 'test/chart.test.js', reason: 'the axis label now names the currency' }],
  final: {
    id: 'Lg5Chr8', unlooked: null, seen: ['chart.png — the chart, as captioned'], left: [{ kind: 'left', text: 'The empty state shows "NaN" for a month with no spending' }], unproven: [{ source: 'verifier', text: 'the export to PDF never ran' }],
    look: { gate: 'gates/Lg5Chr8-2.json', by: 'Pat Owner', date: '2026-12-02', artifacts: ['look/Lg5Chr8/chart.png', 'clone:tests/manual/TOR-05-Lg5Chr8.md'], observations: [{ tor: 'TOR-05-Lg5Chr8', clause: 'one bar per category', answer: 'yes', how: 'live' }] },
    amended: ['TOR-05-Aa1Bb2C'], amendedUnseen: [], deferred: ['TOR-05-Zz9Yy8X'],
    derived: ['A month with no spending draws no bar — src/chart.js:31 — serves TOR-05-Lg5Chr8'],
  },
};

test('renderEpicRecord: every section, in the report\'s own words, exactly as the golden file', () => {
  const text = renderEpicRecord(REC);
  if (process.env.UPDATE_GOLDEN === '1') { fs.mkdirSync(path.dirname(GOLDEN), { recursive: true }); fs.writeFileSync(GOLDEN, text); }
  assert.equal(text, fs.readFileSync(GOLDEN, 'utf8'));
});

test('renderEpicRecord leaves out a section with nothing to say', () => {
  const bare = { ...REC, gates: [], testChanges: [], merged: { ...REC.merged, sha: null },
    runs: [{ ...REC.runs[1], fix: null, mergeRetried: false, planApprovedBy: 'lint, not a person' }],
    final: { id: REC.id, look: null, unlooked: null, seen: [], left: [], unproven: [], amended: [], amendedUnseen: [], deferred: [], derived: [] } };
  const text = renderEpicRecord(bare);
  assert.deepEqual(text.split('\n').filter((l) => l.startsWith('## ')), ['## Summary', '## Evidence']);
  assert.match(text, /^- \*\*Merged:\*\* into `develop` on 2026-12-02 09:40, in run 20261202-090000\.$/m);
  assert.match(text, /^- \*\*Cost and time:\*\* \$1\.25, 10 m of sessions\.$/m);
});

test('epicRecord reads a workspace: the run\'s sessions, the gates of the epic only, and what the checks left', () => {
  const ws = path.join(HERE, 'fixtures', 'report', 'state');
  const merged = epicRecord(ws, 'Lg1Csv7');
  assert.deepEqual([merged.merged.run, merged.runs.length, merged.gates.length], ['20261112-220500', 1, 0]);
  assert.deepEqual(merged.runs[0].findings.map((f) => [f.id, f.severity]), [['F1', 'low']]);
  assert.match(merged.runs[0].fix, /^Fixed by the final check, checked by itself: src\/usage\.js\. What it asked, answered with its own recommendation: /);
  const parked = epicRecord(ws, 'Lg4Fx2q');
  assert.equal(parked.merged, null);
  assert.deepEqual(parked.gates.map((g) => [g.file, g.answer]), [['gates/Lg4Fx2q-1.json', null]]);
  assert.deepEqual(parked.runs[0].findings.map((f) => f.id), ['F3'], 'only the findings that did not park');
  assert.throws(() => epicRecord(ws, 'Nope123'), /no run in .* queued Nope123/);
});

test('a merge after a standing answer and the owner\'s look, across two runs: one commit on develop holds the record of both', async (t) => {
  const p = makeProject(t, { config: { onPark: 'stop' } });
  const e5 = addLookEpic(p);
  git(p.project, 'config', 'user.name', 'Pat Owner'); // the standing answer is recorded in the owner's name
  const run1 = '20261201-010203';
  fs.mkdirSync(path.join(p.state, 'runs', run1), { recursive: true });
  fs.writeFileSync(path.join(p.state, 'runs', run1, 'config.json'), JSON.stringify({ project: p.project, queue: [e5.id], explicit: [], endBy: null, runBudgetUsd: 80, allowTestDouble: true, autoContinue: 1 }));
  const cut = { actions: buildActions(e5, { commit: false }), result: { subtype: 'error_max_turns', is_error: true, total_cost_usd: 1 } };
  p.scenario({ [`${e5.id}/plan`]: planScript(e5), [`${e5.id}/build-1`]: cut, [`${e5.id}/build-2`]: buildWithManual(e5) });
  await p.go({ run: run1 });
  assert.equal(p.epic(e5.id).state, 'PARKED', p.epic(e5.id).reason);
  assert.equal(gate(p, e5.id).decided.standing, true, 'the build was continued on the standing answer');
  assert.equal(gate(p, e5.id, 2).kind, 'human-check');
  decide(p, e5.id, ANSWERS.looksRight, { n: 2, note: 'one bar per category, labels readable' });

  p.scenario({ [`${e5.id}/verify`]: wrapupScript(e5) });
  await again(p, { queue: [e5.id] });
  const e = p.epic(e5.id);
  assert.equal(e.state, 'MERGED', e.reason);
  const rel = recordPath(e5.id);
  assert.equal(e.record, rel);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', 'develop'), SUBJECT(e5.id));
  assert.equal(git(p.clone, 'diff', '--name-only', 'develop~1', 'develop'), rel, 'one commit, the record alone');
  assert.equal(git(p.clone, 'rev-parse', 'develop~1'), e.mergeSha);
  assert.equal(git(p.clone, 'status', '--porcelain'), '');

  const text = git(p.clone, 'show', `develop:${rel}`);
  assert.match(text, new RegExp(`^- \\*\\*Merged:\\*\\* into \`develop\` at \`${e.mergeSha.slice(0, 9)}\` on .*, in run ${p.runName()}\\.$`, 'm'));
  assert.match(text, new RegExp(`^- \\*\\*Runs:\\*\\* 2\\.\\n  - ${run1}: parked — human check needed before verify\\. Sessions: plan-1 sonnet, effort high; build-1 sonnet, effort high; build-2 sonnet, effort high; audit-1 opus, effort medium\\.\\n  - ${p.runName()}: merged — verify PASS, merge gate green\\. Sessions: verify-1 opus, effort medium\\.$`, 'm'));
  assert.match(text, new RegExp(`## Questions and answers\\n- \`gates/${e5.id}-1\\.json\` \\(resume, run ${run1}\\) — .*\\n  - Answer: "${ANSWERS.resume}", by autopilot, on Pat Owner's standing answer for technical stops, on \\d{4}-\\d{2}-\\d{2}\\.\\n- \`gates/${e5.id}-2\\.json\` \\(human-check, run ${run1}\\) — .*\\n  - Answer: "Looks right", by Pat Owner, on \\d{4}-\\d{2}-\\d{2}\\.\\n  - Note: one bar per category, labels readable\\n`));
  assert.match(text, new RegExp(`## Decided for you\\n- Autopilot continued it from where it stopped, on the owner's standing answer for technical stops \\(\`gates/${e5.id}-1\\.json\`\\)\\.\\n`));
  assert.match(text, new RegExp(`## The look\\nHuman check: Pat Owner looked on \\d{4}-\\d{2}-\\d{2} and answered "Looks right" \\(\`gates/${e5.id}-2\\.json\`\\)`));
  assert.match(text, new RegExp(`## Evidence\\n.*\`${p.state.replace(/[\\.]/g, (c) => `\\${c}`)}\`, run ${run1}, ${p.runName()}\\.`));
  // The report names where it is.
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), new RegExp(`What autopilot decided for this epic is recorded in the project, beside its handoffs: \`${rel}\`\\.`));
});

test('a record that cannot be written: the epic still merges, nothing is committed for it, and the report says so', async (t) => {
  const p = makeProject(t);
  // A directory where the record goes: the write fails, as a full disk or a locked file would.
  const rel = recordPath(E1.id);
  fs.mkdirSync(path.join(p.project, rel), { recursive: true });
  fs.writeFileSync(path.join(p.project, rel, 'keep.txt'), 'in the way\n');
  git(p.project, 'add', '-A'); git(p.project, 'commit', '-qm', 'chore: something in the way');
  p.scenario(happy(E1));
  await p.go();
  const e = p.epic(E1.id);
  assert.equal(e.state, 'MERGED', e.reason);
  assert.equal(e.record, undefined);
  assert.match(e.recordFailed, /EISDIR|illegal operation on a directory|EPERM|operation not permitted/i);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', 'develop'), `Merge branch '${E1.branch}' into develop`, 'nothing on top of the merge');
  assert.equal(git(p.clone, 'status', '--porcelain'), '');
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), /What autopilot decided for this epic could not be written into the project \(.+\)\. It is all in this report; `\/peak-workflow:autopilot` can write it later\./);
});

test('`record --all` writes the record of an epic merged before records existed: one commit, nothing the second time, refused while a driver runs', async (t) => {
  const p = makeProject(t);
  p.scenario(happy(E1));
  await p.go();
  const rel = recordPath(E1.id);
  const atMerge = git(p.clone, 'show', `develop:${rel}`);
  // As an older driver left it: the merge, and no record.
  git(p.clone, 'rm', '-q', rel); git(p.clone, 'commit', '-qm', 'chore: as before records');
  const before = git(p.clone, 'rev-parse', 'develop');

  const r = cli('record', '--workspace', p.state, '--all', '--json');
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual([out.written, out.unchanged, out.skipped], [[{ epic: E1.id, file: rel }], [], []]);
  assert.equal(git(p.clone, 'rev-parse', 'develop~1'), before);
  assert.equal(git(p.clone, 'log', '-1', '--format=%s', 'develop'), 'docs(autopilot): record what autopilot decided (1 epic(s))');
  assert.equal(git(p.clone, 'show', `develop:${rel}`), atMerge, 'the same record the merge wrote');
  assert.equal(git(p.clone, 'status', '--porcelain'), '');

  const again2 = cli('record', '--workspace', p.state, '--all');
  assert.equal(again2.status, 0, again2.stderr);
  assert.match(again2.stdout, new RegExp(`up to date: ${rel.replace(/\./g, '\\.')}\\nnothing to commit`));
  assert.equal(git(p.clone, 'rev-parse', 'develop~1'), before, 'no second commit');

  assert.match(cli('record', '--workspace', p.state, '--epic', 'Nope123').stdout, /skipped Nope123: no run merged it/);
  fs.writeFileSync(path.join(p.state, 'lock'), JSON.stringify({ pid: process.pid }));
  const refused = cli('record', '--workspace', p.state, '--all');
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /a driver is running in .* \(pid \d+\); try again when it has finished/);
  fs.rmSync(path.join(p.state, 'lock'));
  assert.ok(readJson(path.join(p.runDir(), 'state.json')));
});
