#!/usr/bin/env node
// Hand-off metrics for an autopilot workspace. Read-only: it never writes under the workspace.
// Usage: node metrics.mjs --workspace <dir> [--split <ISO time or run name>] [--from <ISO time>] [--json]
//
// Parks are classed as: needed (a person's decision), technical (resume, STOP, budget, limit, infra, clash),
// rule (merge-gate refusal, catch-up rejection, scope refusal). technical + rule = hand-off friction.
// Period totals count each item by its own timestamp; per-epic rows cover the epic's whole life.
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const ws = arg('--workspace');
if (!ws) { console.error('usage: node metrics.mjs --workspace <dir> [--split <ISO|run>] [--from <ISO>] [--json]'); process.exit(2); }
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const readLines = (f) => { try { return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); } catch { return []; } };
const ms = (t) => Date.parse(t);
const min = (a, b) => (ms(b) - ms(a)) / 60000;
const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// ---- load
const runsDir = path.join(ws, 'runs');
const runs = fs.readdirSync(runsDir).filter((d) => fs.existsSync(path.join(runsDir, d, 'events.jsonl'))).sort();
const events = []; const logLines = [];
for (const run of runs) {
  for (const l of readLines(path.join(runsDir, run, 'events.jsonl'))) { try { events.push({ ...JSON.parse(l), run }); } catch { /* a line being written */ } }
  for (const l of readLines(path.join(runsDir, run, 'autopilot.log'))) logLines.push({ run, l });
}
events.sort((a, b) => ms(a.t) - ms(b.t));
const gates = {};
for (const f of fs.readdirSync(path.join(ws, 'gates')).filter((f) => f.endsWith('.json'))) gates[`gates/${f}`] = readJson(path.join(ws, 'gates', f));

let split = arg('--split') ?? '2026-12-03T21:07:00Z';
if (!/^\d{4}-\d\d-\d\dT/.test(split)) split = events.find((e) => e.run === split && e.type === 'run-start')?.t ?? (() => { throw new Error(`no run-start for run ${split}`); })();
const from = arg('--from');
const inScope = (t) => !from || ms(t) >= ms(from);
const period = (t) => (ms(t) < ms(split) ? 'before' : 'after');

// ---- classification
const OWNER_KINDS = new Set(['human-check', 'pre-existing', 'deferral', 'amendment', 'defect', 'unmatched', 'audit', 'preflight']);
const byPerson = (g) => !!g?.decided && !g.decided.standing && !/^autopilot/i.test(g.decided.by ?? '');
function classify(p) {
  const g = gates[p.gate]; const reason = p.reason ?? '';
  if (/merge gate failed|did not bring it up to date|\bscope\b/i.test(reason)) return 'rule';
  if (p.kind === 'human-check') return 'needed';
  if (OWNER_KINDS.has(p.kind) && (!g?.decided || byPerson(g))) return 'needed'; // undecided = still waiting on a person
  return 'technical'; // resume gates, STOP, budget, limit, infra, clash, standing-answered questions, failed check rounds
}
const CUT = new Set(['stopped', 'budget', 'limit', 'infra']);

// ---- derived items, each with a timestamp, epic and run
const parks = events.filter((e) => e.type === 'parked').map((p) => {
  const g = gates[p.gate]; const cls = classify(p);
  let waitMin = 0;
  if (byPerson(g)) { const next = events.find((e) => e.type === 'epic-start' && e.epic === p.epic && ms(e.t) > ms(p.t)); if (next) waitMin = min(p.t, next.t); }
  return { t: p.t, run: p.run, epic: p.epic, cls, kind: p.kind, reason: (p.reason ?? '').slice(0, 140), waitMin };
});
const wasted = [];
for (const { run, l } of logLines) {
  const m = l.match(/^(\S+) (\w+): catchup-\d+ did not bring it up to date/);
  if (m) wasted.push({ t: m[1], run, epic: m[2], what: 'catch-up rejected/undone' });
}
const seenVerify = new Set(); const cutFix = new Set();
for (const e of events) {
  if (e.type === 'step-start' && e.kind === 'verify') { if (seenVerify.has(e.epic) && !e.continuing) wasted.push({ t: e.t, run: e.run, epic: e.epic, what: 'final check redone' }); seenVerify.add(e.epic); }
  if (e.type === 'step-start' && e.kind === 'fix' && !e.continuing && cutFix.has(e.epic)) wasted.push({ t: e.t, run: e.run, epic: e.epic, what: 'repair redone after cut-off' });
  if (e.type === 'thin-review') wasted.push({ t: e.t, run: e.run, epic: e.epic, what: 'audit redone (thin review)' });
  if (e.type === 'step-end' && CUT.has(e.outcome)) { wasted.push({ t: e.t, run: e.run, epic: e.epic, what: `${e.kind} cut off (${e.outcome})` }); if (e.kind === 'fix') cutFix.add(e.epic); }
}
// Driver-only time: the gap from the previous event in the same run to a check or an epic-start (base check, setup).
const checks = []; const lastInRun = {};
for (const e of events) {
  const prev = lastInRun[e.run];
  if (prev && e.type === 'check') checks.push({ t: e.t, run: e.run, epic: e.epic, kind: `check:${e.name === 'verify' ? 'verify+merge' : e.name}`, minutes: min(prev.t, e.t) });
  if (prev && e.type === 'epic-start') checks.push({ t: e.t, run: e.run, epic: e.epic, kind: 'check:base(start)', minutes: min(prev.t, e.t) });
  lastInRun[e.run] = e;
}
const steps = events.filter((e) => e.type === 'step-end').map((e) => ({ t: e.t, run: e.run, epic: e.epic, kind: e.kind, minutes: e.minutes ?? 0, cost: e.costUsd ?? 0 }));

// ---- per merged epic
const merged = events.filter((e) => e.type === 'merged' && inScope(e.t));
const epics = merged.map((m) => {
  const mine = (xs) => xs.filter((x) => x.epic === m.epic && ms(x.t) <= ms(m.t));
  const evs = events.filter((e) => e.epic === m.epic && e.type !== 'blocked' && ms(e.t) <= ms(m.t));
  const start = evs.find((e) => e.type === 'step-start' && e.kind === 'plan') ?? evs[0];
  const ps = mine(parks); const wait = ps.reduce((s, p) => s + p.waitMin, 0); const wall = min(start.t, m.t);
  const c = (cls) => ps.filter((p) => p.cls === cls).length;
  return { epic: m.epic, period: period(m.t), merged: m.t, runs: new Set(evs.map((e) => e.run)).size, needed: c('needed'), technical: c('technical'), rule: c('rule'),
    friction: c('technical') + c('rule'), wasted: mine(wasted).length, wallH: r1(wall / 60), waitH: r1(wait / 60), activeH: r1((wall - wait) / 60),
    sessionH: r1(mine(steps).reduce((s, x) => s + x.minutes, 0) / 60), checkH: r1(mine(checks).reduce((s, x) => s + x.minutes, 0) / 60), cost: r2(mine(steps).reduce((s, x) => s + x.cost, 0)), plannedInLog: start.type === 'step-start' };
});

// ---- period totals
const totals = {};
for (const per of ['before', 'after']) {
  const f = (xs) => xs.filter((x) => inScope(x.t) && period(x.t) === per);
  const ps = f(parks); const n = epics.filter((e) => e.period === per).length || NaN;
  const c = (cls) => ps.filter((p) => p.cls === cls).length;
  totals[per] = { mergedEpics: n || 0, parks: ps.length, needed: c('needed'), technical: c('technical'), rule: c('rule'), frictionPerEpic: r2((c('technical') + c('rule')) / n),
    wasted: f(wasted).length, wastedPerEpic: r2(f(wasted).length / n), sessionH: r1(f(steps).reduce((s, x) => s + x.minutes, 0) / 60), checkH: r1(f(checks).reduce((s, x) => s + x.minutes, 0) / 60),
    personWaitH: r1(ps.reduce((s, p) => s + p.waitMin, 0) / 60), cost: r2(f(steps).reduce((s, x) => s + x.cost, 0)) };
}
const byKind = [];
for (const per of ['before', 'after']) {
  const all = [...steps, ...checks].filter((x) => inScope(x.t) && period(x.t) === per);
  for (const kind of [...new Set(all.map((x) => x.kind))].sort()) {
    const xs = all.filter((x) => x.kind === kind);
    byKind.push({ period: per, kind, n: xs.length, totalMin: r1(xs.reduce((s, x) => s + x.minutes, 0)), medianMin: r1(median(xs.map((x) => x.minutes))), maxMin: r1(Math.max(...xs.map((x) => x.minutes))), cost: r2(xs.reduce((s, x) => s + (x.cost ?? 0), 0)) });
  }
}
// ---- per run (after)
const runRows = runs.filter((r) => events.some((e) => e.run === r && e.type === 'run-start' && ms(e.t) >= ms(split))).map((run) => {
  const evs = events.filter((e) => e.run === run); const ps = parks.filter((p) => p.run === run);
  const end = evs.find((e) => e.type === 'run-end');
  return { run, epics: [...new Set(evs.filter((e) => e.epic && e.type !== 'blocked').map((e) => e.epic))].join(','), sessions: steps.filter((s) => s.run === run).length,
    needed: ps.filter((p) => p.cls === 'needed').length, technical: ps.filter((p) => p.cls === 'technical').length, rule: ps.filter((p) => p.cls === 'rule').length,
    wasted: wasted.filter((w) => w.run === run).length, merged: evs.filter((e) => e.type === 'merged').map((e) => e.epic).join(',') || '-',
    min: end ? r1(min(evs[0].t, end.t)) : 'running', cost: r2(steps.filter((s) => s.run === run).reduce((s, x) => s + x.cost, 0)), end: end ? `${end.status}: ${end.why}` : 'running' };
});
// ---- undelivered owner notes (the delivered field exists only after the split)
const undelivered = Object.entries(gates).filter(([, g]) => g?.decided?.note && !g.delivered && g.decided.used?.date && ms(g.decided.used.date) >= ms(split))
  .map(([f, g]) => ({ gate: f, kind: g.kind, answer: g.decided.answer, usedIn: g.decided.used.run, note: g.decided.note.slice(0, 80) }));

const out = { workspace: ws, split, from, totals, epics, byKind, runs: runRows, afterParks: parks.filter((p) => ms(p.t) >= ms(split)), afterWasted: wasted.filter((w) => ms(w.t) >= ms(split)), undelivered };
if (argv.includes('--json')) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }

const table = (title, rows, cols) => {
  console.log(`\n## ${title}`);
  if (!rows.length) { console.log('(none)'); return; }
  const w = cols.map((c) => Math.max(c.length, ...rows.map((r) => String(r[c] ?? '').length)));
  console.log(cols.map((c, i) => c.padEnd(w[i])).join('  '));
  console.log(w.map((n) => '-'.repeat(n)).join('  '));
  for (const r of rows) console.log(cols.map((c, i) => String(r[c] ?? '').padEnd(w[i])).join('  '));
};
console.log(`workspace ${ws}\nsplit ${split}${from ? `  from ${from}` : ''}`);
table('Totals by period (items counted by their own timestamp; per-epic = per epic merged in that period)',
  ['before', 'after'].map((p) => ({ period: p, ...totals[p] })), ['period', 'mergedEpics', 'parks', 'needed', 'technical', 'rule', 'frictionPerEpic', 'wasted', 'wastedPerEpic', 'sessionH', 'checkH', 'personWaitH', 'cost']);
table('Per merged epic (whole life; wall = first plan start to merge; active = wall - person waits)', epics,
  ['epic', 'period', 'runs', 'needed', 'technical', 'rule', 'friction', 'wasted', 'wallH', 'waitH', 'activeH', 'sessionH', 'checkH', 'cost', 'plannedInLog']);
table('Time and $ per step kind (check:* = driver-only gaps before a check or epic-start)', byKind, ['period', 'kind', 'n', 'totalMin', 'medianMin', 'maxMin', 'cost']);
table('Runs after the split', runRows, ['run', 'epics', 'sessions', 'needed', 'technical', 'rule', 'wasted', 'merged', 'min', 'cost', 'end']);
table('Parks after the split', out.afterParks.map((p) => ({ ...p, t: p.t.slice(5, 16), waitMin: r1(p.waitMin) })), ['t', 'run', 'epic', 'cls', 'kind', 'waitMin', 'reason']);
table('Wasted or repeated sessions after the split', out.afterWasted.map((w) => ({ ...w, t: w.t.slice(5, 16) })), ['t', 'run', 'epic', 'what']);
table('Undelivered owner notes (after the split only)', undelivered, ['gate', 'kind', 'answer', 'usedIn', 'note']);
