// The autopilot skill's mechanics, end to end against
// fake-claude: every command here is the one skills/autopilot tells the session to run,
// and the launch line is taken from the skill's own text. What the skill says to the user is checked
// by the dry-run simulation plugins/peak-workflow/CLAUDE.md "Validating Changes" describes.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { chainOf } from '../attend.mjs';
import { PLUGIN_DIR, localDate, run } from '../driver.mjs';
import { DRIVER, E1, addEpic, alive, buildActions, git, happy, makeProject, planScript, readJson, WAIT_MS, waitFor, wrapupScript } from './helpers.mjs';

const SKILL_DIR = path.join(PLUGIN_DIR, 'skills', 'autopilot');
/** The skill's whole text: SKILL.md, then the files beside it that it sends the session to. */
const SKILL = ['SKILL.md', ...fs.readdirSync(SKILL_DIR).filter((f) => f.endsWith('.md') && f !== 'SKILL.md').sort()].map((f) => fs.readFileSync(path.join(SKILL_DIR, f), 'utf8')).join('\n');
const driver = (...args) => { const r = spawnSync(process.execPath, [DRIVER, ...args], { encoding: 'utf8' }); return { ...r, json: () => JSON.parse(r.stdout) }; };

/** The launch line from LAUNCH.md (Step 3), with its placeholders filled from preflight's `launch` block, as the skill fills them. */
function launchLine(launch) {
  const line = SKILL.split('\n').find((l) => l.trim().startsWith('nohup '));
  assert.ok(line, 'LAUNCH.md has a nohup launch line');
  let cmd = line.trim().replaceAll('${CLAUDE_PLUGIN_ROOT}', PLUGIN_DIR).replaceAll('<launch.workspace>', launch.workspace).replaceAll('<launch.runDir>', launch.runDir).replaceAll('<launch.run>', launch.run)
    .replaceAll('<root>', launch.workspace.replace(/\.autopilot$/, '')); // the project the skill is run in; its workspace sits beside it
  assert.ok(!/<launch\.|<root>/.test(cmd), cmd);
  if (process.platform !== 'darwin') cmd = cmd.replace('caffeinate -i ', ''); // as LAUNCH.md says for Linux and Windows
  return cmd;
}
async function launchAndWait(launch) {
  const r = spawnSync('sh', ['-c', launchLine(launch)], { stdio: 'ignore' });
  assert.equal(r.status, 0);
  const lock = path.join(launch.workspace, 'lock');
  const pid = await waitFor(() => readJson(lock).pid);
  await waitFor(() => !fs.existsSync(lock) && fs.existsSync(path.join(launch.runDir, 'report.md')), { timeoutMs: 3 * WAIT_MS });
  await waitFor(() => !alive(pid));
}
/** CONFIRM.md (Step 2) item 4: the run's config.json, and nothing else. */
function confirm(launch, project, queue, extra = {}) {
  fs.mkdirSync(launch.runDir, { recursive: true });
  fs.writeFileSync(path.join(launch.runDir, 'config.json'), JSON.stringify({ project, queue, explicit: [], endBy: launch.config.endBy, runBudgetUsd: 80, ...extra }, null, 2));
}
const preflight = (p, ...more) => driver('preflight', '--project', p.project, '--json', ...more).json();

test('wrapup-epic lists the design choices the requirements did not dictate, in its report and the handoff, without judging them', () => {
  const wrapup = fs.readFileSync(path.join(PLUGIN_DIR, 'skills', 'wrapup-epic', 'REPORT_TEMPLATE.md'), 'utf8');
  const handoff = fs.readFileSync(path.join(PLUGIN_DIR, 'skills', 'wrapup-epic', 'HANDOFF_TEMPLATE.md'), 'utf8');
  assert.match(wrapup, /^## Design choices the requirements didn't dictate$/m);
  assert.match(wrapup.replace(/\s+/g, ' '), /Do not judge them and do not ask about them: this is a list for a person to review, and it never changes a verdict\./);
  assert.match(handoff, /^## Design choices the requirements didn't dictate$/m);
});

// Issue 41, I6: the owner is not a developer. Nothing they read offers a by-hand path or another skill to run.
test('SKILL.md and a rendered report offer the owner no by-hand path', () => {
  assert.ok(!/by hand/i.test(SKILL), SKILL.split('\n').filter((l) => /by hand/i.test(l)).join('\n'));
  assert.ok(!SKILL.includes("I'll change it myself"));
  // The two epic skills are named only where the skill says it never runs them, and where readiness says what a session will run.
  const named = SKILL.split('\n').filter((l) => /start-epic|wrapup-epic/.test(l));
  assert.ok(named.every((l) => /It never runs|will run\)/.test(l)), named.join('\n'));
  for (const rule of ['**When only a maintainer can act.**', 'Offer nothing to type', '**Do it for them.**']) assert.ok(SKILL.includes(rule), rule);
  const md = fs.readFileSync(path.join(PLUGIN_DIR, 'scripts', 'autopilot', 'test', 'fixtures', 'report', 'report.md'), 'utf8');
  assert.ok(!/by hand|start-epic|wrapup-epic|\bgit (fetch|merge|checkout|log)\b/i.test(md), md.split('\n').filter((l) => /by hand|start-epic|wrapup-epic|\bgit (fetch|merge|checkout|log)\b/i.test(l)).join('\n'));
});

test('SKILL.md: the launch names the workspace and the run, appends to the run\'s autopilot.log, and the hard rules are stated', () => {
  const line = SKILL.split('\n').find((l) => l.trim().startsWith('nohup '));
  assert.match(line, /^\s*nohup caffeinate -i node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/autopilot\/driver\.mjs" run --project "<root>" --workspace "<launch\.workspace>" --run "<launch\.run>" >> "<launch\.runDir>\/autopilot\.log" 2>&1 &$/);
  assert.ok(!/[^>]> "<launch\.runDir>\/autopilot\.log"/.test(SKILL), 'never a truncating redirect');
  for (const rule of ['never edits project code', 'never runs `/peak-workflow:start-epic` or `/peak-workflow:wrapup-epic`', 'never answers a gate', 'never picks among ready epics']) assert.ok(SKILL.includes(rule), rule);
  // Rule 1 is one rule for every project file: a fix the skill named itself, approved as that exact change, and nothing else.
  for (const rule of ['A project fix it has named itself', 'the `**Tests:**` or `**Build:**` line', 'a `.gitignore` line', 'only after the owner approves that exact change through `AskUserQuestion`', 'Never unasked, never anything else']) assert.ok(SKILL.replace(/\s+/g, ' ').includes(rule), rule);
  // One short screen, and no question about a technical setting the run cannot work without.
  for (const rule of ['print **one short screen**', 'is saved without asking and reported in one line', 'Save `setup` (and, with the sandbox on, `readOnly`) without asking', '**The sandbox is off by default**', '**A `copy` file is the owner\'s call**', 'Run it without asking when no probe stands', '**Details, only when the owner asks**']) assert.ok(SKILL.replace(/\s+/g, ' ').includes(rule), rule);
  for (const cmd of ['--budget <step>.<key>=<value>', '--gate \'<command>\'', 'prepare --project "<root>" --probe']) assert.ok(SKILL.includes(cmd), cmd);
  assert.match(SKILL, /preflight --project "<root>" --json/);
  assert.match(SKILL, /decided: \{answer, by, date, scope: "next-run"\}/);
  assert.match(SKILL, /^name: autopilot$/m);
  // The per-run layout of P3 is gone from the skill.
  for (const old of ['stateDir', 'carryGatesFrom', 'carriedSettings', '<state>', '--state ']) assert.ok(!SKILL.includes(old), old);
});

test('readiness: preflight --json names the workspace, the new run, the launch facts and scope flags; the bare seed is refused', (t) => {
  const p = makeProject(t);
  const net = addEpic(p.project, { id: 'Lg4Fx2q', slug: 'currency', name: 'Currency conversion', nn: '04' });
  const feature = path.join(p.project, 'docs', 'requirements', '04-currency.feature.md');
  fs.writeFileSync(feature, fs.readFileSync(feature, 'utf8').replace('Given the user passes', 'Given the rates server at https://rates.example.com is online\n    And the user passes'));
  git(p.project, 'commit', '-qam', 'docs: the rate comes from the network');
  fs.rmSync(p.state, { recursive: true });

  const r = driver('preflight', '--project', p.project, '--json');
  assert.equal(r.status, 0, r.stderr);
  const pre = r.json();
  assert.equal(pre.launch.ok, true);
  assert.equal(pre.launch.workspace, p.state);
  assert.equal(pre.launch.clone, p.clone);
  assert.match(pre.launch.run, /^\d{8}-\d{6}$/);
  assert.equal(pre.launch.runDir, path.join(p.state, 'runs', pre.launch.run));
  assert.equal(pre.launch.integration, 'develop');
  assert.equal(pre.launch.lastRun, null);
  assert.deepEqual([pre.launch.runs, pre.launch.openGates, pre.launch.decidedGates], [[], [], []]);
  assert.equal(pre.launch.settingsFileExists, false);
  assert.equal(pre.launch.config.claudeBin, 'claude');
  assert.deepEqual(pre.epics.map((e) => [e.id, e.eligibility]), [[E1.id, 'eligible'], [net.id, 'eligible']]);
  assert.deepEqual(pre.epics[0].scopeFlags, []);
  assert.deepEqual(pre.epics[1].scopeFlags, [{ tor: net.tors[0], flags: ['network'] }]);
  assert.equal(git(p.project, 'status', '--porcelain'), '', 'readiness writes nothing');
  assert.ok(!fs.existsSync(p.state), 'not even the workspace');

  // The ledger seed as checked in is not a repository of its own: a real run refuses it.
  const seedCopy = path.join(p.tmp, 'bare-seed');
  fs.cpSync(p.project, seedCopy, { recursive: true, filter: (src) => path.basename(src) !== '.git' });
  const bare = driver('preflight', '--project', seedCopy, '--json').json();
  assert.equal(bare.launch.ok, false);
  assert.match(bare.launch.refuse[0], /is not the root of a git repository with a develop, main or master branch/);
});

test('allowTestDouble: a claudeBin other than `claude` in settings.json is refused unless this run\'s config allows it', async (t) => {
  const p = makeProject(t);
  p.scenario(happy(E1));

  // Readiness refuses it, and names the way through; with the flag it is a warning.
  const pre = preflight(p);
  assert.equal(pre.launch.ok, false);
  assert.match(pre.launch.refuse.join('\n'), /claudeBin is .*fake-claude\.mjs, not the real `claude`: a test double runs only when the run's config\.json says "allowTestDouble": true/);
  const rehearsal = preflight(p, '--allow-test-double');
  assert.equal(rehearsal.launch.ok, true, rehearsal.launch.refuse.join('\n'));
  assert.ok(rehearsal.launch.warn.some((w) => /rehearsal against a test double/.test(w)));

  // The driver refuses too, whoever launches it: nothing is cloned and no session starts.
  const refused = driver('run', '--workspace', p.state);
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /a test double runs only when/);
  await assert.rejects(run({ workspace: p.state }), /a test double runs only when/);
  assert.deepEqual([p.calls(), fs.existsSync(p.clone), fs.existsSync(path.join(p.state, 'runs'))], [[], false, false]);

  // A run whose own config says so uses it — and the next run does not inherit that.
  confirm(rehearsal.launch, p.project, [E1.id], { allowTestDouble: true });
  await launchAndWait(rehearsal.launch);
  assert.equal(p.epic(E1.id).state, 'MERGED');
  assert.equal(readJson(path.join(p.runDir(), 'config.json')).allowTestDouble, true);
  assert.equal(readJson(path.join(p.state, 'settings.json')).allowTestDouble, undefined);
  assert.equal(preflight(p).launch.ok, false);
  await assert.rejects(run({ workspace: p.state }), /a test double runs only when/);
});

test('P3.5 Part 1: one workspace — two runs share one clone and one gates/, each run has its own directory and report', async (t) => {
  const p = makeProject(t);
  const e2 = addEpic(p.project, { id: 'Lg2Cat4', slug: 'categories', name: 'Categories', nn: '02' });
  const question = `${e2.tors[0]} cannot be fully met: the category list is not final. How to proceed?`;
  const ask = { do: 'tool', tool_name: 'AskUserQuestion', tool_input: { questions: [{ question, header: 'Deferral', multiSelect: false, options: ['Fix now', 'Defer', 'Stop'].map((label) => ({ label, description: '' })) }] } };
  p.scenario({ ...happy(E1), [`${e2.id}/plan`]: planScript(e2), [`${e2.id}/build`]: { actions: [ask, ...buildActions(e2)] }, [`${e2.id}/verify`]: wrapupScript(e2) });

  // Step 1 — readiness. The workspace holds only the owner's settings.json (here: the test double).
  const pre = preflight(p, '--allow-test-double');
  assert.equal(pre.ok && pre.launch.ok, true, JSON.stringify(pre.launch.refuse));
  assert.equal(pre.launch.settingsFileExists, true);

  // Step 2 — confirm: the full eligible set in the order given, written as this run's config.json.
  const queue = pre.epics.filter((e) => e.eligibility === 'eligible').map((e) => e.id);
  assert.deepEqual(queue, [E1.id, e2.id]);
  confirm(pre.launch, p.project, queue, { allowTestDouble: true });
  const settingsBefore = fs.readFileSync(path.join(p.state, 'settings.json'), 'utf8');

  // Step 3 — launch, exactly as LAUNCH.md words it.
  await launchAndWait(pre.launch);
  const run1 = pre.launch.runDir;
  assert.equal(p.runDir(), run1);
  assert.equal(p.epic(E1.id).state, 'MERGED');
  assert.equal(p.epic(e2.id).state, 'PARKED');
  const log = fs.readFileSync(path.join(run1, 'autopilot.log'), 'utf8');
  assert.match(log, /run \d{8}-\d{6}: queue Lg1Csv7, Lg2Cat4/); // the driver's own first lines survive the redirect
  assert.match(log, /run ended: queue done/);
  assert.deepEqual(fs.readdirSync(p.state).sort(), ['clone', 'current', 'epics.json', 'gates', 'green-trees.json', 'runs', 'settings.json']);
  assert.deepEqual(fs.readdirSync(run1).sort(), ['autopilot.log', 'config.json', 'epics', 'events.jsonl', 'preflight.json', 'report.json', 'report.md', 'state.json']);
  assert.equal(fs.readFileSync(path.join(p.state, 'settings.json'), 'utf8'), settingsBefore, 'the driver never rewrites the owner\'s settings');
  const tip1 = git(p.clone, 'rev-parse', e2.branch);

  // Step 4 — report: find the run, refresh, read, present.
  const found = preflight(p, '--allow-test-double').launch;
  assert.deepEqual([found.lastRun.runDir, found.lastRun.status, found.runs.length], [run1, 'DONE', 1]);
  assert.deepEqual(found.openGates.map((g) => [g.file, g.epic, g.kind]), [[`gates/${e2.id}-1.json`, e2.id, 'deferral']]);
  assert.deepEqual([found.sync.state, found.sync.waiting.length], ['clone-ahead', 2]); // E1's merge and its decision record, not fetched yet
  assert.equal(found.workspace, p.state, 'the next run uses the same workspace');
  assert.notEqual(found.runDir, run1);
  assert.equal(driver('report', '--workspace', p.state).status, 0);
  const report = readJson(path.join(run1, 'report.json'));
  assert.deepEqual(report.epics.map((e) => [e.id, e.outcome]), [[E1.id, 'MERGED'], [e2.id, 'PARKED']]);
  assert.match(report.next[0], /Answer 1 waiting question: `\/peak-workflow:autopilot report` \(Lg2Cat4\)/);
  const [gate] = report.gates;
  assert.deepEqual([gate.file, gate.kind, gate.question, gate.options, gate.decided, gate.run], [`gates/${e2.id}-1.json`, 'deferral', question, ['Fix now', 'Defer', 'Stop'], null, path.basename(run1)]);

  // Step 4.5 — the owner answers; the skill records exactly that.
  const decided = driver('decide', '--workspace', p.state, '--gate', gate.file, '--answer', 'Fix now', '--by', 'Pat Owner');
  assert.equal(decided.status, 0, decided.stderr);
  assert.deepEqual([decided.json().effect, decided.json().enters], ['resume', 'BUILD']);
  assert.deepEqual(readJson(path.join(p.state, gate.file)).decided, { answer: 'Fix now', by: 'Pat Owner', date: localDate(), scope: 'next-run' });

  // The closing screen's "Do this next" item 2 — the fetch command brings the merged work into the owner's repository.
  const fetch = readJson(path.join(run1, 'report.json')).fetch;
  assert.equal(spawnSync('sh', ['-c', fetch], { cwd: p.project, encoding: 'utf8' }).status, 0);
  git(p.project, 'merge', '-q', '--ff-only', 'autopilot/develop');

  // The next run: the same workspace, clone and gates/; a new run directory.
  const next = preflight(p, '--allow-test-double');
  assert.deepEqual(next.epics.map((e) => [e.id, e.eligibility]), [[E1.id, 'complete'], [e2.id, 'eligible']]);
  assert.deepEqual([next.launch.openGates.length, next.launch.decidedGates.map((g) => [g.file, g.answer, g.state, g.enters])], [0, [[gate.file, 'Fix now', 'resume', 'BUILD']]]);
  assert.match(next.epics[1].reasons.join(' '), /resumes at BUILD on feature\/epic-Lg2Cat4-categories: you answered "Fix now" on gates\/Lg2Cat4-1\.json/);
  assert.ok(!next.launch.warn.some((w) => /wait for your decision/.test(w)), next.launch.warn.join(' | '));
  assert.equal(next.launch.sync.state, 'same'); // a fast-forward merge in the project leaves the decision valid
  confirm(next.launch, p.project, [e2.id], { allowTestDouble: true });
  const cloneGit = fs.statSync(path.join(p.clone, '.git')).ino;
  await launchAndWait(next.launch);

  const run2 = next.launch.runDir;
  assert.equal(p.runDir(), run2);
  assert.equal(fs.statSync(path.join(p.clone, '.git')).ino, cloneGit, 'the same clone, not a new one');
  assert.deepEqual(readJson(path.join(run2, 'state.json')).queue.map((q) => [q.id, q.state]), [[e2.id, 'MERGED']]);
  // The second run resumed the epic: its first session is the build that asked, not a new plan.
  assert.deepEqual(fs.readdirSync(path.join(run2, 'epics', e2.id)).filter((n) => /-\d+$/.test(n)).sort(), ['audit-1', 'build-1', 'verify-1']);
  assert.ok(git(p.clone, 'merge-base', '--is-ancestor', tip1, 'develop') === '', 'the work the first run left on the branch is what merged');
  // One gates/ for both runs: the first run's gate file is the one the second run used.
  assert.deepEqual(fs.readdirSync(path.join(p.state, 'gates')), [`${e2.id}-1.json`]);
  const used = readJson(path.join(p.state, gate.file));
  assert.deepEqual([used.run, used.decided.used.run, used.decided.used.session], [path.basename(run1), path.basename(run2), 'build-1']);
  const answered = fs.readFileSync(path.join(run2, 'epics', e2.id, 'build-1', 'hooks.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).find((h) => h.rule === 'R8');
  assert.equal(answered.decision, 'answer');
  assert.match(answered.reason, /^answered from the owner's recorded decision: Fix now$/);
  const report2 = readJson(path.join(run2, 'report.json'));
  assert.deepEqual([report2.referee.gatesAnswered, report2.referee.ownerAnswers], [0, 1]); // never reported as a policy answer
  assert.deepEqual(report2.gates.map((g) => [g.file, g.fromEarlierRun]), [[gate.file, true]]);
  // Each run keeps its own directory and report; nothing offers that answer again.
  assert.deepEqual(fs.readdirSync(path.join(p.state, 'runs')).sort(), [path.basename(run1), path.basename(run2)].sort());
  assert.deepEqual(readJson(path.join(run1, 'report.json')).epics.map((e) => e.outcome), ['MERGED', 'PARKED']);
  assert.deepEqual(preflight(p, '--allow-test-double').launch.decidedGates, []);
  assert.equal(git(p.project, 'status', '--porcelain'), '', 'the project is never written by a run');
});

test('the queue is remembered: readiness offers the last confirmed queue minus what finished, beside the full list', async (t) => {
  const p = makeProject(t);
  const e2 = addEpic(p.project, { id: 'Lg2Cat4', slug: 'categories', name: 'Categories', nn: '02' });
  const e3 = addEpic(p.project, { id: 'Lg3Rep6', slug: 'report', name: 'Report', nn: '03' });
  assert.equal(preflight(p, '--allow-test-double').launch.lastQueue, null, 'no run yet');

  // The owner cut the queue to two of three; one merged, the other parked (a budget stop, with a resume gate).
  p.scenario({ ...happy(E1), [`${e2.id}/plan`]: planScript(e2), [`${e2.id}/build`]: { actions: buildActions(e2), result: { subtype: 'error_max_turns', is_error: true } } });
  const first = preflight(p, '--allow-test-double');
  confirm(first.launch, p.project, [E1.id, e2.id], { allowTestDouble: true });
  await launchAndWait(first.launch);
  assert.deepEqual([p.epic(E1.id).state, p.epic(e2.id).state], ['MERGED', 'PARKED']);

  const next = preflight(p, '--allow-test-double');
  assert.deepEqual(next.launch.lastQueue, { run: first.launch.run, ids: [e2.id], labels: [`${e2.id} (${e2.slug}) — Categories`], finishedSince: [E1.id] });
  // A strict subset of what could run tonight: the skill asks which; the driver proposes nothing by itself.
  const eligible = next.epics.filter((e) => e.eligibility !== 'complete').map((e) => e.id);
  assert.deepEqual(eligible, [e2.id, e3.id]);
  assert.match(SKILL, /Same queue as last time \(<labels>\) or all <N> eligible epics\?/);
});

test('SKILL.md: one command, one session — Step 0 follows the driver\'s `next`, the skill attends the run, and nothing hands the owner a command to come back with', () => {
  const flat = SKILL.replace(/\s+/g, ' ');
  for (const rule of [
    '## Step 0: Where are we', 'status --project "<root>" --json', 'the driver decides it, you do not', 'add `--queue <id>,<id>`',
    '## Step 3b: Attend', 'watch --workspace "<ws>" --run "<run>" --replay', '`timeout_ms: 1800000`', '`--once --after <n>`', 'go to Step 0. That is the loop.',
    "Running. I'll stay here and tell you what happens. You can ask how it's going, say stop, or close this window — it keeps running, and `/peak-workflow:autopilot` picks it back up.",
    'A `REFUSED …` line is kept for the closing screen\'s friction list, not relayed', '`REFUSED 3 times …` is relayed once', '`PushNotification`',
    "technical reason I'll decide how to carry on and continue it automatically (up to 2 times", '`DRIVER continue --workspace "<ws>" --json`', 'stopped for a technical reason (<the entry\'s `why`>), so autopilot <the entry\'s `did`>, as you asked.', '**A technical stop at its limit.**', '`Leave it for now` is this question\'s `Decide later`', '**Decided for you** comes from `decidedForYou`', 'An entry with `weakened` names a test it\nchanged that now checks less'.replace(/\s+/g, ' '),
    'Only `DRIVER continue` applies it', 'you never record "resume" on a gate yourself', '"autoContinue": 2', '"endBy": null',
    'The popup hides the chat: put what the owner must read inside the question text.',
    'A `still …` heartbeat is relayed as it is', '**You are the announcer, not the commentator.**', '`DRIVER configure --project "<root>" --run-budget <n>`', '**Do it for them.**', '`git branch -D autopilot/<integration>`', '`Commit it for me (Recommended)`', 'Never stage anything else.', 'Never hand them a terminal command', '`Bring it in for me (Recommended)`', '`Combine them for me (Recommended)`', 'run `git merge --abort`',
    '**Screens merged without your look:**', '`DRIVER configure --project "<root>" --look after`', 'never set it unasked',
    '**Fixes the final check makes are listed at the end.**', 'There is nothing to turn on or off.', '**Fixed during the final check, without asking:**',
    '**What must be seen for real.**', '`Start it so I can check for real (Recommended)`', 'never record a yes for them from the pictures', '"how": "live" | "pictures"',
    'Write `relaunch.config` exactly as given to `<relaunch.runDir>/config.json`', 'ask nothing again', 'except what `relaunch.ask` names', 'comes from your project\'s autopilot.json, not a figure you gave.', '`"budgetConfirmed": true`', '`"chainBudgetUsd": n`', 'add each answer to the config under that key',
    '## Closing screen', '**Things autopilot got in the way of:**', '**Do this next:** <exactly one thing>',
    // Seen live: the owner waited on a browser with no word, and the attending session guessed.
    '`NEEDS YOU: …`', 'Relay it at once, as "Needs you now: <what>"', 'never guess beyond them', '**Say what an option asks of the owner.**',
    'means you must be at this computer in the next few minutes', 'That is a fact about the option, not a recommendation', '**Say what the answer does, and what the owner will see**',
    'The session that asked picks up where it was; it does not start the step over.',
    // The owner decides about real money once, at launch; no session decides it silently.
    '**Not proven for real:** <only when `unproven` has entries>', 'Never soften it, never leave one out, and never fold it into a count.',
    // Seen live: a defect the final check saw sat under "not proven", and the epic merged unasked.
    '**Seen wrong and left as is:** <only when `left` has entries>', 'It is not "not proven"', '(`kind` `defect`, from runs before 3.1.0)',
    // #40 item 16: a reviewer that barely looked was passed like a careful one.
    '**A `thin-review` gate, in plain words.** Only a run before 3.1.0 asks this', 'The reviewer barely looked', 'the independent reviewer barely looked, twice; the final check ran anyway', '(`kind` `thin-review`, from runs before 3.1.0;',
    '**Real money, asked before the proof spends it.**', '**Real money, only if Step 1 did not ask it.**', '`Yes — when a check needs it (Recommended)`', '`No — never spend`', '"realSpend": true', 'Never write `true` unasked.',
    // Seen live: with the owner away, two sessions each waited five minutes on a browser sign-in, and nobody could say how it ended.
    '**Whether they will be there, asked in the same popup.**', "`No — I'll be away`", "`Yes — I'm here`", '"attended": false', 'that is `false`, whatever was picked',
    '**A question about a requirement, in plain words first.**', 'A gate with four options goes in the popup with its four options and no `Decide later`', '"Close the popup to decide later."',
    '**Pictures of the screens.**', 'open that page once, as above, and nothing else for the pictures', 'open them all in the system\'s picture viewer with one command', 'macOS `open -a Preview "<path>" "<path>" …` (one Preview window)', 'also send them in one call with the captions, for an owner on another device', '`Take the pictures for me (Recommended)`', '**What the verifier saw in the pictures:** <only when `seen` has entries>',
    '`NO LONGER NEEDS YOU: …`', 'Never say whether a `NEEDS YOU` step was done from anything but this line.', '`Progress: …`',
  ]) assert.ok(flat.includes(rule), rule);
  // Every answer `driver.mjs status` can give has its row in Step 0.
  for (const next of ['attend', 'decide', 'continue', 'readiness', 'fetch', 'nothing']) assert.match(SKILL, new RegExp(`^\\| \`${next}\` \\| `, 'm'), next);
  // What the loop made unnecessary is gone.
  for (const old of ['tail -f', 'You can close Claude Code now', 'In the morning: `/peak-workflow:autopilot report`', 'Tell the user, then end', 'Do not wait for the run, poll it', 'Run `/peak-workflow:autopilot report` again', 'Then offer `/peak-workflow:autopilot report`']) assert.ok(!flat.includes(old), old);
});

test('the loop, end to end: launch, a technical stop, status says continue, the standing answer, a relaunch from status, merged, fetch', async (t) => {
  const p = makeProject(t);
  const status = (...more) => driver('status', '--project', p.project, '--json', ...more).json();
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } } });

  // Step 0 → readiness; Steps 1–3 as before, with the attended config: no end time, the standing answer.
  assert.equal(status().next, 'readiness');
  const pre = preflight(p, '--allow-test-double');
  confirm(pre.launch, p.project, [E1.id], { allowTestDouble: true, endBy: null, autoContinue: 2, realSpend: true });
  await launchAndWait(pre.launch);
  // Named only now: without a name to record, the run leaves the stop to `continue` (it would apply the answer itself).
  git(p.project, 'config', 'user.name', 'Todd Schavey'); // the owner (the seed's epic is planned by them), as `decide` and `continue` record them
  // Step 3b's watch command, as SKILL.md words it, on the run that just ended.
  const watchLine = SKILL.split('\n').find((l) => l.includes('driver.mjs" watch ')).trim().replaceAll('${CLAUDE_PLUGIN_ROOT}', PLUGIN_DIR).replaceAll('<ws>', p.state).replaceAll('<run>', pre.launch.run);
  const watched = spawnSync('sh', ['-c', watchLine], { encoding: 'utf8' });
  assert.equal(watched.status, 0, watched.stderr);
  const said = watched.stdout.trim().split('\n');
  assert.deepEqual(said.slice(-2), [`Stopped: ${E1.id} — CSV import — a step reached its limit`, 'RUN ENDED: everything queued was worked through. Spent $0.41 of $80.']);

  // Step 0 → continue: the driver applies the owner's standing answer; the skill only relaunches.
  const s1 = status('--queue', E1.id);
  assert.deepEqual([s1.next, s1.autoContinue.length, s1.waiting.length], ['continue', 1, 0]);
  const c = driver('continue', '--workspace', s1.workspace, '--json');
  assert.equal(c.status, 0, c.stderr);
  assert.deepEqual(readJson(path.join(p.state, 'gates', `${E1.id}-1.json`)).decided, { answer: 'Resume from where it stopped', by: 'Todd Schavey', date: localDate(), scope: 'next-run', standing: true });
  const s2 = status('--queue', E1.id);
  assert.equal(s2.next, 'readiness');
  assert.deepEqual(s2.relaunch.ask, ['attended'], 'real money was answered at launch; whether the owner is there never was, so it is asked once');
  assert.deepEqual([s2.relaunch.config.queue, s2.relaunch.config.continues, s2.relaunch.config.autoContinue, s2.relaunch.config.endBy, s2.relaunch.config.realSpend, s2.realSpend], [[E1.id], pre.launch.run, 2, null, true, true]);

  // Step 3 item 5: relaunch.config written as given, the same launch line with the names status gave.
  p.scenario(happy(E1));
  fs.mkdirSync(s2.relaunch.runDir, { recursive: true });
  fs.writeFileSync(path.join(s2.relaunch.runDir, 'config.json'), JSON.stringify(s2.relaunch.config, null, 2));
  await launchAndWait({ workspace: s2.workspace, run: s2.relaunch.run, runDir: s2.relaunch.runDir });
  assert.equal(p.epic(E1.id).state, 'MERGED');

  // Step 0 → fetch: the closing screen's facts.
  const end = status('--queue', E1.id);
  assert.deepEqual([end.next, end.merged, end.waiting, end.spentUsd, end.runBudgetUsd, end.sync.fetch.length], ['fetch', [`${E1.id} (${E1.slug}) — CSV import`], [], 2.02, 80, 2]);
  assert.equal(git(p.project, 'status', '--porcelain'), '', 'the project is never written by the loop');
});

test('a relaunch asks again whether the owner is there once the last run ended over an hour ago (live: one "away" rode a dozen relaunches)', async (t) => {
  const p = makeProject(t);
  const status = () => driver('status', '--project', p.project, '--json', '--queue', E1.id).json();
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } } });
  const pre = preflight(p, '--allow-test-double');
  confirm(pre.launch, p.project, [E1.id], { allowTestDouble: true, autoContinue: 2, attended: false, mode: 'full' });
  await p.go({ run: pre.launch.run });
  git(p.project, 'config', 'user.name', 'Todd Schavey');
  assert.equal(driver('continue', '--workspace', p.state, '--json').status, 0);
  const fresh = status();
  assert.deepEqual([fresh.relaunch.ask, fresh.relaunch.config.attended], [[], false], 'just ended: the answer stands');
  const file = path.join(p.runDir(), 'state.json');
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), endedAt: new Date(Date.now() - 2 * 3600e3).toISOString() }));
  const old = status();
  assert.deepEqual([old.relaunch.ask, 'attended' in old.relaunch.config], [['attended'], false], 'two hours later: asked again, not carried');
});

test('a relaunch asks about a budget from the project\'s autopilot.json the owner never confirmed (H5: $460.22 rode a chain unseen)', async (t) => {
  const p = makeProject(t);
  const status = () => driver('status', '--project', p.project, '--json', '--queue', E1.id).json();
  assert.equal(driver('configure', '--project', p.project, '--run-budget', '300').status, 0);
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } } });
  const pre = preflight(p, '--allow-test-double');
  assert.deepEqual([pre.launch.budgetFrom, pre.launch.config.runBudgetUsd], ['project autopilot.json', 300]);
  confirm(pre.launch, p.project, [E1.id], { allowTestDouble: true, autoContinue: 2, attended: true, mode: 'full', runBudgetUsd: 300 }); // an older skill: no budgetFrom, never confirmed
  await p.go({ run: pre.launch.run });
  git(p.project, 'config', 'user.name', 'Todd Schavey');
  assert.equal(driver('continue', '--workspace', p.state, '--json').status, 0);
  const s1 = status();
  assert.deepEqual([s1.relaunch.ask, s1.relaunch.budgetFrom, s1.relaunch.budget.chainUsd, s1.relaunch.budget.from, s1.relaunch.budget.confirmed], [['budget'], 'project autopilot.json', 300, 'project autopilot.json', false]);
  assert.equal(s1.relaunch.budget.leftUsd, +(300 - s1.relaunch.budget.spentUsd).toFixed(2));
  // Keep: confirmed once, never asked again in this chain.
  const file = path.join(p.runDir(), 'config.json');
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), budgetConfirmed: true }));
  assert.deepEqual(status().relaunch.ask, [], 'kept: not asked again');
  // A new total for the whole chain replaces the project's figure.
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), chainBudgetUsd: 500 }));
  const s2 = status();
  assert.deepEqual([s2.relaunch.ask, s2.relaunch.budget.chainUsd, s2.relaunch.budgetFrom, chainOf(p.state, pre.launch.run).runBudgetUsd], [[], 500, 'owner', 500]);
  // A launch that confirmed the budget and recorded its source is never asked.
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), chainBudgetUsd: undefined, budgetFrom: 'project autopilot.json', budgetConfirmed: true }));
  assert.deepEqual([status().relaunch.ask, status().relaunch.budgetFrom], [[], 'project autopilot.json']);
});

test('a relaunch asks about real money once when the chain never answered it and a key file is now copied in; never when the copy is empty', async (t) => {
  const p = makeProject(t);
  const status = () => driver('status', '--project', p.project, '--json', '--queue', E1.id).json();
  p.scenario({ [`${E1.id}/plan`]: planScript(E1), [`${E1.id}/build`]: { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } } });
  const pre = preflight(p, '--allow-test-double');
  confirm(pre.launch, p.project, [E1.id], { allowTestDouble: true, autoContinue: 2, attended: true, mode: 'full' }); // money never asked: nothing was copied in
  await p.go({ run: pre.launch.run });
  git(p.project, 'config', 'user.name', 'Todd Schavey'); // who `continue` records; named earlier, the run would have applied the answer itself
  assert.equal(driver('continue', '--workspace', p.state, '--json').status, 0);
  assert.deepEqual(status().relaunch.ask, [], 'no key file in the copy: nothing to ask');
  fs.writeFileSync(path.join(p.project, '.env'), 'KEY=1\n');
  assert.equal(driver('configure', '--project', p.project, '--copy', '.env').status, 0);
  const s = status();
  assert.deepEqual([s.relaunch.ask, 'realSpend' in s.relaunch.config], [['realSpend'], false], 'a key file is copied in now: asked once');
  // Answered: the relaunch carries it and asks nothing again.
  fs.mkdirSync(s.relaunch.runDir, { recursive: true });
  fs.writeFileSync(path.join(s.relaunch.runDir, 'config.json'), JSON.stringify({ ...s.relaunch.config, realSpend: false }, null, 2));
  p.scenario({ [`${E1.id}/build`]: { actions: buildActions(E1, { commit: false }), result: { subtype: 'error_max_turns', is_error: true } } });
  git(p.project, 'config', '--unset', 'user.name');
  await p.go({ run: s.relaunch.run });
  git(p.project, 'config', 'user.name', 'Todd Schavey');
  assert.equal(driver('continue', '--workspace', p.state, '--json').status, 0);
  const again = status();
  assert.deepEqual([again.relaunch.ask, again.relaunch.config.realSpend], [[], false]);
});

test('SKILL.md: the launch asks how careful the run is, writes the answer as `mode`, asks it on a relaunch that never had it, and reads out what a provisional run decided', () => {
  const flat = SKILL.replace(/\s+/g, ' ');
  for (const text of [
    '"How careful should this run be?"', '`Full (Recommended)`', '"You decide as it goes. It stops and asks whenever a requirement, a deferral or a look needs you"',
    '`Provisional`', '"The AI decides now, you confirm later. It keeps building where a Full run would stop and ask: it makes the calls that are yours (a requirement correction, a deferral, a screen to look at) and lists every one at the end for you to review"',
    '"Confirm later" is an invitation, not a gate',
    'The answer is the run\'s `mode`: `"full"` or `"provisional"`', 'Never pick Provisional for the owner', 'The AI decides now, you confirm later', 'You decide as it goes', 'nothing is ever pushed',
    '`mode` (how careful the run is)', 'for `mode`, `"full"` or `"provisional"`',
    '**Decided for you in this provisional run:** <only when `mode` is `provisional`, or one of its four sources has an entry>', 'its `check` exactly as given', 'never as verified', 'none folded into a count',
  ]) assert.ok(flat.includes(text), text);
  assert.match(SKILL, /"attended": false,\n\s+"mode": "full"\n\s+\}/, 'the config.json block carries the mode');
  // The launch questions fit one popup (AskUserQuestion takes at most four): whether they will be there, how careful,
  // and the real-money question only when Step 1 did not ask it.
  assert.equal((SKILL.match(/asked in the same popup\.\*\*/g) ?? []).length, 2);
  assert.match(SKILL, /\*\*Real money, only if Step 1 did not ask it\.\*\*/);
});

test('SKILL.md: launch-screen leftovers — real money asked before the launch check spends it, the launch question names the budget and end time, --by on a refusal, Provisional looks, a mid-run settings change', () => {
  const flat = SKILL.replace(/\s+/g, ' ');
  // (1) Real money: in Step 1, before `prepare` runs, and the "never spend" gates are left out of the proof and the probe.
  const step1 = fs.readFileSync(path.join(SKILL_DIR, 'READINESS.md'), 'utf8').replace(/\s+/g, ' ');
  const money = step1.indexOf('**Real money, asked before the proof spends it.**');
  assert.ok(money > 0 && money < step1.indexOf('Run `DRIVER prepare --project "<root>"`'), 'the money question comes before item d runs prepare');
  for (const text of ['ask the real-money question before item d runs', 'in the same `AskUserQuestion` call as a copy question when one is asked',
    '`Yes — when a check needs it (Recommended)`', '`No — never spend`', 'a Provisional run never answers money for the owner',
    'items d and e leave out the `--gate` flag of every gate item b found needing a copied file', 'was not tried at launch: you said never spend',
    'except one that needs a copied file when the owner said `No — never spend`']) assert.ok(step1.includes(text), text);
  assert.ok(flat.includes('When it was not asked there and `launch.env.copy` is not empty now'), 'Step 2 asks it only as a fallback');
  // (2) The launch question carries the limits itself.
  for (const text of ['"Launch autopilot on these <N> epics? It stops at $<budget> spent in this launch or at <end time>, whichever comes first.', 'With no end time the sentence reads "It stops at $<budget> spent in this launch."', 'These epics already cost $<total> in <runs> earlier run(s); that is not counted against this launch.', 'Never save a computed remainder', '`launch.config.runBudgetUsd`', '`launch.endByLocal`', 'The limits are the same for a Full and a Provisional run.']) assert.ok(flat.includes(text), text);
  // (4) decide and continue: ask the owner's name once on the refusal and retry with --by.
  for (const text of ['else from the newest commit a person made in the project', 'If it refuses with "no name to record", ask the owner once', 'run it again with `--by "<their name>"`', 'on "no name to record", ask the owner\'s name once and add `--by "<name>"`']) assert.ok(flat.includes(text), text);
  // (6) Provisional: an epic the screen says waits for a look does not wait.
  assert.ok(flat.includes('The epics the screen above says wait for the owner to look do not wait in a Provisional run'));
  // (5) A step's model changed while a run goes reaches its next step.
  assert.ok(flat.includes('A run that is already going picks the change up at its next step; the step running now keeps what it started with.'));
});

test('readiness: autopilot\'s own settings file is not an uncommitted change; anything else still is', (t) => {
  const p = makeProject(t);
  const warnOf = () => preflight(p).launch.warn.filter((w) => /uncommitted change/.test(w));
  assert.deepEqual(warnOf(), []);
  const r = driver('configure', '--project', p.project, '--budget', 'build.model=opus');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(p.project, '.claude', 'peak-workflow', 'autopilot.json')), 'configure wrote the file, in an untracked .claude/ folder');
  assert.match(git(p.project, 'status', '--porcelain'), /^\?\? \.claude\/$/);
  assert.deepEqual(warnOf(), [], 'the untracked .claude/ holding only autopilot.json');
  fs.writeFileSync(path.join(p.project, '.claude', 'notes.md'), 'mine\n');
  assert.match(warnOf().join('\n'), /^1 uncommitted change\(s\) in the project/);
  fs.rmSync(path.join(p.project, '.claude', 'notes.md'));
  fs.writeFileSync(path.join(p.project, 'scratch.txt'), 'x\n');
  assert.match(warnOf().join('\n'), /^1 uncommitted change\(s\)/);
  fs.rmSync(path.join(p.project, 'scratch.txt'));
  // Committed, then changed by `configure`: a modified tracked file (" M", the first line of the status) is not counted either.
  git(p.project, 'add', '.claude'); git(p.project, 'commit', '-qm', 'chore: autopilot settings');
  assert.equal(driver('configure', '--project', p.project, '--budget', 'build.model=sonnet').status, 0);
  assert.match(git(p.project, 'status', '--porcelain'), /M \.claude\/peak-workflow\/autopilot\.json/);
  assert.deepEqual(warnOf(), []);
});

test('SKILL.md: a question the owner put off never hides an epic that can run (`ready`; Pilot Light, 2026-11-24)', () => {
  const flat = SKILL.replace(/\s+/g, ' ');
  for (const text of ['when `ready` names epics (work no waiting question holds), go to Steps 1–3 for those', 'A question put off never hides `ready` work', 'or offers the `ready` epics through Steps 1–3',
    // Nor a technical stop the standing answer covers, nor finished work waiting to be brought in.
    'First, when `autoContinue` is not empty, do the `continue` row.', 'also say the first of items 3 and 4 that applies']) assert.ok(flat.includes(text), text);
  assert.ok(flat.indexOf('2. `sync.fetch` has lines') < flat.indexOf('3. Questions still wait'), 'bringing work in comes before a question put off');
  // A budget raised on the closing screen after a run stopped at it goes back to Step 0, which relaunches; one raised
  // at the launch question never does (it would launch before the owner said so).
  for (const text of ['Only on the closing screen, and only when the last run stopped at its budget', 'or from a budget raised on the closing screen, relaunch']) assert.ok(flat.includes(text), text);
});

test('readiness: the connectors a run has, from `claude mcp list` — names, sources, a count; a failed listing is null and one warning (#43)', (t) => {
  const p = makeProject(t);
  const list = ['Checking MCP server health…', '',
    'claude.ai Gmail: https://gmailmcp.googleapis.com/mcp/v1 - ✔ Connected',
    'claude.ai Google Drive: https://drivemcp.googleapis.com/mcp/v1 - ! Needs authentication',
    'playwright: npx @playwright/mcp@latest --user-data-dir /x - ✔ Connected',
    'plugin:design:slack: https://mcp.slack.com/mcp (HTTP) - ! Needs authentication',
    'broken: node server.js - ✗ Failed to connect',
    'plugin:design:gmail:  (HTTP) - - Not configured'].join('\n');
  p.scenario({ 'mcp list': { out: list } });
  const launch = preflight(p, '--allow-test-double').launch;
  assert.deepEqual(launch.connectors, {
    list: [
      { name: 'Gmail', source: 'claude.ai', status: 'connected' },
      { name: 'Google Drive', source: 'claude.ai', status: 'needs-sign-in' },
      { name: 'playwright', source: 'local', status: 'connected' },
      { name: 'slack', source: 'plugin', status: 'needs-sign-in' },
      { name: 'broken', source: 'local', status: 'failed' },
    ],
    connected: 2, needsSignIn: 2, failed: 1,
  });
  p.scenario({ 'mcp list': { out: 'boom', exit: 1 } });
  const bad = preflight(p, '--allow-test-double').launch;
  assert.equal(bad.connectors, null);
  assert.equal(bad.warn.filter((w) => /could not list your connectors/.test(w)).length, 1, bad.warn.join('\n'));
  p.scenario({});
  assert.deepEqual(preflight(p, '--allow-test-double').launch.connectors, { list: [], connected: 0, needsSignIn: 0, failed: 0 }, 'none set up');
});

test('SKILL.md: the launch screen names the connectors, read-only, and those needing a sign-in; the scope review flags a read with no connector or a connector write (#43)', () => {
  const flat = SKILL.replace(/\s+/g, ' ');
  for (const text of [
    'Sessions can use your connectors, read-only: <names, up to 5, then "and <N> more">. Browser tools work on your app\'s local pages, with your saved sign-ins.',
    '<names> need you to sign in before they can be used; they are skipped otherwise',
    '`launch.connectors`',
    'reads a result back from an outside service that no connector in `launch.connectors` reaches, or needs a connector to send, change or delete something',
    'will be listed as not proven for real',
    '**Connectors used:**',
  ]) assert.ok(flat.includes(text), text);
});

test('wrapup-epic Step 1.4b asks a failure the epic did not cause in the words the gate policy knows, with the options autopilot can carry out (#46 item 2)', () => {
  const wrapup = fs.readFileSync(path.join(PLUGIN_DIR, 'skills', 'wrapup-epic', 'SKILL.md'), 'utf8');
  const step = wrapup.slice(wrapup.indexOf('### Step 1.4b'));
  const template = (step.match(/`"<gate> failed on <tests>[^`]*"`/) ?? [])[0];
  assert.ok(template, 'the question is pinned in Step 1.4b');
  const row = readJson(path.join(PLUGIN_DIR, 'scripts', 'autopilot', 'policy', 'gates.json')).park.find((r) => r.kind === 'pre-existing');
  for (const f of row.fragments) assert.ok(template.includes(f), `the policy fragment "${f}" is in the skill's question`);
  assert.ok(step.includes('`["Accept as pre-existing", "Fix on this branch", "Stop — epic FAILs"]`'));
  assert.match(step, /run just the failing tests on the base, in a\s+scratch worktree/);
  assert.match(step, /\*\*Accept as pre-existing\*\* is not a FAIL/);
  assert.match(step, /This applies to an interactive wrapup too/);
});
