// A task epic (`kind: task`, #63) has no requirement of its own: its spec's Done When says when it is finished. With
// `platform:` and `checks:` it is a platform check: requirements a Complete epic owns, re-checked on another system.
// Autopilot runs one only on the system it names, and its merge gate wants a `checked-TOR-…:` line for each requirement.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { PLUGIN_DIR, doneWhenItems, loadConfig, lookAsk, osFamily, preflight, status } from '../driver.mjs';
import { E1, TL, buildScript, git, makeProject, planScript, readJson } from './helpers.mjs';

const OWNER = 'Lg1Csv7';
const TORS = ['TOR-01-Kq7Rm2x', 'TOR-01-Zb4Nw9T', 'TOR-01-Hd3Yc8L', 'TOR-01-Vp6Js1G', 'TOR-01-Xt5Fa0M'];
const HOST = { win32: 'Windows 11', darwin: 'macOS 15', linux: 'Ubuntu 24.04' }[process.platform];
const PC = { id: 'Pc1Host', slug: 'platform-check', branch: 'feature/epic-Pc1Host-platform-check', tors: [] };
const TK = { id: 'Tk1Ci00', slug: 'ci-pipeline', branch: 'feature/epic-Tk1Ci00-ci-pipeline', tors: [] };

const plan = (p) => path.join(p, 'docs', 'implementation-plan');

/** The fixture's one epic, built and verified: what a platform check re-checks. */
function completeOwner(project) {
  fs.writeFileSync(path.join(plan(project), 'status', `epic-${OWNER}.md`),
    `status: Complete\nowner: Autopilot Test\nimplemented: 2026-12-01\ncompleted: 2026-12-02\nhandoff: session-handoffs/epic-${OWNER}-complete.md\nrequirements: ${TORS.join(', ')}\n`);
}

function addTaskEpic(project, e, { name, sidecar, doneWhen }) {
  fs.appendFileSync(path.join(plan(project), 'phase-1-core', 'index.md'), `| ${e.id} | [${name}](epic-${e.id}-${e.slug}.md) | — |\n`);
  fs.writeFileSync(path.join(plan(project), 'phase-1-core', `epic-${e.id}-${e.slug}.md`), `# Epic ${e.id}: ${name}

**Phase:** 1 — Core
**Status:** Not Started
**Dependencies:** —
**Planned by:** Autopilot Test
**Planned:** 2026-12-14
**Plan branch:** docs/ledger-baseline

---

## Description

${name}.

## Requirements Anchors

None — a task epic; see Done When.

## Done When

${doneWhen.map((x) => `- [ ] ${x}`).join('\n')}

## Key Components

- \`src/\`
`);
  fs.writeFileSync(path.join(plan(project), 'status', `epic-${e.id}.md`),
    `status: Not Started\nowner: —\nimplemented: —\ncompleted: —\nhandoff: —\nrequirements: —\nkind: task\n${sidecar}`);
}

function setup(project) {
  completeOwner(project);
  addTaskEpic(project, PC, { name: `Check the import on ${HOST}`, sidecar: `platform: ${HOST}\nchecks: ${OWNER}\n`,
    doneWhen: [`The tests citing the checked requirements pass on ${HOST} (command)`] });
  addTaskEpic(project, TK, { name: 'A CI pipeline', sidecar: '',
    doneWhen: ['`ci.yml` runs the tests on every push (file)', 'A failing test turns the pipeline red (look)'] });
  git(project, 'add', '-A');
  git(project, 'commit', '-q', '-m', 'docs: a platform check and a task epic');
}

test('osFamily and doneWhenItems read the words a person writes', () => {
  assert.equal(osFamily('Windows 11'), 'win32');
  assert.equal(osFamily('macOS 15 Sequoia'), 'darwin');
  assert.equal(osFamily('Ubuntu 24.04'), 'linux');
  assert.equal(osFamily('Linux (Fedora)'), 'linux');
  assert.equal(osFamily('the build server'), null);
  assert.deepEqual(doneWhenItems('# E\n\n## Done When\n\n- [ ] a (command)\n- [x] b (look)\n\n## Key Components\n- c\n'), ['a (command)', 'b (look)']);
  assert.deepEqual(doneWhenItems('# E\n\n## Description\n'), []);
  // The **Platform:** line is not an item; an item that names operator-observed checklists is not a requirement.
  const items = doneWhenItems('## Done When\n\n**Platform:** Windows 11 — re-checks X\n\n- [ ] Each operator-observed requirement it checks has its checklist performed (look)\n');
  assert.deepEqual(items, ['Each operator-observed requirement it checks has its checklist performed (look)']);
  assert.equal(lookAsk([`Done When look: ${items[0]} — parks for a person before verify`], false), `Its Done When list asks a person to look: "${items[0]}".`);
});

test('preflight: task epics are eligible; a platform check runs only on its system and resolves what it checks', (t) => {
  const p = makeProject(t);
  setup(p.project);
  const cfg = loadConfig(p.state, { project: p.project });
  const pre = preflight(p.project, cfg, { pluginDir: PLUGIN_DIR });
  const pc = pre.epics.find((x) => x.id === PC.id);
  const tk = pre.epics.find((x) => x.id === TK.id);
  assert.equal(pc.eligibility, 'eligible', pc.reasons.join('; '));
  assert.deepEqual(pc.checked, TORS);
  assert.match(pc.reasons.join('; '), new RegExp(`a platform check on ${HOST}`));
  assert.equal(tk.eligibility, 'eligible', tk.reasons.join('; '));
  assert.equal(tk.humanCheck, true);
  assert.match(tk.reasons.join('; '), /Done When look: A failing test turns the pipeline red \(look\) — parks for a person before verify/);
  assert.equal(lookAsk(tk.reasons, false), 'Its Done When list asks a person to look: "A failing test turns the pipeline red (look)".');

  const other = process.platform === 'win32' ? 'linux' : 'win32';
  const elsewhere = preflight(p.project, cfg, { pluginDir: PLUGIN_DIR, host: other }).epics.find((x) => x.id === PC.id);
  assert.equal(elsewhere.eligibility, 'skip');
  assert.match(elsewhere.reasons.join('; '), new RegExp(`needs ${HOST}; this computer is ${other === 'win32' ? 'Windows' : 'Linux'}`));

  // What it checks must be verified first: an owner that is not Complete is a problem, and the check is skipped.
  fs.writeFileSync(path.join(plan(p.project), 'status', `epic-${OWNER}.md`),
    fs.readFileSync(path.join(plan(p.project), 'status', `epic-${OWNER}.md`), 'utf8').replace('status: Complete', 'status: In Progress'));
  const early = preflight(p.project, cfg, { pluginDir: PLUGIN_DIR }).epics.find((x) => x.id === PC.id);
  assert.equal(early.eligibility, 'skip');
  assert.match(early.reasons.join('; '), /its checks: line has a problem: .*not Complete/);

  // Any other epic with no requirement is still skipped.
  fs.writeFileSync(path.join(plan(p.project), 'status', `epic-${TK.id}.md`), 'status: Not Started\nowner: —\nimplemented: —\ncompleted: —\nhandoff: —\nrequirements: —\n');
  assert.match(preflight(p.project, cfg, { pluginDir: PLUGIN_DIR }).epics.find((x) => x.id === TK.id).reasons.join('; '), /no Requirements Anchors/);
  // One planned for a decision nobody has made yet says so.
  fs.writeFileSync(path.join(plan(p.project), 'phase-1-core', `epic-${TK.id}-${TK.slug}.md`), `# Epic ${TK.id}: Organization Sign-In\n\n## Requirements Anchors\n\nNone — waiting for a decision: which identity provider.\n`);
  assert.match(preflight(p.project, cfg, { pluginDir: PLUGIN_DIR }).epics.find((x) => x.id === TK.id).reasons.join('; '), /waits for a decision/);
});

const handoff = (kind) => kind === 'implemented'
  ? '# Epic handoff\n\n## What Was Built\n\nChecked.\n\n## Deferrals\n\nCount: 0\n\nNone\n\n## Key Files\n'
  : '# Epic complete\n\n## Deferrals\n\nCount: 0 (undisclosed: 0, waived: 0, fixed at wrapup: 0, amended: 0, pending: 0)\n\nNone\n\n## Counts\n';
const build = {
  actions: [
    { do: 'branch', name: PC.branch },
    { do: 'write', path: 'src/paths.js', content: '// path joins that work on every system\n' },
    { do: 'sidecar', set: { status: 'Implemented', owner: 'Autopilot Test', implemented: '2026-12-14', handoff: `session-handoffs/epic-${PC.id}-implemented.md` } },
    { do: 'write', path: `docs/implementation-plan/session-handoffs/epic-${PC.id}-implemented.md`, content: handoff('implemented') },
    { do: 'commit', message: `feat(epic-${PC.id}): fix what differs on ${HOST}` },
  ],
  result: { total_cost_usd: 0.3 },
};
const verify = (recorded) => ({
  actions: [
    { do: 'checkout', name: PC.branch },
    ...(recorded ? [{ do: 'exec', cmd: `${TL} mark ${PC.id} --checked-pass ${TORS.slice(0, 4).join(' ')} --checked-fail ${TORS[4]} "a duplicate row is imported twice (left for later)"` }] : []),
    { do: 'sidecar', set: { status: 'Complete', completed: '2026-12-14', handoff: `session-handoffs/epic-${PC.id}-complete.md` } },
    { do: 'write', path: `docs/implementation-plan/session-handoffs/epic-${PC.id}-complete.md`, content: handoff('complete') },
    { do: 'commit', message: `docs(epic-${PC.id}): complete` },
    { do: 'checkout', name: 'develop' },
    { do: 'merge', branch: PC.branch, message: `Merge branch '${PC.branch}' into develop` },
    { do: 'exec', cmd: `git branch -q -d ${PC.branch}` },
  ],
  result: { total_cost_usd: 1.3, result: 'Verdict: PASS' },
});

for (const recorded of [true, false]) {
  test(`a platform check ${recorded ? 'whose results are recorded merges, its failure listed' : 'with no checked-TOR-…: lines fails the merge gate'}`, async (t) => {
    const p = makeProject(t, { config: { queue: [PC.id] } });
    setup(p.project);
    p.scenario({ [`${PC.id}/plan`]: planScript(PC), [`${PC.id}/build`]: build, [`${PC.id}/verify`]: verify(recorded) });
    await p.go();
    const files = fs.readdirSync(p.dir(PC.id)).filter((f) => /^check-verify-\d+\.json$/.test(f)).sort();
    assert.ok(files.length, JSON.stringify({ state: p.epic(PC.id).state, reason: p.epic(PC.id).reason, steps: p.steps() }));
    const gate = readJson(p.dir(PC.id, files[0])).checks.find((c) => c.name === 'checks-recorded');
    assert.ok(gate, JSON.stringify(readJson(p.dir(PC.id, files[0])).checks.map((c) => c.name)));
    if (recorded) {
      assert.equal(gate.pass, true, JSON.stringify(gate.evidence));
      assert.deepEqual(gate.evidence.failedLeftForLater, [`${TORS[4]}: a duplicate row is imported twice (left for later)`]);
      assert.equal(p.epic(PC.id).state, 'MERGED', p.epic(PC.id).reason);
      // The closing screen lists the failure the owner left for later, with what clears it.
      const item = status(p.project, p.state).leftForYou.find((i) => i.kind === 'platform-fail');
      assert.ok(item, JSON.stringify(status(p.project, p.state).leftForYou));
      assert.equal(item.tor, TORS[4]);
      assert.match(item.clear, new RegExp(`on ${HOST}, fix it .* reverify ${TORS[4]}`));
    } else {
      assert.equal(gate.pass, false);
      assert.equal(gate.evidence.notRecorded.length, TORS.length);
      assert.notEqual(p.epic(PC.id).state, 'MERGED');
    }
  });
}

test('a task epic planned before the product is not taken for the walking skeleton', (t) => {
  const p = makeProject(t);
  addTaskEpic(p.project, TK, { name: 'A CI pipeline', sidecar: '', doneWhen: ['`ci.yml` runs the tests on every push (file)'] });
  const index = path.join(plan(p.project), 'phase-1-core', 'index.md');
  const lines = fs.readFileSync(index, 'utf8').trimEnd().split('\n');
  const row = lines.pop(); // the task epic was planned first: its row stands above the skeleton's
  lines.splice(lines.findIndex((l) => l.startsWith(`| ${OWNER} `)), 0, row);
  fs.writeFileSync(index, `${lines.join('\n')}\n`);
  fs.appendFileSync(path.join(p.project, 'CLAUDE.md'), '\n**Not decided yet:** database\n');
  const { epics } = preflight(p.project, loadConfig(p.state, { project: p.project }), { pluginDir: PLUGIN_DIR });
  const reason = (id) => epics.find((e) => e.id === id).reasons.filter((r) => /values to decide/.test(r)).join();
  assert.equal(epics[0].id, TK.id);
  assert.match(reason(OWNER), /this epic, the walking skeleton, settles them/);
  assert.match(reason(TK.id), /the walking skeleton settles them; this epic runs meanwhile/);
  // Only the task epic is planned yet: nobody is told a person must settle them.
  fs.writeFileSync(index, `${lines.filter((l) => !l.startsWith(`| ${OWNER} `)).join('\n')}\n`);
  const alone = preflight(p.project, loadConfig(p.state, { project: p.project }), { pluginDir: PLUGIN_DIR }).epics;
  assert.deepEqual(alone.map((e) => e.id), [TK.id]);
  assert.match(alone[0].reasons.join('; '), /once \/peak-workflow:plan-project has planned it/);
});

// ---- a task epic built before the project has any code or test (wrapup-epic's **Before the first test**) ----

/** The seed before its first epic, with a CI task epic queued; `tests` keeps the project's own test files. */
function beforeCode(t, { tests = false, config = {} } = {}) {
  const p = makeProject(t, { config: { queue: [TK.id], ...config } });
  const md = path.join(p.project, 'CLAUDE.md');
  fs.writeFileSync(md, fs.readFileSync(md, 'utf8').replaceAll('`node --test`', '`node --test test/`'));
  if (!tests) git(p.project, 'rm', '-rq', 'test');
  addTaskEpic(p.project, TK, { name: 'A CI pipeline', sidecar: '', doneWhen: ['`ci.yml` runs the tests on every push (file)'] });
  git(p.project, 'add', '-A');
  git(p.project, 'commit', '-q', '-m', 'docs: a task epic before the first code');
  return p;
}
const ciBuild = (extra = []) => ({
  actions: [
    { do: 'branch', name: TK.branch },
    { do: 'write', path: '.github/workflows/ci.yml', content: 'on: push\n' },
    ...extra,
    { do: 'sidecar', set: { status: 'Implemented', owner: 'Autopilot Test', implemented: '2026-12-14', handoff: `session-handoffs/epic-${TK.id}-implemented.md` } },
    { do: 'write', path: `docs/implementation-plan/session-handoffs/epic-${TK.id}-implemented.md`, content: handoff('implemented') },
    { do: 'commit', message: `feat(epic-${TK.id}): a CI pipeline` },
  ],
  result: { total_cost_usd: 0.3 },
});
const ciVerify = {
  actions: [
    { do: 'checkout', name: TK.branch },
    { do: 'sidecar', set: { status: 'Complete', completed: '2026-12-14', handoff: `session-handoffs/epic-${TK.id}-complete.md` } },
    { do: 'write', path: `docs/implementation-plan/session-handoffs/epic-${TK.id}-complete.md`, content: handoff('complete') },
    { do: 'commit', message: `docs(epic-${TK.id}): complete` },
    { do: 'checkout', name: 'develop' },
    { do: 'merge', branch: TK.branch, message: `Merge branch '${TK.branch}' into develop` },
    { do: 'exec', cmd: `git branch -q -d ${TK.branch}` },
  ],
  result: { total_cost_usd: 1.3, result: 'Verdict: PASS' },
};
const green = (p, id, file = 'check-build-1.json', name = 'tests-green') => readJson(p.dir(id, file)).checks.find((c) => c.name === name);

test('a task epic on a project with no tests yet is built and merged without a test run, and the report says so', async (t) => {
  const p = beforeCode(t);
  p.scenario({ [`${TK.id}/plan`]: planScript(TK), [`${TK.id}/build`]: ciBuild(), [`${TK.id}/verify`]: ciVerify });
  await p.go();
  assert.equal(p.epic(TK.id).state, 'MERGED', p.epic(TK.id).reason);
  const skipped = { skipped: 'no test files under test/ yet' };
  assert.deepEqual([green(p, TK.id).pass, green(p, TK.id).evidence], [true, skipped]);
  const merged = green(p, TK.id, 'check-verify-1.json', 'tests-green-on-integration');
  assert.deepEqual([merged.pass, merged.evidence], [true, skipped]);
  assert.match(fs.readFileSync(path.join(p.runDir(), 'report.md'), 'utf8'), new RegExp(`No tests were run for ${TK.id}: the project had none yet when its merge was checked \\(test/\\)`));
});

for (const [what, opts, extra] of [
  ['that adds the first test must pass it', {}, [{ do: 'write', path: 'test/first.test.js', content: "import test from 'node:test';\ntest('red', () => { throw new Error('red'); });\n" }]],
  ['that puts the first test in a directory it adds to CLAUDE.md must pass it', {}, [
    { do: 'exec', cmd: "sed -e 's|^\\*\\*Test directories:\\*\\*.*|**Test directories:** checks/|' CLAUDE.md > c.tmp && mv c.tmp CLAUDE.md" },
    { do: 'write', path: 'checks/first.test.js', content: "import test from 'node:test';\ntest('red', () => { throw new Error('red'); });\n" }]],
  ['that deletes every test the project had is still held to the tests', { tests: true }, [{ do: 'exec', cmd: 'rm -rf test' }]],
  // The run still holds the directories it started with (`old/`); the tests are where CLAUDE.md said when the branch was cut.
  ['that deletes them and moves the Test directories line is held to them too', { tests: true, config: { testDirs: ['old/'] } }, [
    { do: 'exec', cmd: "rm -rf test && sed -e 's|^\\*\\*Test directories:\\*\\*.*|**Test directories:** spec/|' CLAUDE.md > c.tmp && mv c.tmp CLAUDE.md" }]],
]) {
  test(`a task epic ${what}`, async (t) => {
    const p = beforeCode(t, opts);
    p.scenario({ [`${TK.id}/plan`]: planScript(TK), [`${TK.id}/build`]: ciBuild(extra) });
    await p.go();
    assert.equal(green(p, TK.id).pass, false);
    assert.notEqual(green(p, TK.id).evidence.exit, 0);
  });
}

test('an epic with requirements on a project with no tests yet still fails its build check without them', async (t) => {
  const p = beforeCode(t);
  const s = path.join(p.state, 'settings.json');
  fs.writeFileSync(s, JSON.stringify({ ...readJson(s), queue: [E1.id] }));
  const build = buildScript(E1);
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { ...build, actions: build.actions.filter((a) => !String(a.path ?? '').startsWith('test/')) } });
  await p.go();
  assert.equal(green(p, E1.id).pass, false);
  assert.match(green(p, E1.id).evidence.tail, /Could not find/);
});
