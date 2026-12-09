// The scope check on a build: lockfiles and CLAUDE.md are in scope; a changed CLAUDE.md is listed, never parked. Against the fake `claude`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { E1, addEpic, buildActions, git, happy, makeProject, planScript, readJson, wrapupScript } from './helpers.mjs';
import { status } from '../driver.mjs';

const scopeOf = (p, id, n = 1) => readJson(p.dir(id, `check-build-${n}.json`)).checks.find((c) => c.name === 'scope');
/** A build that also writes the given files before its commit. */
const buildWith = (e, files) => ({ actions: [...buildActions(e, { commit: false }), ...Object.entries(files).map(([file, content]) => ({ do: 'write', path: file, content })), { do: 'commit', message: `feat(epic-${e.id}): implement ${e.slug}` }], result: { total_cost_usd: 0.3 } });
const scenario = (e, files) => ({ ...happy(e), [`${e.id}/build`]: buildWith(e, files) });
const claudeMd = (p) => fs.readFileSync(path.join(p.project, 'CLAUDE.md'), 'utf8');

test('a lockfile that changes with the dependency list beside it is in scope', async (t) => {
  const p = makeProject(t);
  const pkg = JSON.parse(fs.readFileSync(path.join(p.project, 'package.json'), 'utf8'));
  p.scenario(scenario(E1, { 'package.json': `${JSON.stringify({ ...pkg, devDependencies: { left: '1.0.0' } }, null, 2)}\n`, 'package-lock.json': '{ "lockfileVersion": 3 }\n' }));
  await p.go();
  assert.equal(scopeOf(p, E1.id).pass, true);
  assert.equal(p.epic(E1.id).state, 'MERGED');
});

test('a lockfile that changes on its own is in scope too', async (t) => {
  const p = makeProject(t);
  p.scenario(scenario(E1, { 'package-lock.json': '{ "lockfileVersion": 3 }\n' }));
  await p.go();
  assert.equal(scopeOf(p, E1.id).pass, true, JSON.stringify(scopeOf(p, E1.id).evidence));
  assert.equal(p.epic(E1.id).state, 'MERGED', p.epic(E1.id).reason);
});

test('any epic may change CLAUDE.md anywhere: in scope, never parked, and listed for the owner to read, in a full run and a provisional one', async (t) => {
  for (const mode of ['full', 'provisional']) {
    const p = makeProject(t, { config: { mode } });
    p.scenario(scenario(E1, { 'CLAUDE.md': claudeMd(p).replace('needs no\nbank password', 'needs any\nbank password').replace('- **Tests:** `node --test`', '- **Setup:** `npm ci`\n- **Tests:** `node --test`') }));
    await p.go();
    assert.equal(scopeOf(p, E1.id).pass, true, `${mode}: ${JSON.stringify(scopeOf(p, E1.id).evidence)}`);
    const e = p.epic(E1.id);
    assert.equal(e.state, 'MERGED', `${mode}: ${e.reason}`);
    assert.ok(!fs.existsSync(path.join(p.state, 'gates', `${E1.id}-1.json`)), `${mode}: nobody is asked`);
    assert.deepEqual(e.claudeMd.sections, ['Project Overview', 'Local Environment'], mode);
    assert.ok(e.claudeMd.lines.includes('+- **Setup:** `npm ci`'), mode);
    assert.deepEqual(e.unlooked.claudeMd.sections, ['Project Overview', 'Local Environment'], mode);
    const item = status(p.project, p.state).leftForYou.find((x) => x.kind === 'claude-md');
    assert.ok(item, `${mode}: listed under what needs you`);
    assert.match(item.what, /^it changed CLAUDE\.md in Project Overview, Local Environment; read it when you can/);
  }
});

/** The project with a value still to decide in its Security Baseline, where setup writes one. */
function undecided(p) {
  const md = path.join(p.project, 'CLAUDE.md');
  fs.writeFileSync(md, claudeMd(p).replace('## Security Baseline\n', '## Security Baseline\n\n- **Secrets store:** TBD — set by the walking-skeleton epic\n'));
  git(p.project, 'commit', '-qam', 'docs: the secrets store is not decided yet');
}

test('values still to decide: the walking skeleton runs and settles them, and an independent epic runs too (owner, 2026-11-25)', async (t) => {
  const p = makeProject(t, { config: { attended: false } });
  const free = addEpic(p.project, { id: 'Lg6Cfg3', slug: 'config', name: 'Config validation', nn: '06' });
  undecided(p);
  const settled = claudeMd(p).replace('- **Secrets store:** TBD — set by the walking-skeleton epic', '- **Secrets store:** the `.env` file, never committed\n- **Also:** anything goes');
  p.scenario({ ...scenario(E1, { 'CLAUDE.md': settled }), ...happy(free) });
  await p.go({ queue: [E1.id, free.id] });
  assert.equal(scopeOf(p, E1.id).pass, true, JSON.stringify(scopeOf(p, E1.id).evidence));
  assert.deepEqual([p.epic(E1.id).state, p.epic(free.id).state], ['MERGED', 'MERGED'], p.epic(E1.id).reason);
  assert.deepEqual(p.epic(E1.id).unlooked.claudeMd.sections, ['Security Baseline']);
});

test('a later epic may change CLAUDE.md beyond the Test directories line; an epic that changes only that line lists nothing', async (t) => {
  const p = makeProject(t, { config: { queue: ['Lg2Sum8'] } });
  const E2 = { id: 'Lg2Sum8', slug: 'summary', branch: 'feature/epic-Lg2Sum8-summary', tors: ['TOR-02-Lg2Sum8'] };
  addEpic(p.project, { id: E2.id, slug: E2.slug, name: 'Summary', nn: '02' });
  p.scenario({ [`${E2.id}/plan`]: planScript(E2), [`${E2.id}/build`]: buildWith(E2, { 'CLAUDE.md': claudeMd(p).replace('- **Tests:** `node --test`', '- **Setup:** `npm ci`\n- **Tests:** `node --test`') }), [`${E2.id}/verify`]: wrapupScript(E2) });
  await p.go();
  assert.equal(scopeOf(p, E2.id).pass, true);
  assert.equal(p.epic(E2.id).state, 'MERGED', p.epic(E2.id).reason);
  assert.deepEqual(p.epic(E2.id).unlooked.claudeMd.sections, ['Local Environment']);

  const q = makeProject(t);
  const dirs = claudeMd(q).split('\n').find((l) => l.includes('**Test directories:**'));
  assert.ok(dirs, 'the fixture has a Test directories line');
  q.scenario(scenario(E1, { 'CLAUDE.md': claudeMd(q).replace(dirs, `${dirs}, tests/extra/`) }));
  await q.go();
  assert.equal(q.epic(E1.id).state, 'MERGED', q.epic(E1.id).reason);
  assert.deepEqual([q.epic(E1.id).claudeMd, q.epic(E1.id).unlooked], [undefined, undefined]);
});
