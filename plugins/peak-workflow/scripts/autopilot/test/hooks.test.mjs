// Referee hooks: fixture hook input is piped to each hook's stdin
// and the stdout JSON and exit code are asserted. No model is called.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { PLUGIN_DIR, localDate } from '../driver.mjs';
import { offeredLabel } from '../hooks/pretool.mjs';
import { fromBash, isTestPath, standingAnswer, testNamed, testNamedDirs } from '../lib.mjs';
import { E1, git, makeProject, planText, readJson } from './helpers.mjs';

const HOOKS = path.join(PLUGIN_DIR, 'scripts', 'autopilot', 'hooks');
const UID = typeof process.getuid === 'function' ? process.getuid() : 0; // Windows has no uid: the referee uses 0 too
const Q_START = `Start Epic ${E1.id} (${E1.slug}) — CSV import? Phase 1 — Core, planned by Todd Schavey on 2026-11-11`;
const START_OPTS = ['Start it', 'Show me the ready epics instead', 'Stop'];

/** A workspace as the driver leaves it mid-run: private clone, a run with state.json, one step directory. */
function referee(t, { role = 'builder', branch = E1.branch, config = {}, sandbox = false, seed = null } = {}) {
  const p = makeProject(t, { config });
  if (seed) { seed(p.project); git(p.project, 'add', '-A'); git(p.project, 'commit', '-q', '-m', 'test: seed'); }
  git(p.project, 'clone', '-q', '--no-hardlinks', '--branch', 'develop', p.project, p.clone);
  git(p.clone, 'remote', 'remove', 'origin');
  if (branch !== 'develop') git(p.clone, 'checkout', '-q', '-b', branch);
  const runDir = p.mockRun();
  if (sandbox) fs.writeFileSync(path.join(runDir, 'state.json'), JSON.stringify({ ...readJson(path.join(runDir, 'state.json')), sandbox: true })); // strict: the read jail too
  const step = path.join(runDir, 'epics', E1.id, `${role === 'planner' ? 'plan' : role === 'verifier' ? 'verify' : 'build'}-1`);
  const scratch = path.join(step, 'scratch');
  fs.mkdirSync(scratch, { recursive: true });
  const env = { ...process.env, AUTOPILOT_STATE: p.state, AUTOPILOT_RUN: runDir, AUTOPILOT_STEP: step, AUTOPILOT_ROLE: role, AUTOPILOT_EPIC: E1.id, AUTOPILOT_SCRATCH: scratch };
  const run = (hook, input, extraEnv = {}) => {
    const r = spawnSync(process.execPath, [path.join(HOOKS, hook)], { input: typeof input === 'string' ? input : JSON.stringify({ session_id: 's', cwd: p.clone, permission_mode: 'acceptEdits', ...input }), encoding: 'utf8', env: { ...env, ...extraEnv } });
    return { code: r.status, out: r.stdout ? JSON.parse(r.stdout) : null, stderr: r.stderr };
  };
  const pre = (tool_name, tool_input, extraEnv) => run('pretool.mjs', { hook_event_name: 'PreToolUse', tool_name, tool_input }, extraEnv);
  const bash = (command, extraEnv) => pre('Bash', { command }, extraEnv);
  const ask = (question, options, extraEnv) => pre('AskUserQuestion', { questions: [{ question, header: 'Gate', multiSelect: false, options: options.map((label) => ({ label, description: '' })) }] }, extraEnv);
  const hooksLog = () => fs.readFileSync(path.join(step, 'hooks.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  return { ...p, runDir, step, scratch, run, pre, bash, ask, hooksLog, gate: (n) => readJson(path.join(p.state, 'gates', `${E1.id}-${n}.json`)) };
}

// A path written into a Bash command the way a session writes it: on Windows in Git Bash's form (/c/Users/…), and
// quoted, because a temp path there can hold a space. Unchanged elsewhere, apart from the quotes.
const bp = (p) => (process.platform === 'win32' ? p.replace(/^([A-Za-z]):/, (_, d) => '/' + d.toLowerCase()).split('\\').join('/') : p);
const passes = (r, msg) => { assert.equal(r.code, 0, msg); assert.equal(r.out, null, `${msg}: expected no opinion, got ${JSON.stringify(r.out)}`); };
function denied(r, rule, re, msg) {
  assert.equal(r.code, 0, msg);
  assert.equal(r.out?.hookSpecificOutput?.permissionDecision, 'deny', `${msg}: expected a deny`);
  const reason = r.out.hookSpecificOutput.permissionDecisionReason;
  assert.ok(reason.startsWith(`autopilot ${rule}:`), `${msg}: ${reason}`);
  if (re) assert.match(reason, re, msg);
  return r.out;
}
const answered = (r, question, label) => {
  assert.equal(r.out?.hookSpecificOutput?.permissionDecision, 'allow', JSON.stringify(r.out));
  assert.deepEqual(r.out.hookSpecificOutput.updatedInput.answers, { [question]: label });
  assert.equal(r.out.hookSpecificOutput.updatedInput.questions[0].question, question);
  assert.equal(r.out.continue, undefined);
};
const parked = (r) => { denied(r, 'R8', /parked at human gate/); assert.equal(r.out.continue, false); assert.equal(r.out.stopReason, 'autopilot: parked at human gate'); };

test('R1 kill switch: with STOP present every tool call is denied and the session ends', (t) => {
  const h = referee(t);
  passes(h.bash('ls'), 'before STOP');
  fs.writeFileSync(path.join(h.state, 'STOP'), '');
  const out = denied(h.bash('ls'), 'R1', /STOP file/);
  assert.equal(out.continue, false);
  assert.match(out.stopReason, /STOP/);
  denied(h.pre('Read', { file_path: path.join(h.clone, 'README.md') }), 'R1');
});

test('sandbox on — R2 path jail: file tools stay in the clone; state, home and system files are denied', (t) => {
  const h = referee(t, { sandbox: true });
  passes(h.pre('Read', { file_path: path.join(h.clone, 'README.md') }), 'read in clone');
  passes(h.pre('Read', { file_path: 'src/index.js' }), 'relative read');
  passes(h.pre('Write', { file_path: path.join(h.clone, 'src', 'new.js'), content: 'x' }), 'write in clone');
  passes(h.pre('Grep', { pattern: 'x' }), 'grep with no path');
  denied(h.pre('Read', { file_path: '/etc/hosts' }), 'R2', /outside the private clone/);
  denied(h.pre('Read', { file_path: path.join(h.runDir, 'state.json') }), 'R2', /autopilot workspace/);
  denied(h.pre('Write', { file_path: path.join(h.state, 'settings.json'), content: '{}' }), 'R2', /autopilot workspace/);
  denied(h.pre('Edit', { file_path: path.join(h.state, 'gates', 'x.json'), old_string: 'a', new_string: 'b' }), 'R2');
  denied(h.pre('Read', { file_path: path.join(h.project, 'README.md') }), 'R2', /outside the private clone/);
  denied(h.pre('Glob', { pattern: '**/*', path: os.homedir() }), 'R2');
  denied(h.pre('Read', { file_path: path.join(os.homedir(), '.claude', 'projects', 'x', 'transcript.jsonl') }), 'R2');
  denied(h.pre('Read', { file_path: path.join(os.homedir(), '.claude', 'settings.json') }), 'R2');
  denied(h.pre('Edit', { file_path: path.join(h.clone, '.git', 'config'), old_string: 'a', new_string: 'b' }), 'R2', /\.git/);
  // Inherited setup is readable, never writable; plan mode's plan file and the sandbox temp dir are writable.
  passes(h.pre('Read', { file_path: path.join(PLUGIN_DIR, 'skills', 'start-epic', 'SKILL.md') }), 'read plugin');
  denied(h.pre('Write', { file_path: path.join(PLUGIN_DIR, 'skills', 'start-epic', 'SKILL.md'), content: 'x' }), 'R2', /read-only/);
  passes(h.pre('Read', { file_path: path.join(os.homedir(), '.claude', 'projects', 'x', 'memory', 'MEMORY.md') }), 'read memory');
  passes(h.pre('Read', { file_path: path.join(os.homedir(), '.claude', 'projects', 'x', 'abc', 'tool-results', 'b1.txt') }), 'read a saved tool output');
  passes(h.pre('Write', { file_path: path.join(os.homedir(), '.claude', 'plans', 'a-plan.md'), content: 'x' }), 'write plan file');
  passes(h.pre('Write', { file_path: `/tmp/claude-${UID}/scratch.txt`, content: 'x' }), 'write sandbox temp');
});

test('R2 scratch folder: a session writes temporary files in its step\'s scratch folder, with the sandbox on or off; the rest of the workspace stays closed', (t) => {
  for (const sandbox of [false, true]) {
    const h = referee(t, { sandbox });
    passes(h.pre('Write', { file_path: path.join(h.scratch, 'chk.json'), content: '{}' }), `write, sandbox ${sandbox}`);
    passes(h.pre('Read', { file_path: path.join(h.scratch, 'chk.json') }), 'read');
    passes(h.bash('node --test > "$AUTOPILOT_SCRATCH/out.txt" 2>&1'), 'redirect by name');
    passes(h.bash(`mkdir -p "${bp(h.scratch)}/probe" && cp src/index.js "${bp(h.scratch)}/probe/"`), 'absolute path');
    passes(h.bash('cd "$AUTOPILOT_SCRATCH" && ls'), 'cd');
    // Nothing else in the workspace opens with it, by name or by climbing out.
    denied(h.pre('Write', { file_path: path.join(h.step, 'hooks.jsonl'), content: 'x' }), 'R2', /autopilot workspace/);
    denied(h.pre('Read', { file_path: path.join(h.step, 'step.json') }), 'R2', /autopilot workspace/);
    denied(h.bash('cat "$AUTOPILOT_SCRATCH/../step.json"'), 'R2', /autopilot workspace/);
    denied(h.bash('echo x > "${AUTOPILOT_SCRATCH}/../../../../state.json"'), 'R2', /autopilot workspace/);
    denied(h.bash('cat "${AUTOPILOT_SCRATCH%/scratch}/step.json"'), 'R2', /as it is/);
    denied(h.bash('S=$AUTOPILOT_SCRATCH; cat $S/../step.json'), 'R2', /as it is/);
    denied(h.bash('D="${AUTOPILOT_SCRATCH}/.." && ls $D'), 'R2', /as it is/);
    // A link out of the scratch folder is judged by where it leads.
    fs.symlinkSync(h.state, path.join(h.scratch, 'ws'));
    denied(h.pre('Write', { file_path: path.join(h.scratch, 'ws', 'STOP'), content: '' }), 'R2', /autopilot workspace/);
  }
  // A refused write says where temporary files go.
  const h = referee(t, { sandbox: true });
  denied(h.pre('Write', { file_path: '/tmp/chk.json', content: '{}' }), 'R2', /Write temporary files in .*scratch.*\$AUTOPILOT_SCRATCH/);
  denied(h.bash('echo x > ~/chk.json'), 'R2');
  const off = referee(t);
  denied(off.bash('echo x > ~/chk.json'), 'R2', /Write temporary files in .*scratch/);
  denied(off.pre('Write', { file_path: path.join(os.homedir(), 'chk.json'), content: '{}' }), 'R2', /Write temporary files in .*scratch/);
  // The auditor only reads: it has no scratch folder.
  const a = referee(t, { role: 'auditor' });
  denied(a.pre('Write', { file_path: path.join(a.scratch, 'x.txt'), content: 'x' }), 'R2');
  denied(a.pre('Read', { file_path: path.join(a.scratch, 'x.txt') }), 'R2');
});

test('R2 scratch folder: printing its name, an option or quoted code is not a copy; a real assignment still is (Pilot Light, 2026-11-22/23)', (t) => {
  const h = referee(t);
  // Refused live, and nothing was copied: the final check's first command, an option, a line of Python.
  passes(h.bash('git remote; echo "scratch=$AUTOPILOT_SCRATCH"'), 'echo text');
  passes(h.bash('git status --short && git branch --show-current && echo "SCRATCH=$AUTOPILOT_SCRATCH"'), 'echo text after other commands');
  passes(h.bash("echo 'AUTOPILOT_SCRATCH=' \"$AUTOPILOT_SCRATCH\""), 'single-quoted text');
  passes(h.bash('node tools/shot.js --filename="$AUTOPILOT_SCRATCH/s01-320.png"'), 'an option');
  passes(h.bash(`python3 -I -c "import json;d=json.load(open('$AUTOPILOT_SCRATCH/states.json'));print(d)"`), 'quoted code');
  // A file below the folder as the prefix of one command is no copy: the name ends with that command (refused live).
  passes(h.bash('PORT=3917 NODE_ENV=test CONTROL="$AUTOPILOT_SCRATCH/control.json" bun apps/api/src/index.ts'), 'a prefix with a file');
  passes(h.bash('ls; (CONTROL="${AUTOPILOT_SCRATCH}/control.json" node a.js)'), 'a prefix, braces, in a group');
  passes(h.bash('X=1 CONTROL=\'$AUTOPILOT_SCRATCH/c.json\' node a.js && echo ok'), 'single quotes');
  // A name that holds a file (or folder) below the scratch folder, on its own, is no copy either (2026-11-25, refused live in a loop).
  for (const c of [
    'F="$AUTOPILOT_SCRATCH/fresh" && mkdir -p "$F"',
    'ls; (CONTROL="${AUTOPILOT_SCRATCH}/control.json"; node a.js)',
    'CONTROL="$AUTOPILOT_SCRATCH/control.json"; node a.js',
    'A=1 CONTROL="$AUTOPILOT_SCRATCH/c.json" && node a.js',
    'for f in a b; do\n  out="$AUTOPILOT_SCRATCH/step5-foo.txt"\n  node --test "test/$f.test.js" > "$out" 2>&1\n  tail -3 "$out"\ndone',
    'for f in a b; do out="$AUTOPILOT_SCRATCH/step5-foo.txt"; node --test "test/$f.test.js" > "${out}" 2>&1; tail -3 $out; done',
  ]) passes(h.bash(c), c);
  // Such a name is read as its value: where it leads is judged like any path.
  denied(h.bash('out="$AUTOPILOT_SCRATCH/a.txt"; cat "$out/../../step.json"'), 'R2', /autopilot workspace/);
  denied(h.bash('for f in a; do out="$AUTOPILOT_SCRATCH/a.txt"; echo x > "$out/../../step.json"; done'), 'R2', /autopilot workspace/);
  // Copies into a variable, which a later command could cut down: still refused, at the start of any command.
  for (const c of [
    'S="$AUTOPILOT_SCRATCH" && cat "$S/run-head.ts"',
    'export S=$AUTOPILOT_SCRATCH',
    'OUT="$AUTOPILOT_SCRATCH" node tools/shot.js',
    'CONTROL="$AUTOPILOT_SCRATCH/../x.json" node a.js',
    'CONTROL="$AUTOPILOT_SCRATCH/$NAME" node a.js',
    'x=$(S=$AUTOPILOT_SCRATCH; echo $S)',
    'for f in a b; do S="$AUTOPILOT_SCRATCH"; cat "$S/x"; done', // after `do` on the same line: an assignment all the same
    'if true; then S=$AUTOPILOT_SCRATCH; fi',
    'out="$AUTOPILOT_SCRATCH/a/b.txt"; cat "${out%/a/b.txt}/../step.json"', // cut down
    'out="$AUTOPILOT_SCRATCH/a.txt"; echo ${!out}',
    'out="$AUTOPILOT_SCRATCH/a.txt"; out="$out/../.."; ls "$out"', // given a second value
    'out="$AUTOPILOT_SCRATCH/x"; b=$out; cd "$AUTOPILOT_SCRATCH/a/b" && cat "$b/../../step.json"', // copied into another name
    'out="$AUTOPILOT_SCRATCH/x"; read -r out < p; cat "$out/step.json"',
    'out="$AUTOPILOT_SCRATCH/x"; for out in /a /b; do cat "$out"; done',
    'out="$AUTOPILOT_SCRATCH/x"; printf -v out %s "$HOME"; cat "$out"',
  ]) denied(h.bash(c), 'R2', /as it is: do not copy it into a variable/, c);
});

test('Bash: the body of a quoted heredoc is text, not commands; a body for a shell is still read (Pilot Light, 2026-11-23)', (t) => {
  const h = referee(t);
  const hd = (head, body, delim = 'EOF', tail = '') => `${head}\n${body}\n${delim}${tail}`;
  // Refused live: a table cell `kind` read as the container tool, a test import read as a path in the workspace.
  passes(h.bash(hd("python3 - <<'EOF'", "s='''| `kind` | e.g. audit |\n| `gh` | sudo docker |'''\nopen('docs/x.md','w').write(s)")), 'markdown in a Python heredoc');
  passes(h.bash(hd("python3 - <<'EOF'", "s=s.replace('a','import { c } from \"../support/control\";')")), 'a relative path in a string');
  passes(h.bash(hd("cat > docs/n.md <<'EOF'", 'run `docker ps` and `sudo ls`', 'EOF', '\ngit status')), 'cat to a file');
  passes(h.bash(hd('cat <<-"EOT"', '\tgh issue', '\tEOT')), 'a double-quoted, indented delimiter');
  // Still read: a command before or after the body, a shell that runs the body, an unquoted body, a redirect on the header, a body never closed.
  denied(h.bash(hd("python3 - <<'EOF'", 'print(1)', 'EOF', '\ndocker ps')), 'R4', null, 'command after the body');
  denied(h.bash(hd("docker ps && python3 - <<'EOF'", 'print(1)')), 'R4', null, 'command before the body');
  denied(h.bash(hd("bash <<'EOF'", 'sudo ls')), 'R4', null, 'body run by a shell');
  denied(h.bash(hd("sh <<'EOF'", 'docker ps')), 'R4', null, 'body run by sh');
  denied(h.bash(hd('python3 - <<EOF', '$(docker ps)')), 'R4', null, 'unquoted body expands');
  denied(h.bash(hd("cat > ../outside.md <<'EOF'", 'x')), 'R2', null, 'redirect target on the header line');
  denied(h.bash("python3 - <<'EOF'\nx\n; docker ps"), 'R4', null, 'never closed');
});

test('R2 scratch folder: a resumed session may keep using the scratch folder of an earlier step of the same epic, and nothing else of it (Pilot Light, 2026-11-23)', (t) => {
  const h = referee(t);
  const earlier = path.join(path.dirname(h.step), 'build-0', 'scratch');
  fs.mkdirSync(earlier, { recursive: true });
  passes(h.pre('Write', { file_path: path.join(earlier, 'zz-look.spec.ts'), content: 'x' }), 'write in an earlier step\'s scratch');
  passes(h.pre('Read', { file_path: path.join(earlier, 'zz-look.spec.ts') }), 'read there');
  passes(h.bash(`echo x > "${bp(earlier)}/out.txt"`), 'a redirect there');
  // Windows and macOS do not care about case in a path, so neither does the referee. Every folder it is given is read
  // back in its true case first; the epic's name is the one part that is not, so that is where case can differ.
  if (process.platform === 'win32' || process.platform === 'darwin') {
    passes(h.pre('Write', { file_path: path.join(earlier, 'case.txt'), content: 'x' }, { AUTOPILOT_EPIC: E1.id.toLowerCase() }), 'the epic named in other case');
  }
  // Still closed: the earlier step's own files, another epic's scratch, the run's files, a link out of it.
  denied(h.pre('Write', { file_path: path.join(path.dirname(earlier), 'hooks.jsonl'), content: 'x' }), 'R2', /autopilot workspace/);
  denied(h.pre('Write', { file_path: path.join(h.runDir, 'epics', 'OTHER', 'build-1', 'scratch', 'x'), content: 'x' }), 'R2', /autopilot workspace/);
  denied(h.pre('Write', { file_path: path.join(h.runDir, 'state.json'), content: 'x' }), 'R2', /autopilot workspace/);
  fs.symlinkSync(h.state, path.join(earlier, 'ws'));
  denied(h.pre('Write', { file_path: path.join(earlier, 'ws', 'STOP'), content: '' }), 'R2', /autopilot workspace/);
  // The auditor has no scratch folder and gets none of them.
  const a = referee(t, { role: 'auditor' });
  denied(a.pre('Write', { file_path: path.join(path.dirname(a.step), 'build-0', 'scratch', 'x'), content: 'x' }), 'R2');
});

test('Bash: single-quoted text is not cut at ; | && or brackets, and runs nothing; a quote that is escaped opens none (Pilot Light, 2026-11-24)', (t) => {
  const h = referee(t);
  // Refused live: the `;` inside a sed script cut it in two, and `"../support/samples"` read as a path in the workspace.
  passes(h.bash(`sed -i '' 's#^import { a } from "../support/samples";#import { b } from "../support/b";\\nimport { a } from "../support/samples";#' tests/unit/x.test.ts`), 'a sed script with ; and a relative import');
  passes(h.bash("grep -E 'kind|gh|docker' docs/notes.md"), 'a pattern with | and words that are tools');
  passes(h.bash("echo 'a && sudo ls; (docker ps)' > notes.txt"), 'text that only looks like commands');
  passes(h.bash("echo '$(docker ps)'"), 'a substitution in single quotes is literal');
  // Still read: everything outside single quotes, double quotes that run a substitution, and an escaped quote that hides nothing.
  denied(h.bash("echo 'ok' && docker ps"), 'R4', null, 'a command after a quoted word');
  denied(h.bash("echo 'ok'; sudo ls"), 'R4', null, 'after ;');
  denied(h.bash('echo "$(docker ps)"'), 'R4', null, 'substitution in double quotes');
  denied(h.bash("echo don\\'t; docker ps"), 'R4', null, 'an escaped apostrophe opens no quote');
  denied(h.bash("echo 'a' 'b' | docker run x"), 'R4', null, 'after a pipe');
  denied(h.bash("echo x; echo 'unclosed ; docker ps"), 'R4', null, 'an unclosed quote hides nothing');
});

test('R2 files CLAUDE.md names: a listed file outside the clone is read and run, never written; its neighbours stay closed', (t) => {
  for (const sandbox of [false, true]) {
    const h = referee(t, { sandbox });
    const home = path.join(h.tmp, 'home'); const HOME = { HOME: home, USERPROFILE: home, TMPDIR: path.join(h.tmp, 'tmp'), TEMP: path.join(h.tmp, 'tmp'), TMP: path.join(h.tmp, 'tmp') }; // the fake home must not count as a temp directory
    fs.mkdirSync(path.join(home, '.claude', 'scripts'), { recursive: true });
    const tether = path.join(home, '.claude', 'scripts', 'tethered.mjs'); const other = path.join(home, '.claude', 'scripts', 'other.mjs');
    for (const f of [tether, other, path.join(home, '.claude', 'settings.json')]) fs.writeFileSync(f, 'x');
    denied(h.pre('Read', { file_path: tether }, HOME), 'R2', undefined, `not listed yet, sandbox ${sandbox}`);
    denied(h.bash('node ~/.claude/scripts/tethered.mjs start', HOME), 'R2');
    const stateFile = path.join(h.runDir, 'state.json');
    fs.writeFileSync(stateFile, JSON.stringify({ ...readJson(stateFile), readFiles: [tether] }));
    passes(h.pre('Read', { file_path: tether }, HOME), 'read');
    passes(h.bash('node ~/.claude/scripts/tethered.mjs start -- npm run dev', HOME), 'run');
    denied(h.pre('Edit', { file_path: tether, old_string: 'x', new_string: 'y' }, HOME), 'R2', /read-only/);
    denied(h.bash('echo x > ~/.claude/scripts/tethered.mjs', HOME), 'R2');
    denied(h.pre('Read', { file_path: other }, HOME), 'R2');
    denied(h.pre('Read', { file_path: path.join(home, '.claude', 'settings.json') }, HOME), 'R2');
    denied(h.bash('ls ~/.claude/scripts', HOME), 'R2');
  }
});

test('sandbox on — R2 path jail: a symlink out of the clone is resolved and denied', (t) => {
  const h = referee(t, { sandbox: true });
  const outside = path.join(h.tmp, 'outside');
  fs.mkdirSync(outside); fs.writeFileSync(path.join(outside, 'secret.txt'), 's');
  fs.symlinkSync(outside, path.join(h.clone, 'link'));
  denied(h.pre('Read', { file_path: path.join(h.clone, 'link', 'secret.txt') }), 'R2', /outside the private clone/);
  denied(h.pre('Write', { file_path: 'link/new.txt', content: 'x' }), 'R2');
  denied(h.bash('cat link/../../outside/secret.txt'), 'R2');
});

test('sandbox on — R2 path jail: Bash absolute paths, cd targets and git -C are checked (best effort)', (t) => {
  const h = referee(t, { sandbox: true });
  passes(h.bash('node --test && ls -la src'), 'plain command');
  passes(h.bash('ls /usr/bin | head -3 && cat /dev/null'), 'system paths');
  passes(h.bash("grep -E '/foo/' src/index.js"), 'a regex is not a path');
  passes(h.bash(`cd "${bp(h.clone)}/src" && ls`), 'cd inside clone');
  passes(h.bash(`cd /tmp/claude-${UID} && ls`), 'cd to sandbox temp');
  passes(h.bash('curl -s https://example.com/x'), 'a URL is not a path');
  denied(h.bash('cd /tmp && ls'), 'R2', /cd target/);
  denied(h.bash('git -C ../x commit -m y'), 'R2', /git target/);
  denied(h.bash('cat ../settings.json'), 'R2', /autopilot workspace/);
  denied(h.bash(`cat "${bp(h.runDir)}/config.json"`), 'R2');
  denied(h.bash('ls ~/Documents'), 'R2');
  denied(h.bash('cat "$HOME/.ssh/id_rsa"'), 'R2');
  denied(h.bash('ls "$AUTOPILOT_STATE/gates"'), 'R2', /may not name/);
  denied(h.bash('cat "$AUTOPILOT_RUN/state.json"'), 'R2', /may not name/);
  denied(h.bash(`echo hi > "${bp(h.project)}/x.txt"`), 'R2');
});

test('R2 declared read-only directories: Read, Grep and Bash may read them, nothing writes them, and an undeclared directory stays denied', (t) => {
  const h = referee(t, { sandbox: true });
  const cache = path.join(h.tmp, 'cache'); const other = path.join(h.tmp, 'other');
  for (const d of [cache, other]) { fs.mkdirSync(path.join(d, 'pkg'), { recursive: true }); fs.writeFileSync(path.join(d, 'pkg', 'lib.txt'), 'x'); }
  denied(h.pre('Read', { file_path: path.join(cache, 'pkg', 'lib.txt') }), 'R2', /outside the private clone/); // not declared yet
  const stateFile = path.join(h.runDir, 'state.json');
  fs.writeFileSync(stateFile, JSON.stringify({ ...readJson(stateFile), readOnly: [cache] }));
  passes(h.pre('Read', { file_path: path.join(cache, 'pkg', 'lib.txt') }), 'read');
  passes(h.pre('Grep', { pattern: 'x', path: cache }), 'grep');
  passes(h.pre('Glob', { pattern: '**/*', path: cache }), 'glob');
  passes(h.bash(`ls "${bp(cache)}/pkg" && cat "${bp(cache)}/pkg/lib.txt"`), 'bash read');
  denied(h.pre('Write', { file_path: path.join(cache, 'pkg', 'new.txt'), content: 'x' }), 'R2', /read-only/);
  denied(h.pre('Edit', { file_path: path.join(cache, 'pkg', 'lib.txt'), old_string: 'x', new_string: 'y' }), 'R2', /read-only/);
  denied(h.bash(`echo hi > "${bp(cache)}/pkg/new.txt"`), 'R2', /read-only/);
  denied(h.pre('Read', { file_path: path.join(other, 'pkg', 'lib.txt') }), 'R2', /outside the private clone/);
  denied(h.bash(`cat "${bp(other)}/pkg/lib.txt"`), 'R2');
  // A link inside a declared directory that leads out of it is resolved first.
  fs.symlinkSync(other, path.join(cache, 'link'));
  denied(h.pre('Read', { file_path: path.join(cache, 'link', 'pkg', 'lib.txt') }), 'R2', /outside the private clone/);
});

test('R2 with the sandbox off (the default): a session reads anywhere but private places, and writes only in the clone and the temp directories', (t) => {
  const h = referee(t);
  const home = os.homedir();
  // Reads: the machine is open — system files, the home directory, a dependency cache, the owner's project.
  passes(h.pre('Read', { file_path: '/etc/hosts' }), 'system file');
  passes(h.pre('Glob', { pattern: '*', path: home }), 'home');
  passes(h.pre('Read', { file_path: path.join(home, '.nuget', 'packages', 'x', 'lib.xml') }), 'dependency cache, undeclared');
  passes(h.pre('Read', { file_path: path.join(h.project, 'README.md') }), 'the project');
  passes(h.bash('ls ~/.nuget/packages/ | head; cat /etc/hosts; ls ~/Documents'), 'bash reads');
  // …except credentials, Claude Code's own data and the autopilot workspace.
  denied(h.pre('Read', { file_path: path.join(home, '.ssh', 'id_rsa') }), 'R2', /credentials/);
  denied(h.bash('cat "$HOME/.aws/credentials"'), 'R2', /credentials/);
  denied(h.pre('Read', { file_path: path.join(home, '.claude', 'settings.json') }), 'R2', /Claude Code's own data/);
  denied(h.pre('Read', { file_path: path.join(home, '.claude.json') }), 'R2', /Claude Code's own data/);
  denied(h.pre('Read', { file_path: path.join(home, '.claude', 'projects', 'x', 'transcript.jsonl') }), 'R2');
  passes(h.pre('Read', { file_path: path.join(home, '.claude', 'projects', 'x', 'memory', 'MEMORY.md') }), 'memory stays readable');
  passes(h.pre('Read', { file_path: path.join(home, '.claude', 'projects', 'x', 'abc', 'tool-results', 'b1.txt') }), 'a long tool output saved by Claude Code');
  passes(h.bash(`tail -15 "${bp(home)}/.claude/projects/x/abc/tool-results/b1.txt"`), 'and by Bash');
  denied(h.pre('Read', { file_path: path.join(h.runDir, 'state.json') }), 'R2', /autopilot workspace/);
  denied(h.bash(`cat "${bp(h.runDir)}/config.json"`), 'R2', /autopilot workspace/);
  // Writes: the clone and temp.
  passes(h.pre('Write', { file_path: path.join(h.clone, 'src', 'new.js'), content: 'x' }), 'clone');
  passes(h.pre('Write', { file_path: path.join(os.tmpdir(), 'scratch.txt'), content: 'x' }), 'temp');
  passes(h.bash('mkdir -p out && echo hi > out/a.txt && rm -rf out && cp src/index.js /tmp/x.js 2>/dev/null'), 'writes in the clone and /tmp');
  passes(h.bash('cd /tmp && ls'), 'cd to temp');
  denied(h.pre('Write', { file_path: path.join(home, 'notes.txt'), content: 'x' }), 'R2', /read-only for this session/);
  denied(h.pre('Edit', { file_path: path.join(h.project, 'README.md'), old_string: 'a', new_string: 'b' }), 'R2', /read-only for this session/);
  denied(h.pre('Write', { file_path: path.join(h.state, 'settings.json'), content: '{}' }), 'R2', /autopilot workspace/);
  denied(h.pre('Edit', { file_path: path.join(h.clone, '.git', 'config'), old_string: 'a', new_string: 'b' }), 'R2', /\.git/);
  // Bash: what a command visibly writes must be writable; where it goes, its writes follow.
  denied(h.bash('echo hi > ~/notes.txt'), 'R2', /writes only inside it/);
  denied(h.bash(`echo hi > "${bp(h.project)}/x.txt"`), 'R2', /writes only inside it/);
  denied(h.bash('rm -rf ~/Documents/old'), 'R2', /writes only inside it/);
  denied(h.bash('cp src/index.js ~/Desktop/'), 'R2', /writes only inside it/);
  denied(h.bash('mkdir -p ~/scratch && touch ~/scratch/a'), 'R2', /writes only inside it/);
  denied(h.bash('sed -i "" s/a/b/ /etc/hosts'), 'R2', /writes only inside it/);
  passes(h.bash("f=src/index.js && sed -i '' -e 's/public sealed class A(HttpClient http)/x/' -e '/global using MsLogging/d' $f"), 'a sed script is not a path (seen live)');
  passes(h.bash("sed -i '' -e '/^import/d' src/index.js && perl -pi -e 's/a/b/' src/index.js"), 'in-place edits inside the clone');
  denied(h.bash(`sed -i '' -e '/x/d' "${bp(h.project)}/README.md"`), 'R2', /writes only inside it/);
  denied(h.bash('cd ~/Documents && rm -rf old'), 'R2', /cd target/);
  passes(h.bash("cd ~/.nuget/packages/x/lib && ls; f=$(ls */X.xml | tail -1); grep -o 'T:X[^\"]*' $f | head 2>/dev/null"), 'cd somewhere readable only to look (seen live)');
  denied(h.bash('cd ~/Documents && echo hi > note.txt'), 'R2', /cd target/);
  // The directory follows each cd: a relative path is judged from where the command then is.
  passes(h.bash(`cd "${bp(h.clone)}/src" && cat > New.js <<'EOF'\nexport const a = 1;\nEOF\ncd .. && node --test`), 'cd down, write, cd back up (seen live)');
  passes(h.bash('cd src && ls ../README.md && cd .. && ls'), 'relative climbs that stay in the clone');
  denied(h.bash('cd src && cd ../.. && ls'), 'R2', /cd target|autopilot workspace/);
  denied(h.bash('cd /tmp && echo x > ../etc/hosts'), 'R2');
  denied(h.bash('cd ~/.ssh && ls'), 'R2', /credentials/);
  denied(h.bash(`git -C "${bp(h.project)}" commit -m y`), 'R2', /git target/);
  denied(h.bash('ls "$AUTOPILOT_STATE/gates"'), 'R2', /may not name/);
  // A link out of the clone is still seen for what it is.
  fs.symlinkSync(home, path.join(h.clone, 'link'));
  denied(h.pre('Write', { file_path: 'link/new.txt', content: 'x' }), 'R2', /read-only/);
  denied(h.bash('echo x > link/new.txt'), 'R2', /writes only inside it/);
});

test('R2 auditor: reads the bundle and the clone, and nothing else is allowed', (t) => {
  const h = referee(t, { role: 'auditor' });
  fs.mkdirSync(path.join(h.step, 'bundle'));
  passes(h.pre('Read', { file_path: path.join(h.step, 'bundle', 'diff.patch') }), 'bundle');
  passes(h.pre('Grep', { pattern: 'x', path: h.clone }), 'clone');
  denied(h.pre('Read', { file_path: path.join(h.runDir, 'state.json') }), 'R2');
  denied(h.pre('Read', { file_path: path.join(h.runDir, 'epics', E1.id, 'build-1', 'hooks.jsonl') }), 'R2'); // another step of the same run
  denied(h.pre('Write', { file_path: path.join(h.clone, 'x.txt'), content: 'x' }), 'R2', /only reads/);
  denied(h.bash('ls'), 'R2', /only reads/);
});

test('R3 git: a worktree made in the scratch folder may be removed with --force; no other forced command, and no other worktree (Pilot Light, 2026-11-23)', (t) => {
  const h = referee(t);
  passes(h.bash('git worktree remove --force "$AUTOPILOT_SCRATCH/wt-develop"'), 'by name');
  passes(h.bash(`git worktree remove --force "${bp(h.scratch)}/base"`), 'absolute path');
  passes(h.bash('git worktree add -q --detach "$AUTOPILOT_SCRATCH/base" develop && git worktree remove --force "$AUTOPILOT_SCRATCH/base"'), 'add then remove');
  denied(h.bash(`git worktree remove --force "${bp(h.clone)}"`), 'R3', /--force/, 'the clone itself');
  denied(h.bash('git worktree remove --force /tmp/other'), 'R3', /--force/, 'a worktree elsewhere');
  denied(h.bash('git worktree remove --force "$AUTOPILOT_SCRATCH/a" /tmp/other'), 'R3', /--force/, 'two paths');
  denied(h.bash('git worktree remove --force "$AUTOPILOT_SCRATCH/../.."'), 'R2', /autopilot workspace/, 'climbing out');
  denied(h.bash('git worktree prune --force'), 'R3', /--force/, 'prune');
  denied(h.bash('git checkout --force develop'), 'R3', /--force/, 'checkout');
});

test('R3 git: a stash is never dropped or cleared; pushing, popping, listing and showing one stay allowed (#46 item 9)', (t) => {
  const h = referee(t);
  for (const c of ['git stash drop', 'git stash drop stash@{0}', 'git stash clear', 'git status && git stash drop -q']) denied(h.bash(c), 'R3', /a stash is kept; commit work in progress on the epic branch/, c);
  for (const c of ['git stash', 'git stash push -m wip', 'git stash pop', 'git stash list', 'git stash show -p stash@{0}']) passes(h.bash(c), c);
});

test('R2: a credential folder written in other case is still refused where the file system ignores case', { skip: !['darwin', 'win32'].includes(process.platform) && 'case-sensitive file system' }, (t) => {
  const h = referee(t);
  denied(h.bash('cat ~/.SSH/id_rsa'), 'R2', /credentials/, '~/.SSH');
  denied(h.pre('Read', { file_path: path.join(os.homedir(), '.Ssh', 'id_rsa') }), 'R2', /credentials/, 'Read ~/.Ssh');
  denied(h.pre('Read', { file_path: path.join(os.homedir(), '.CLAUDE', 'settings.json') }), 'R2', /Claude Code's own data/, '~/.CLAUDE');
});

test('R3 git: push, remote writes, force, hard reset, branch -D, release line and tags are denied', (t) => {
  const h = referee(t);
  // `git stash push` keeps work on this machine: it is not a push. A push after it in the same command still is.
  passes(h.bash('git stash push -m wip'), 'git stash push');
  denied(h.bash('git stash push -m wip && git push'), 'R3', /git push is denied/);
  for (const c of ['git push', 'git push origin develop', 'cd src && git push -u origin HEAD', 'sh -c "git push"', 'git -c alias.p=push p']) denied(h.bash(c), 'R3', null, c);
  for (const verb of ['add origin https://example.com/x.git', 'set-url origin x', 'rename origin up', 'remove origin']) denied(h.bash(`git remote ${verb}`), 'R3', /git remote/, verb);
  // Owner decision: the read-only listing both skills' Freshness Guard runs is allowed, alone or in a compound command.
  passes(h.bash('git remote'), 'bare git remote');
  passes(h.bash('git remote -v'), 'git remote -v');
  passes(h.bash('git remote | grep -q origin && git status'), 'compound with the listing');
  denied(h.bash('git reset --hard HEAD~1'), 'R3', /reset --hard/);
  passes(h.bash('git reset HEAD src/index.js'), 'soft reset');
  denied(h.bash('git commit --amend --force'), 'R3', /--force/);
  denied(h.bash('git branch -D feature/x'), 'R3');
  denied(h.bash('git checkout main'), 'R3', /release line/);
  denied(h.bash('git switch main'), 'R3');
  denied(h.bash('git tag v1.0.0'), 'R3', /tag/);
  passes(h.bash('git tag'), 'listing tags');
  denied(h.bash('git rebase develop'), 'R3', /rebase/);
  denied(h.bash('git --git-dir=/x/.git status'), 'R3');
  passes(h.bash('git status && git diff --stat && git log --oneline -5'), 'read-only git');
});

test('R3 git: a builder commits on the epic branch only; nobody but the verifier merges', (t) => {
  const h = referee(t);
  passes(h.bash(`git add src/a.js && git commit -m "feat(epic-${E1.id}): x"`), 'commit on the epic branch');
  denied(h.bash('git checkout develop && git commit -m x'), 'R3', /commit on develop/);
  denied(h.bash(`git checkout develop && git merge --no-ff ${E1.branch}`), 'R3', /only the verify session merges/);
  denied(h.bash(`git branch -d ${E1.branch}`), 'R3');
  git(h.clone, 'checkout', '-q', 'develop');
  denied(h.bash('git commit -m "straight onto develop"'), 'R3', /commit on develop/);
  denied(h.bash('git cherry-pick abc123'), 'R3');
  passes(h.bash(`git checkout ${E1.branch} && git commit -m "feat: y"`), 'checkout then commit');
  assert.doesNotMatch(JSON.stringify(h.bash('git commit -m "straight onto develop"')), /merge --abort/, 'the conflict advice is for the verifier only');
  const v = referee(t, { role: 'verifier', branch: 'develop' });
  denied(v.bash('git add docs/architecture.md && git commit -q --no-edit'), 'R3', /commit on develop is denied.*merge --abort.*merge develop into it and resolve the conflict there.*--no-ff/);

  const planner = referee(t, { role: 'planner' });
  passes(planner.bash(`git checkout -b ${E1.branch}`), 'planner creates the branch');
  denied(planner.bash('git commit -m x'), 'R3', /planning session/);
});

test('R3 git: the verifier may merge --no-ff this epic\'s branch into develop and delete it, nothing else', (t) => {
  const h = referee(t, { role: 'verifier' });
  passes(h.bash('git add docs && git commit -m "docs(epic): complete"'), 'verifier commits on the branch');
  git(h.clone, 'checkout', '-q', 'develop');
  passes(h.bash(`git merge --no-ff ${E1.branch} -m "Merge branch '${E1.branch}' into develop"`), 'the wrapup merge');
  passes(h.bash(`git checkout develop && git merge --no-ff ${E1.branch}`), 'checkout then merge');
  // Seen live, twice: the branch held in a variable set in the same command.
  passes(h.bash(`B=${E1.branch} && git checkout -q develop && git merge $B --no-ff -q -m "epic: merge $B"`), 'the branch in a variable');
  passes(h.bash(`B=${E1.branch}; git merge --no-ff "\${B}"`), 'braces and quotes');
  passes(h.bash(`B=${E1.branch} && git checkout -q develop && git merge $B --no-ff -m "epic: merge $B" && git branch -d $B && git log --oneline -3`), 'merge and delete, as a verifier writes it');
  denied(h.bash('B=feature/epic-Lg2Cat4-categorize && git branch -d $B'), 'R3', /only for this epic's branch/);
  denied(h.bash('B=feature/epic-Lg2Cat4-categorize && git merge --no-ff $B'), 'R3', /one branch, named in the command, with --no-ff/, 'another epic, variable or not');
  denied(h.bash(`B=${E1.branch}; B=main; git merge --no-ff $B`), 'R3', null, 'a name set twice stands for nothing');
  denied(h.bash('git merge --no-ff $B'), 'R3', null, 'a name set nowhere');
  passes(h.bash(`git branch -d ${E1.branch}`), 'delete the merged branch');
  denied(h.bash(`git merge ${E1.branch}`), 'R3', /--no-ff/);
  denied(h.bash('git merge --no-ff feature/epic-Lg2Cat4-categorize'), 'R3');
  denied(h.bash(`git merge --no-ff ${E1.branch} hotfix/x`), 'R3');
  denied(h.bash('git branch -d feature/epic-Lg2Cat4-categorize'), 'R3');
  denied(h.bash('git commit -m "on develop"'), 'R3');
  // The merge refusal names the exact command to run.
  denied(h.bash(`git merge ${E1.branch}`), 'R3', new RegExp(`Run exactly \`git merge --no-ff feature/epic-${E1.id}-<slug> -m "Merge branch 'feature/epic-${E1.id}-<slug>' into develop"\``));
});

test('R3 git (H1): wrapup-epic\'s guarded Solo pull on the integration line is allowed for the verifier; any other pull is denied with the next step', (t) => {
  const h = referee(t, { role: 'verifier' });
  git(h.clone, 'checkout', '-q', 'develop');
  // Pilot Light GuvkSsu, 2026-12-06: this exact line was refused, and a passed final check ended without merging.
  passes(h.bash(`git checkout develop && (git show-ref --verify --quiet refs/remotes/origin/develop && git pull --ff-only origin develop; true) && git merge --no-ff ${E1.branch} -m "Merge branch '${E1.branch}' into develop"`), 'the guarded Solo line');
  passes(h.bash('git pull --ff-only origin develop'), 'the pull alone: the clone has no remote, so it fails harmlessly');
  const next = /git pull is denied: autopilot's copy has no remote, so there is nothing to pull\. Skip it: on develop, run `git merge --no-ff feature\/epic-Lg1Csv7-<slug> -m/;
  denied(h.bash('git pull origin develop'), 'R3', next, 'not --ff-only');
  denied(h.bash('git pull --ff-only origin main'), 'R3', next, 'another branch');
  denied(h.bash('git pull'), 'R3', next);
  git(h.clone, 'checkout', '-q', E1.branch);
  denied(h.bash('git pull --ff-only origin develop'), 'R3', next, 'not on the integration line');
  const b = referee(t, { role: 'builder' });
  denied(b.bash('git pull --ff-only origin develop'), 'R3', /git pull is denied: autopilot's copy has no remote, so there is nothing to pull\. Skip it\.$/);
});

test('R4 containers, VMs, sudo, gh and global installs are denied; project installs are not', (t) => {
  const h = referee(t);
  for (const c of ['docker run --rm alpine', 'podman ps', 'colima start', 'limactl list', 'multipass launch', 'vagrant up', 'qemu-system-x86_64 -m 1', 'minikube start', 'kind create cluster',
    'sudo ls', 'brew install jq', 'gh issue comment 3 --body hi', 'npm install -g typescript', 'npm i --global x', 'yarn global add x', 'pip install --user requests', 'nvm install 20',
    'cd src && docker build .', 'FOO=1 docker ps', 'env docker ps', 'npm publish', 'cargo install ripgrep']) denied(h.bash(c), 'R4', null, c);
  for (const c of ['npm install left-pad', 'npm test', 'pip install -r requirements.txt', 'node --test', 'echo "docker is not installed"', 'grep -r docker docs']) passes(h.bash(c), c);
});

test('R5 disk floor and growth cap deny Bash and Write', (t) => {
  const h = referee(t, { config: { diskFloorGb: 1e9 } });
  denied(h.bash('node --test'), 'R5', /under the 1000000000 GB floor/);
  denied(h.pre('Write', { file_path: path.join(h.clone, 'big.bin'), content: 'x' }), 'R5');
  passes(h.pre('Read', { file_path: path.join(h.clone, 'README.md') }), 'reads are not gated on disk');

  const g = referee(t, { config: { diskFloorGb: 0, growthCapMb: 1 } });
  passes(g.bash('ls'), 'no step.json: nothing to compare');
  fs.writeFileSync(path.join(g.step, 'step.json'), JSON.stringify({ startMb: 0 }));
  fs.writeFileSync(path.join(g.clone, 'big.bin'), Buffer.alloc(3 * 1024 * 1024));
  denied(g.bash('ls'), 'R5', /over the 1 MB cap/);
});

test('R6 background tasks are denied for Bash and Agent', (t) => {
  const h = referee(t);
  denied(h.pre('Bash', { command: 'npm run dev', run_in_background: true }), 'R6', /background/);
  denied(h.pre('Agent', { description: 'x', prompt: 'y', run_in_background: true }), 'R6');
  passes(h.pre('Agent', { description: 'x', prompt: 'y' }), 'foreground agent');
});

test('which files are tests: by name where tests sit beside the code, the whole directory where none is test-named', () => {
  for (const f of ['src/a.test.ts', 'src/a.spec.tsx', 'pkg/a_test.go', 'tests/unit/helper.py', 'app/test_a.py', 'src/__tests__/a.js', 'App.Tests/Foo.cs', 'src/FooTests.cs', 'e2e/login.ts', 'features/a.feature',
    'app/tests.py', 'test.js', 'src/FooTest.php', 'src/TestFoo.java', 'src/FooIT.java', 'src/login.cy.ts', 'src/FooTests.ts', 'src/foo.test.js.snap', 'spec/a_spec.rb', 'src/FooSpec.kt', 'my_tests/a.py']) assert.ok(testNamed(f), f);
  for (const f of ['src/App.tsx', 'src/api/smartsheet.ts', 'packages/core/summarizeRoadmap.ts', 'src/latest.ts', 'src/contest.py', 'src/Attests.md',
    'src/PodSpec.java', 'src/CustomerSpec.cs', 'docs/openapi-spec.yaml', 'src/ab-test/variant.ts', 'src/Testing.java', 'src/protest.js', 'src/AUDIT.java']) assert.ok(!testNamed(f), f);
  const dirs = ['src/', 'test/', 'Checks/'];
  const named = testNamedDirs(['src/App.tsx', 'src/App.test.tsx', 'test/smoke.js', 'test/helpers.js', 'Checks/Ledger.cs', 'Checks/Checks.csproj'], dirs);
  assert.deepEqual([...named], ['src/', 'test/']);
  assert.equal(isTestPath('src/App.tsx', dirs, named), false, 'production code beside the tests');
  assert.equal(isTestPath('src/App.test.tsx', dirs, named), true);
  assert.equal(isTestPath('test/helpers.js', dirs, named), true, 'everything under a directory named for tests');
  assert.equal(isTestPath('Checks/Ledger.cs', dirs, named), true, 'no test-named file there: the whole directory counts');
  assert.equal(isTestPath('Checks/Checks.csproj', dirs, named), false, 'a manifest');
  assert.equal(isTestPath('lib/a.test.js', dirs, named), false, 'outside the listed directories');
});

test('R7 test integrity: where tests sit beside the code, only the tests need a reason (issue #41 B2)', (t) => {
  const h = referee(t, { seed: (project) => {
    const md = path.join(project, 'CLAUDE.md');
    fs.writeFileSync(md, fs.readFileSync(md, 'utf8').replace('**Test directories:** test/', '**Test directories:** test/, src/'));
    fs.writeFileSync(path.join(project, 'src', 'index.test.js'), "import test from 'node:test';\ntest('passes', () => {});\n");
    fs.writeFileSync(path.join(project, 'test', 'package.json'), '{"type":"module"}\n');
  } });
  passes(h.pre('Edit', { file_path: path.join(h.clone, 'src', 'index.js'), old_string: 'a', new_string: 'b' }), 'production code in a listed directory');
  passes(h.bash('rm src/index.js'), 'production code in a listed directory (Bash)');
  denied(h.pre('Edit', { file_path: 'src/index.test.js', old_string: 'a', new_string: 'b' }), 'R7', /src\/index\.test\.js is an existing test/);
  denied(h.pre('Edit', { file_path: 'test/smoke.test.js', old_string: 'a', new_string: 'b' }), 'R7');
  passes(h.pre('Write', { file_path: 'test/package.json', content: '{}' }), 'a manifest under a test directory');
});

test('R7 test integrity: the epic that brings the first test beside the code is held to the same rule at once', (t) => {
  const h = referee(t, { seed: (project) => {
    const md = path.join(project, 'CLAUDE.md');
    fs.writeFileSync(md, fs.readFileSync(md, 'utf8').replace('**Test directories:** test/', '**Test directories:** src/'));
  } });
  // Nothing under src/ is test-named yet: the whole directory counts, as before.
  denied(h.pre('Edit', { file_path: 'src/index.js', old_string: 'a', new_string: 'b' }), 'R7');
  fs.writeFileSync(path.join(h.clone, 'src', 'index.test.js'), "import test from 'node:test';\ntest('passes', () => {});\n");
  passes(h.pre('Edit', { file_path: 'src/index.js', old_string: 'a', new_string: 'b' }), 'once the epic has a test there, production code is production code');
});

test('R7 test integrity: an existing test changes only after a reason is recorded', (t) => {
  const h = referee(t);
  const file = path.join(h.clone, 'test', 'smoke.test.js');
  denied(h.pre('Edit', { file_path: file, old_string: 'a', new_string: 'b' }), 'R7', /append \{"path":"test\/smoke\.test\.js","reason"/);
  denied(h.pre('Write', { file_path: 'test/smoke.test.js', content: '' }), 'R7');
  for (const c of ['rm test/smoke.test.js', 'git rm test/smoke.test.js', 'mv test/smoke.test.js test/old.js', "sed -i '' 's/a/b/' test/smoke.test.js", 'echo "" > test/smoke.test.js', 'git checkout develop -- test/smoke.test.js']) denied(h.bash(c), 'R7', null, c);
  // Reading and running tests, new tests, and the reasons file itself are free.
  passes(h.bash('node --test test/smoke.test.js > out.txt 2>&1'), 'running a test');
  passes(h.bash('cat test/smoke.test.js'), 'reading a test');
  passes(h.pre('Write', { file_path: 'test/import.test.js', content: 'x' }), 'a new test');
  passes(h.pre('Edit', { file_path: 'src/index.js', old_string: 'a', new_string: 'b' }), 'source');
  passes(h.pre('Write', { file_path: '.autopilot/test-changes.jsonl', content: 'x' }), 'the reasons file');
  fs.mkdirSync(path.join(h.clone, '.autopilot'));
  fs.writeFileSync(path.join(h.clone, '.autopilot', 'test-changes.jsonl'), '{"path":"test/smoke.test.js","reason":""}\n');
  denied(h.pre('Edit', { file_path: file, old_string: 'a', new_string: 'b' }), 'R7', null, 'an empty reason is no reason');
  fs.writeFileSync(path.join(h.clone, '.autopilot', 'test-changes.jsonl'), '{"path":"test/smoke.test.js","reason":"the version string moved to package.json"}\n');
  passes(h.pre('Edit', { file_path: file, old_string: 'a', new_string: 'b' }), 'with a reason');
  passes(h.bash('rm test/smoke.test.js'), 'with a reason (Bash)');
  // Seen live: the empty word of macOS `sed -i ''` was read as a path, the test directory itself, and a reason was asked for a directory.
  passes(h.bash("cd test && sed -i '' 's/a/b/' smoke.test.js"), "sed -i '' on a file with a reason");
});

test('R8 start-epic Step 2.5: a question that ends "Start it?" without the words "Start Epic" is answered when it names the queued epic', (t) => {
  const h = referee(t, { role: 'planner', branch: 'develop' });
  const q = `Epic ${E1.id} (${E1.slug}) — CSV import. Phase 2 Extras; planned by Todd Schavey 2026-11-11; no owner yet. Start it?`;
  answered(h.ask(q, START_OPTS), q, 'Start it');
  parked(h.ask('Epic Lg2Cat4 (categorize) — Categorization rules. Start it?', START_OPTS)); // not the queued epic
  assert.match(h.gate(1).why, /does not name the queued epic/);
});

test('R8 start-epic Step 2.5: answered "Start it" by fragment plus the queued epic ID, keyed by the question as asked', (t) => {
  const h = referee(t, { role: 'planner', branch: 'develop' });
  answered(h.ask(Q_START, START_OPTS), Q_START, 'Start it');
  assert.equal(fs.existsSync(path.join(h.state, 'gates')), false);
  parked(h.ask('Start Epic Lg2Cat4 (categorize) — Categorization rules?', START_OPTS)); // not the queued epic
  assert.match(h.gate(1).why, /does not name the queued epic/);
  assert.equal(h.gate(1).kind, 'start-epic-confirm');
  parked(h.ask(Q_START, ['Begin', 'Stop'])); // the pre-approved answer is not offered
  assert.match(h.gate(2).why, /not among the options offered/);
  const builder = referee(t);
  parked(builder.ask(Q_START, START_OPTS)); // only a planning session is asked this
});

test('R8 wrapup-epic: each pre-approved question gets its one answer', (t) => {
  const h = referee(t, { role: 'verifier' });
  const cases = [
    [`${E1.tors[2]} is FAIL: the description is trimmed. Recommendation: Stop — the builder should fix it. How to proceed?`, ['Fix now', 'Defer — depends on a later epic', 'The requirement may be wrong, not the code', 'Stop — epic FAILs'], 'Stop — epic FAILs'],
    [`${E1.tors[0]} is CANNOT VERIFY: no test exercises the When. Recommendation: Fix now — small. How to proceed?`, ['Fix now', 'Defer — depends on a later epic', 'Stop — epic FAILs'], 'Stop — epic FAILs'], // a requirement nobody could judge is never settled by the verifier's own test
    // A failing gate the verifier recommends fixing is fixed: autopilot trusts the final check's recommendation.
    ['Tests failed: node --test: 2 failing. Recommendation: Fix now — one assertion. How to proceed?', ['Fix now', 'Stop — epic FAILs'], 'Fix now'],
    ['Lint failed: 1 error. Recommendation: Stop — it needs a design change. How to proceed?', ['Fix now', 'Stop — epic FAILs'], 'Stop — epic FAILs'],
    ['Verdict PASS. Proceed to Phase 2 (complete and ship)?', ['Proceed', 'Stop'], 'Proceed'],
    // Run A: the verifier put the epic and the counts into the question; it is still Step 1.5.
    ['Epic Lg3Sum9 (monthly summary) verdict is PASS: 5/5 requirements pass and all 20 tests pass. Proceed to Phase 2 (complete and ship)?', ['Proceed', 'Stop'], 'Proceed'],
    ['Did you perform any manual verification beyond the automated gates I ran?', ['Yes — I performed manual verification', 'No — only automated gates were run'], 'No — only automated gates were run'],
    ['Ship mode — solo (merge locally to the base branch) or team (push the branch and open a pull request)?', ['Team — push and open PR', 'Solo — local merge only'], 'Solo — local merge only'],
    // A requirement the final check judged FAIL is fixed on its own recommendation (issue #41 B5); where it recommends Stop (the first line) it stops.
    [E1.tors[1] + ' is FAIL: no test mirrors the Then; the code looks right. Recommendation: Fix now — one small test. How to proceed?', ['Fix now', 'Defer — depends on a later epic', 'Stop — epic FAILs'], 'Fix now'],
  ];
  for (const [q, opts, want] of cases) answered(h.ask(q, opts), q, want);
  // Each answer taken on the final check's recommendation is recorded for the merge gate and the report; no test-only mark.
  assert.deepEqual(readJson(path.join(h.step, 'small-fixes.json')).map((x) => [x.tor, x.answer, x.testOnly ?? false]), [[null, 'Fix now', false], [E1.tors[1], 'Fix now', false]]);
  parked(referee(t, { role: 'verifier' }).ask('TOR-09-Zzzzzz9 is FAIL: no test. Recommendation: Fix now. How to proceed?', ['Fix now', 'Stop — epic FAILs'])); // not this epic's requirement
  // A label typed with a plain hyphen still matches, and the answer is the label as offered.
  const q = 'Verdict PASS. Proceed to Phase 2 (complete and ship)?';
  answered(h.ask(cases[3][0], ['Fix now', 'Stop - epic FAILs']), cases[3][0], 'Stop - epic FAILs');
  assert.equal(fs.existsSync(path.join(h.state, 'gates')), false);
  // A TOR that is not one of this epic's anchors is not this policy's to answer.
  parked(h.ask('TOR-09-Zzzzzz9 is FAIL: x. Recommendation: Stop. How to proceed?', ['Fix now', 'Stop — epic FAILs']));
  const planner = referee(t, { role: 'planner', branch: 'develop' });
  parked(planner.ask(q, ['Proceed', 'Stop']));
});

test('R8 parks every owner decision and every unmatched question, with a gate file', (t) => {
  const h = referee(t);
  const deferral = `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: Defer — depends on a later epic. How to proceed?`;
  const r = h.ask(deferral, ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"]);
  parked(r);
  const g = h.gate(1);
  assert.deepEqual({ epic: g.epic, epicName: g.epicName, kind: g.kind, session: g.session, question: g.question, tor: g.tor, branch: g.branch, decided: g.decided },
    { epic: E1.id, epicName: 'CSV import', kind: 'deferral', session: 'build-1', question: deferral, tor: E1.tors[1], branch: E1.branch, decided: null });
  assert.deepEqual(g.options, ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"]);
  assert.match(g.why, /owner decision/);
  assert.equal(g.branchTip, git(h.clone, 'rev-parse', 'HEAD'));
  const parks = [
    [`${E1.tors[0]} — The tool shall import every row looks wrong: banks export a BOM. Proposed: skip the BOM. How to proceed?`, [`Amend ${E1.tors[0]} (owner approval)`, 'Implement as written', "Stop — I'll take it from here"], 'amendment'],
    [`How should ${E1.tors[0]} change?`, ['Amend requirement (owner-approved)', 'Record as pending', 'Back'], 'amendment-how'],
    [`${E1.tors[0]} was superseded in CR-1 (2026-11-01) by TOR-01-Aaaaaa1 — x. Update this epic's anchors?`, ['Replace with successor (recommended)', 'Drop (superseded in CR-1)', 'Stop'], 'anchor-superseded'],
    ['Which directories hold tests? (space-separated, E2E last)', ['test/', 'Other'], 'test-directories'],
    ['Which colour should the chart bars be?', ['Blue', 'Green'], 'unmatched'],
    // A platform check's failure parks whatever the recommendation, even when its evidence says a test "failed: ".
    ...['Fix now', 'Leave it for later', 'Stop'].map((rec) => [`${E1.tors[0]} fails on Windows 11: 1 test failed: path uses '/'. Recommendation: ${rec} — x. How to proceed?`, ['Fix now', 'Leave it for later — ship with the failure recorded', 'Stop — epic FAILs'], 'platform-check-fail']),
  ];
  parks.forEach(([q, opts, kind], i) => { parked(h.ask(q, opts)); assert.equal(h.gate(i + 2).kind, kind, q); });
  // One unmatched question parks the whole call, even beside a matched one.
  const v = referee(t, { role: 'verifier' });
  parked(v.pre('AskUserQuestion', { questions: [{ question: 'Verdict PASS. Proceed to Phase 2 (complete and ship)?', options: [{ label: 'Proceed' }, { label: 'Stop' }] }, { question: 'Anything else?', options: [{ label: 'Yes' }, { label: 'No' }] }] }));
});

test('R8 a gate a person decided is answered with their answer, once, for that kind and TOR only', (t) => {
  const h = referee(t);
  const q = `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: Fix now — small. How to proceed?`;
  const opts = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  parked(h.ask(q, opts));
  const file = path.join(h.state, 'gates', `${E1.id}-1.json`);
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), decided: { answer: 'Fix now', by: 'Todd', date: '2026-11-12', scope: 'next-run' } }));
  parked(h.ask(q.replace(E1.tors[1], E1.tors[2]), opts)); // another TOR: not covered
  answered(h.ask(q, opts), q, 'Fix now');
  assert.deepEqual([readJson(file).decided.used.run, readJson(file).decided.used.session], [path.basename(h.runDir), 'build-1']);
  parked(h.ask(q, opts)); // and only once
});

test('R8 decided gates: an unmatched question is matched on its recorded text; a void or superseded gate never answers', (t) => {
  const h = referee(t);
  const q = 'The spec names both a monthly and a weekly budget period. Which should this epic build?';
  parked(h.ask(q, ['Monthly', 'Weekly']));
  const file = path.join(h.state, 'gates', `${E1.id}-1.json`);
  const decided = { ...readJson(file), decided: { answer: 'Weekly', by: 'Pat', date: '2026-11-12', scope: 'next-run' } };
  assert.equal(decided.kind, 'unmatched');

  fs.writeFileSync(file, JSON.stringify({ ...decided, void: { why: 'the branch moved' } }));
  parked(h.ask(q, ['Monthly', 'Weekly']));
  fs.rmSync(path.join(h.state, 'gates', `${E1.id}-2.json`));
  fs.writeFileSync(file, JSON.stringify({ ...decided, superseded: { run: 'x' } }));
  parked(h.ask(q, ['Monthly', 'Weekly']));
  fs.rmSync(path.join(h.state, 'gates', `${E1.id}-2.json`));

  fs.writeFileSync(file, JSON.stringify(decided));
  parked(h.ask('Which colour should the bars be?', ['Monthly', 'Weekly'])); // another unmatched question: not covered
  answered(h.ask(`  ${q.toUpperCase()}`, ['Monthly', 'Weekly']), `  ${q.toUpperCase()}`, 'Weekly'); // same text, spacing and case aside
  assert.equal(readJson(file).decided.used.session, 'build-1');
  parked(h.ask(q, ['Monthly', 'Weekly'])); // once
});

test('R8 human-check: the verify session the driver resumes answers the manual-verification question with the owner\'s recorded look', (t) => {
  const v = referee(t, { role: 'verifier' });
  const q = 'Did you perform any manual verification beyond the automated gates I ran?';
  const opts = ['Yes — I performed manual verification', 'No — only automated gates were run'];
  answered(v.ask(q, opts), q, 'No — only automated gates were run'); // no look recorded: the policy answer, which is true
  fs.writeFileSync(path.join(v.step, 'step.json'), JSON.stringify({ look: { gate: 'gates/x-1.json', by: 'Pat Owner', date: '2026-11-12', note: 'labels readable', branchTip: 'abcdef0123456789', artifacts: ['clone:tests/manual/TOR-05-Vw8Kp2d.md'] } }));
  const r = v.ask(q, opts);
  assert.deepEqual(r.out.hookSpecificOutput.updatedInput.answers, { [q]: 'Yes — I performed manual verification' });
  assert.match(r.out.hookSpecificOutput.updatedInput.annotations[q].notes, /^Recorded by autopilot from the owner's decision, not typed in this session: Pat Owner looked at clone:tests\/manual\/TOR-05-Vw8Kp2d\.md on 2026-11-12 \(branch tip abcdef012\) and answered "Looks right" — "labels readable"\./);
  assert.match(r.out.hookSpecificOutput.permissionDecisionReason, /the owner's recorded decision/);
  parked(v.ask(q, ['Maybe', 'Skip'])); // neither the look's "Yes" nor the policy's "No" is offered
});

test('R8 a pre-approved answer still applies when the session shortened or padded the option; two options that fit is no match', (t) => {
  const v = referee(t, { role: 'verifier' });
  const q = 'Did you perform any manual verification of Epic X beyond the automated gates I ran?';
  // Seen live: the skill's option "No — only automated gates were run" was offered as "No — only automated gates", and a passing epic parked.
  answered(v.ask(q, ['No — only automated gates', 'Yes — I verified by hand']), q, 'No — only automated gates');
  answered(v.ask(q, ['Yes — I did', 'No — only automated gates were run by you']), q, 'No — only automated gates were run by you');
  assert.equal(offeredLabel(['Proceed with care', 'Proceed with caution'], 'Proceed'), undefined, 'one word is not enough to go on');
  assert.equal(offeredLabel(['No — only automated gates', 'No — only automated gates were'], 'No — only automated gates were run'), undefined, 'two options fit: no guess');
  assert.equal(offeredLabel(['Start it', 'Start it later'], 'Start it'), 'Start it', 'the same words win');
  assert.equal(offeredLabel(['No — only automated gatesmen'], 'No — only automated gates'), undefined, 'a word boundary, not a letter');
  parked(v.ask(q, ['No', 'Yes']));
  // The owner looked: an option that says so is used even reworded, and without one the policy "No" never stands in.
  fs.writeFileSync(path.join(v.step, 'step.json'), JSON.stringify({ look: { gate: 'gates/x-1.json', by: 'Pat Owner', date: '2026-11-12', branchTip: 'abcdef0123456789', artifacts: [] } }));
  parked(v.ask(q, ['No — only automated gates', 'Yes — I verified by hand']));
  assert.match(v.gate(2).why, /the owner looked at this build, and none of the options offered says a manual check was done/);
});

test('workspace layout: the jail covers everything but clone/, in this run and every other; hooks read the current run', (t) => {
  const h = referee(t, { config: { diskFloorGb: 0 } });
  const older = path.join(h.state, 'runs', '20261110-220500');
  fs.mkdirSync(path.join(older, 'epics', E1.id, 'build-1'), { recursive: true });
  fs.writeFileSync(path.join(older, 'report.md'), 'an earlier run');
  for (const f of [path.join(older, 'report.md'), path.join(older, 'epics', E1.id, 'build-1', 'stream.jsonl'), path.join(h.runDir, 'autopilot.log'), path.join(h.step, 'plan.md'), path.join(h.state, 'current'), path.join(h.state, 'lock'), path.join(h.state, 'gates', `${E1.id}-1.json`)]) {
    denied(h.pre('Read', { file_path: f }), 'R2', /autopilot workspace/, f);
    denied(h.pre('Write', { file_path: f, content: 'x' }), 'R2', /autopilot workspace/, f);
    denied(h.bash(`cat "${bp(f)}"`), 'R2', undefined, f);
  }
  denied(h.pre('Glob', { pattern: '**/*.json', path: path.join(h.state, 'runs') }), 'R2');
  denied(h.bash('ls ../runs ../gates'), 'R2');
  passes(h.pre('Read', { file_path: path.join(h.state, 'clone', 'README.md') }), 'the clone is the one way in');

  // The run is found from AUTOPILOT_RUN, or from the workspace's `current` file without it.
  fs.writeFileSync(path.join(h.runDir, 'state.json'), JSON.stringify({ integration: 'develop', queue: [{ id: E1.id, name: 'CSV import (from state.json)' }] }));
  parked(h.ask('Which colour?', ['Red', 'Blue'], { AUTOPILOT_RUN: '' }));
  assert.deepEqual([h.gate(1).epicName, h.gate(1).run], ['CSV import (from state.json)', path.basename(h.runDir)]);
});

test('R9 planner: ExitPlanMode saves and lints the plan, then ends the session', (t) => {
  const h = referee(t, { role: 'planner' });
  passes(h.pre('EnterPlanMode', {}), 'planner may plan');
  const plan = planText(E1);
  const r = h.pre('ExitPlanMode', { plan });
  denied(r, 'R9', /plan captured and approved by lint, not by a person/);
  assert.equal(r.out.continue, false);
  assert.equal(r.out.stopReason, 'autopilot: plan captured');
  assert.equal(fs.readFileSync(path.join(h.step, 'plan.md'), 'utf8'), plan);
  assert.equal(readJson(path.join(h.step, 'plan-lint.json')).pass, true);
  assert.equal(fs.existsSync(path.join(h.state, 'gates')), false);
});

test('R9 planner: a plan missing a TOR ID or a closing step parks with the plan attached', (t) => {
  const h = referee(t, { role: 'planner' });
  const r = h.pre('ExitPlanMode', { plan: planText({ ...E1, tors: E1.tors.slice(1) }, { omit: ['reconcile'] }) });
  denied(r, 'R9', new RegExp(`plan lint failed: does not name anchor ${E1.tors[0]}; missing "Reconcile spec"`));
  assert.equal(r.out.stopReason, 'autopilot: parked at human gate');
  assert.equal(h.gate(1).kind, 'plan-lint');
  assert.deepEqual(h.gate(1).options, ['Approve this plan', 'Re-plan']); // decidable: the next run builds it or plans again
  assert.deepEqual(h.gate(1).artifacts, [`runs/${path.basename(h.runDir)}/epics/${E1.id}/plan-1/plan.md`]);
  assert.equal(readJson(path.join(h.step, 'plan-lint.json')).pass, false);
  denied(h.pre('ExitPlanMode', {}), 'R9', /no plan text/);
});

test('R9 builder and verifier may not enter or exit plan mode', (t) => {
  for (const role of ['builder', 'verifier']) {
    const h = referee(t, { role });
    for (const tool of ['EnterPlanMode', 'ExitPlanMode']) {
      const r = h.pre(tool, { plan: planText(E1) });
      denied(r, 'R9', /already-approved plan/);
      assert.equal(r.out.continue, undefined, 'the session carries on');
    }
    assert.equal(fs.existsSync(path.join(h.step, 'plan.md')), false);
  }
});

test('pretool logs every decision to hooks.jsonl, has no opinion outside autopilot, and fails closed', (t) => {
  const h = referee(t);
  h.bash('ls');
  h.pre('Bash', { command: 'git push' }, {});
  const log = h.hooksLog();
  assert.deepEqual(log.map((l) => [l.tool_name, l.rule, l.decision]), [['Bash', null, 'pass'], ['Bash', 'R3', 'deny']]);
  assert.equal(log[1].tool_input.command, 'git push');
  passes(h.bash('git push', { AUTOPILOT_STATE: '' }), 'not an autopilot session');
  denied(h.run('pretool.mjs', 'not json'), 'R0', /failing closed/);
});

test('stop hook: refuses to end with background work running, then lets a second identical stop through', (t) => {
  const h = referee(t, { role: 'verifier' });
  const tasks = [{ id: 'bg1', type: 'shell', status: 'running', description: 'npm run dev', command: 'npm run dev' }];
  const first = h.run('stop.mjs', { hook_event_name: 'Stop', stop_hook_active: false, background_tasks: tasks, last_assistant_message: 'done' });
  assert.equal(first.out.decision, 'block');
  assert.match(first.out.reason, /wait for npm run dev or stop it; autopilot does not end with work running/);
  assert.equal(fs.readFileSync(path.join(h.step, 'last-message.txt'), 'utf8'), 'done');
  assert.equal(h.run('stop.mjs', { hook_event_name: 'Stop', stop_hook_active: true, background_tasks: tasks }).out, null);
  assert.deepEqual(h.hooksLog().map((l) => l.decision), ['block', 'allow-with-work-running']);
  assert.equal(h.run('stop.mjs', { hook_event_name: 'Stop', stop_hook_active: false, background_tasks: [] }).out, null);
});

test('stop hook, builder: blocks once until the sidecar is Implemented or a gate was written', (t) => {
  const h = referee(t);
  const stop = () => h.run('stop.mjs', { hook_event_name: 'Stop', stop_hook_active: false, background_tasks: [] });
  const first = stop();
  assert.equal(first.out.decision, 'block');
  assert.match(first.out.reason, /finish the plan's closing steps/);
  assert.equal(stop().out, null, 'a second stop is always allowed');

  const done = referee(t);
  const sidecar = path.join(done.clone, 'docs', 'implementation-plan', 'status', `epic-${E1.id}.md`);
  fs.writeFileSync(sidecar, fs.readFileSync(sidecar, 'utf8').replace('status: Not Started', 'status: Implemented'));
  assert.equal(done.run('stop.mjs', { hook_event_name: 'Stop', background_tasks: [] }).out, null);

  const gated = referee(t);
  gated.ask('Which colour?', ['Blue', 'Green']);
  assert.equal(gated.run('stop.mjs', { hook_event_name: 'Stop', background_tasks: [] }).out, null);
  const planner = referee(t, { role: 'planner' });
  assert.equal(planner.run('stop.mjs', { hook_event_name: 'Stop', background_tasks: [] }).out, null);
});

test('log hook appends one line per event; the config-change hook blocks settings changes', (t) => {
  const h = referee(t);
  const r = h.run('log.mjs', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_use_id: 't1', agent_id: 'a1', agent_type: 'general-purpose', tool_input: { command: 'ls' }, tool_response: { stdout: 'x'.repeat(5000) } });
  assert.equal(r.code, 0); assert.equal(r.out, null);
  h.run('log.mjs', { hook_event_name: 'PostToolUseFailure', tool_name: 'Bash', tool_input: { command: 'false' }, error: 'exit 1' });
  const log = h.hooksLog();
  assert.deepEqual(log.map((l) => l.hook), ['PostToolUse', 'PostToolUseFailure']);
  assert.equal(log[0].agent_id, 'a1');
  assert.ok(log[0].tool_response.length < 2100);
  assert.equal(log[1].error, 'exit 1');
  assert.equal(h.run('log.mjs', 'not json').code, 0);
  const c = h.run('config-change.mjs', { hook_event_name: 'ConfigChange', source: 'project_settings', file_path: '.claude/settings.json' });
  assert.equal(c.out.decision, 'block');
  assert.equal(h.hooksLog().at(-1).hook, 'ConfigChange');
});

// ---- R8 in a provisional run (the run's `mode`) --------------------------------------------------

test('R8 provisional: a run whose config.json says "prototype" (the name before 3.1.0) is a provisional run', (t) => {
  const h = referee(t, { config: { mode: 'prototype' } });
  const DEF = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  const defer = `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: Defer — the year comes with the export epic. How to proceed?`;
  answered(h.ask(defer, DEF), defer, DEF[1]);
  assert.equal(h.gate(1).decided.by, 'autopilot (provisional run)');
});

test('R8 provisional: takes "Amend" when offered and the recommended "Fix now" or "Defer", as a gate already decided; "Stop", no recommendation, no "Amend" and another epic\'s requirement park', (t) => {
  const h = referee(t, { config: { mode: 'provisional' } });
  const DEF = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  const defer = `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: Defer — the year comes with the export epic. How to proceed?`;
  const r = h.ask(defer, DEF);
  answered(r, defer, DEF[1]);
  assert.match(r.out.hookSpecificOutput.permissionDecisionReason, /^autopilot R8: answered from the owner's provisional setting for this run: Defer — depends on a later epic\. No person picked this just now.*do not ask which later epic/);
  const g = h.gate(1);
  assert.deepEqual([g.kind, g.tor, g.recommendation, g.question, g.session], ['deferral', E1.tors[1], 'Defer', defer, 'build-1']);
  assert.deepEqual([g.decided.answer, g.decided.by, g.decided.standing, g.decided.prototype, g.decided.used.session], [DEF[1], 'autopilot (provisional run)', true, true, 'build-1']);
  assert.equal(g.decided.date, localDate(), 'the local day, as every gate date (#40)'); assert.match(g.decided.used.date, /T.*Z$/);
  assert.deepEqual(h.hooksLog().at(-1).prototype, [{ kind: 'deferral', tor: E1.tors[1], answer: DEF[1], gate: `${E1.id}-1.json` }]);
  // Asked again by a later session: the same answer, and no second record.
  answered(h.ask(defer, DEF), defer, DEF[1]);
  assert.ok(!fs.existsSync(path.join(h.state, 'gates', `${E1.id}-2.json`)));
  // The skill's follow-up has no answer anyone can give: reminded once, then it is the owner's.
  const which = 'Which later epic creates the code this Then clause depends on?';
  denied(h.ask(which, ['Lg7Exp5 — Export', 'Another epic']), 'R8', /not put to the owner: this is a provisional run.*the one your recommendation named/);
  parked(h.ask(which, ['Lg7Exp5 — Export', 'Another epic']));

  const fix = `${E1.tors[2]} cannot be fully met: three decimals. Recommendation: **Fix now** — small. How to proceed?`;
  answered(h.ask(fix, DEF), fix, 'Fix now');
  // The fix did not work and the session now recommends stopping: that is a new question, and the owner's.
  const gaveUp = h.ask(fix.replace('**Fix now** — small', 'Stop — the fix is beyond this session'), DEF);
  parked(gaveUp);
  const amend = `${E1.tors[0]} — The tool shall import every row looks wrong: banks export a BOM. Proposed: skip the BOM. How to proceed?`;
  const AM = [`Amend ${E1.tors[0]} (owner approval)`, 'Implement as written', "Stop — I'll take it from here"];
  answered(h.ask(amend, AM), amend, AM[0]);
  assert.deepEqual([3, 5].map((n) => [h.gate(n).kind, h.gate(n).decided.prototype]), [['deferral', true], ['amendment', true]]);

  const parks = [
    [`${E1.tors[3]} cannot be fully met: x. Recommendation: Stop — beyond this session. How to proceed?`, DEF, /deferral is an owner decision; plan approval does not pre-authorize any deferral$/],
    [`${E1.tors[3]} cannot be fully met: x. How to proceed?`, DEF, /does not pre-authorize any deferral$/],
    [`${E1.tors[3]} — title looks wrong: y. Proposed: z. How to proceed?`, ['Implement as written', "Stop — I'll take it from here"], /only with the owner's approval$/], // Safety: no Amend on offer
    ['TOR-09-Zzzzzz9 cannot be fully met: x. Recommendation: Fix now — y. How to proceed?', DEF, /does not name one of this epic's own requirements/],
    [`How should ${E1.tors[3]} change?`, ['Amend requirement (owner-approved)', 'Record as pending', 'Back'], /only with the owner's approval$/],
  ];
  for (const [q, opts, why] of parks) { const out = h.ask(q, opts); parked(out); assert.match(out.out.hookSpecificOutput.permissionDecisionReason, why, q); }
  // Three were taken for this epic: a fourth, however well recommended, is the owner's.
  const fourth = h.ask(`${E1.tors[3]} cannot be fully met: x. Recommendation: Fix now — y. How to proceed?`, DEF);
  parked(fourth);
  assert.match(fourth.out.hookSpecificOutput.permissionDecisionReason, /covers 3 answers per epic/);
});

test('R8 provisional is the run\'s setting: without it the same questions park, and a provisional answer does not use up the standing answer for technical stops', (t) => {
  const h = referee(t);
  const defer = `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: Defer — a later epic. How to proceed?`;
  parked(h.ask(defer, ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"]));
  assert.equal(h.gate(1).decided, null);
  const gates = [{ epic: 'A', decided: { answer: 'x', standing: true, prototype: true } }, { epic: 'A', kind: 'plan-lint', options: ['Approve this plan', 'Re-plan'] }];
  assert.equal(standingAnswer(gates[1], gates, 1), 'Re-plan');
});

test('R8 provisional, final check: a deferral this run took is given the same answer; a requirement nobody will observe is not put to the owner', (t) => {
  const h = referee(t, { role: 'verifier', config: { mode: 'provisional' } });
  const OPTS = ['Fix now', 'Defer — depends on a later epic', 'The requirement may be wrong, not the code', 'Stop — epic FAILs'];
  const q = (tor, rec = 'Defer — the row names Lg7Exp5') => `${tor} is FAIL: the export is not there. Recommendation: ${rec}. How to proceed?`;
  // Nothing was taken for this requirement: policy answers as in a full run.
  answered(h.ask(q(E1.tors[1]), OPTS), q(E1.tors[1]), 'Stop — epic FAILs');
  fs.mkdirSync(path.join(h.state, 'gates'), { recursive: true });
  fs.writeFileSync(path.join(h.state, 'gates', `${E1.id}-1.json`), JSON.stringify({ epic: E1.id, kind: 'deferral', tor: E1.tors[1], options: OPTS, decided: { answer: 'Defer — depends on a later epic', standing: true, prototype: true, used: {} } }));
  answered(h.ask(q(E1.tors[1]), OPTS), q(E1.tors[1]), 'Defer — depends on a later epic');
  answered(h.ask(q(E1.tors[1], 'Stop — the code is wrong'), OPTS), q(E1.tors[1], 'Stop — the code is wrong'), 'Stop — epic FAILs');
  assert.ok(!fs.existsSync(path.join(h.state, 'gates', `${E1.id}-2.json`)), 'no new record');

  fs.writeFileSync(path.join(h.step, 'step.json'), JSON.stringify({ unobserved: [{ tor: E1.tors[2], clauses: ['the user should see one bar'] }] }));
  const cv = `${E1.tors[2]} is CANNOT VERIFY: nobody looked at the chart. Recommendation: Stop — a person must look. How to proceed?`;
  denied(h.ask(cv, OPTS), 'R8', /not put to the owner: this is a provisional run and nobody will observe .*NOT OBSERVED — provisional run/);
  answered(h.ask(cv, OPTS), cv, 'Stop — epic FAILs');
});

test('R8 prototype: a Safety requirement is never amended or deferred, whatever the session offers; a different correction to an amended requirement is the owner\'s', (t) => {
  const safe = E1.tors[4]; // the last requirement of the seed, put under a Safety banner
  const h = referee(t, { config: { mode: 'provisional' }, seed: (project) => {
    const file = path.join(project, 'docs', 'requirements', fs.readdirSync(path.join(project, 'docs', 'requirements')).find((f) => f.startsWith('01-') && f.endsWith('.feature.md')));
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('# Duplicate Handling', '# Safety'));
  } });
  const DEF = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  const d = h.ask(`${safe} cannot be fully met: x. Recommendation: Defer — a later epic. How to proceed?`, DEF);
  parked(d);
  assert.match(d.out.hookSpecificOutput.permissionDecisionReason, /is a Safety requirement, which a provisional run never decides/);
  parked(h.ask(`${safe} — title looks wrong: y. Proposed: z. How to proceed?`, [`Amend ${safe} (owner approval)`, 'Implement as written', "Stop — I'll take it from here"]));
  assert.deepEqual([h.gate(1).decided, h.gate(2).decided], [null, null]);

  const tor = E1.tors[0]; const AM = [`Amend ${tor} (owner approval)`, 'Implement as written', "Stop — I'll take it from here"];
  const a = `${tor} — title looks wrong: banks export a BOM. Proposed: skip the BOM. How to proceed?`;
  answered(h.ask(a, AM), a, AM[0]);
  answered(h.ask(a.replace('banks export a BOM', 'the files start with a BOM'), AM), a.replace('banks export a BOM', 'the files start with a BOM'), AM[0]); // the same proposal, reworded reason
  const other = h.ask(a.replace('skip the BOM', 'reject files with a BOM'), AM);
  parked(other);
  assert.match(other.out.hookSpecificOutput.permissionDecisionReason, /one answer per requirement/);
});

test('R8 the owner\'s own "Defer": answers the same question and the final check\'s; a session that now recommends something else is asking them again', (t) => {
  const DEF = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  const q = (rec) => `${E1.tors[1]} cannot be fully met: the CSV has no year. Recommendation: ${rec}. How to proceed?`;
  const decideDefer = (h) => { const file = path.join(h.state, 'gates', `${E1.id}-1.json`); fs.writeFileSync(file, JSON.stringify({ ...readJson(file), decided: { answer: DEF[1], by: 'Pat', date: '2026-11-23', scope: 'next-run' } })); };

  // The builder found no later epic and now recommends stopping: not answered "Defer" for them.
  const h = referee(t);
  parked(h.ask(q('Defer — the year comes with the export epic'), DEF));
  decideDefer(h);
  parked(h.ask(q('Stop — no later epic builds the year'), DEF));
  assert.equal(readJson(path.join(h.state, 'gates', `${E1.id}-1.json`)).decided.used, undefined, 'their answer was not spent on a different question');
  answered(h.ask(q('Defer — the year comes with the export epic'), DEF), q('Defer — the year comes with the export epic'), DEF[1]);

  // The final check meets the same unmet requirement in a full run: their "Defer" stands for it, and for no other requirement.
  const v = referee(t, { role: 'verifier' });
  const OPTS = ['Fix now', 'Defer — depends on a later epic', 'The requirement may be wrong, not the code', 'Stop — epic FAILs'];
  const vq = (tor, rec = 'Defer — the row names Lg7Exp5') => `${tor} is FAIL: the year is not there. Recommendation: ${rec}. How to proceed?`;
  fs.mkdirSync(path.join(v.state, 'gates'), { recursive: true });
  fs.writeFileSync(path.join(v.state, 'gates', `${E1.id}-1.json`), JSON.stringify({ epic: E1.id, kind: 'deferral', tor: E1.tors[1], options: DEF, session: 'build-1', decided: { answer: DEF[1], by: 'Pat', date: '2026-11-23', used: { run: 'x' } } }));
  answered(v.ask(vq(E1.tors[1]), OPTS), vq(E1.tors[1]), OPTS[1]);
  answered(v.ask(vq(E1.tors[2]), OPTS), vq(E1.tors[2]), 'Stop — epic FAILs');
  answered(v.ask(vq(E1.tors[1], 'Stop — the builder should fix it'), OPTS), vq(E1.tors[1], 'Stop — the builder should fix it'), 'Stop — epic FAILs');
});

test('R10 a catch-up session merges the integration line into its branch and settles code, never a requirement file; a build session may still write one', (t) => {
  const r = referee(t);
  const step = path.join(r.runDir, 'epics', E1.id, 'catchup-1');
  fs.mkdirSync(path.join(step, 'scratch'), { recursive: true });
  const env = { AUTOPILOT_STEP: step, AUTOPILOT_SCRATCH: path.join(step, 'scratch') };
  const req = path.join(r.clone, 'docs', 'requirements', '01-import.feature.md');
  passes(r.bash('git merge --no-ff develop', env), 'merging the integration line into the epic branch');
  passes(r.pre('Write', { file_path: path.join(r.clone, 'src', 'shared.js'), content: 'x' }, env), 'settling a clashing code file');
  denied(r.pre('Edit', { file_path: req, old_string: 'a', new_string: 'b' }, env), 'R10', /never edits a requirement file \(docs\/requirements\/01-import\.feature\.md\)\. Run `git merge --abort` and ask/, 'a requirement file, by Edit');
  denied(r.bash(`printf x > "${bp(req)}"`, env), 'R10', /requirement file/, 'a requirement file, by the shell');
  git(r.clone, 'checkout', '-q', 'develop');
  denied(r.bash('git merge --no-ff feature/epic-Lg1Csv7-csv-import', env), 'R3', /git merge into develop is denied/, 'never into the integration line');
  passes(r.pre('Edit', { file_path: req, old_string: 'a', new_string: 'b' }), 'R10 is the catch-up session\'s alone');
});

// ---- R8: a defect the final check saw in the epic's own work (handoff Step 4 box 2) ---------------

const DEFECT_OPTS = ['Fix now', 'Leave as is', 'Stop — epic FAILs'];
const defectQ = (what, rec = 'Fix now — one line of copy') => `Seen but not fixed yet: ${what}. Recommendation: ${rec}. How to proceed?`;

test('R8 defect: the final check\'s recommendation is taken whatever it is, with no count, in a full run', (t) => {
  const h = referee(t, { role: 'verifier' });
  const qs = [defectQ('the "Page not found" screen says "Lost?" instead of the copy the spec gives'), defectQ('a stray "·" at 320 px on the Run Report'), defectQ('the footer link is underlined twice')];
  for (const q of qs) answered(h.ask(q, DEFECT_OPTS), q, 'Fix now');
  const leave = defectQ('the chart legend overlaps at 320 px', 'Leave as is — it needs a layout change');
  const r = h.ask(leave, DEFECT_OPTS);
  answered(r, leave, 'Leave as is');
  assert.match(r.out.hookSpecificOutput.permissionDecisionReason, /answered with your own recommendation.*Leave as is: do not fix it; list it in your final report under "Seen but not fixed"/);
  const stop = defectQ('the screen is unusable', 'Stop — it cannot ship');
  answered(h.ask(stop, DEFECT_OPTS), stop, 'Stop — epic FAILs');
  assert.deepEqual(readJson(path.join(h.step, 'small-fixes.json')).map((x) => [x.defect, x.answer]), [...qs.map(() => [true, 'Fix now']), [true, 'Leave as is'], [true, 'Stop — epic FAILs']]);
  assert.equal(fs.existsSync(path.join(h.state, 'gates')), false, 'nothing parks');
  // No recommendation, or one not on offer: the owner's.
  parked(h.ask('Seen but not fixed yet: the header wraps. How to proceed?', DEFECT_OPTS));
  assert.match(h.gate(1).why, /it recommends no option: yours to decide/);
  parked(h.ask(defectQ('the logo is blurry'), ['Leave as is', 'Stop — epic FAILs']));
  assert.match(h.gate(2).why, /the option it recommends \("Fix now"\) is not on offer/);
  // A defect that says "looks wrong" or " failed: " is not an amendment or a failing gate.
  const odd = defectQ('the empty state looks wrong: the icon is cut off. How to proceed? The upload failed: ');
  answered(referee(t, { role: 'verifier' }).ask(odd, DEFECT_OPTS), odd, 'Fix now');
});

test('R8 defect: an owner\'s recorded answer answers that defect alone, matched on its text', (t) => {
  const h = referee(t, { role: 'verifier' });
  const open = 'Seen but not fixed yet: the chart legend overlaps at 320 px. How to proceed?';
  parked(h.ask(open, DEFECT_OPTS));
  const file = path.join(h.state, 'gates', `${E1.id}-1.json`);
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), decided: { answer: 'Fix now', by: 'Todd', date: '2026-11-24', scope: 'next-run' } }));
  parked(h.ask('Seen but not fixed yet: the header wraps at 320 px. How to proceed?', DEFECT_OPTS)); // another defect, same null TOR: not covered
  answered(h.ask(open, DEFECT_OPTS), open, 'Fix now');
});

test('R8 defect, provisional: the recommendation is taken as in a full run, recorded in the step, and no gate is written', (t) => {
  const h = referee(t, { role: 'verifier', config: { mode: 'provisional' } });
  const qs = [defectQ('one'), defectQ('two'), defectQ('three')];
  for (const q of qs) answered(h.ask(q, DEFECT_OPTS), q, 'Fix now');
  const leave = defectQ('four', 'Leave as is — layout');
  answered(h.ask(leave, DEFECT_OPTS), leave, 'Leave as is');
  const stop = defectQ('five', 'Stop — the screen is unusable');
  answered(h.ask(stop, DEFECT_OPTS), stop, 'Stop — epic FAILs');
  assert.equal(readJson(path.join(h.step, 'small-fixes.json')).length, 5);
  assert.equal(fs.existsSync(path.join(h.state, 'gates')), false);
  // Defects do not use up the provisional answers for requirements.
  const DEF = ['Fix now', 'Defer — depends on a later epic', "Stop — I'll take it from here"];
  const amend = `${E1.tors[0]} — The tool shall import every row looks wrong: banks export a BOM. Proposed: skip the BOM. How to proceed?`;
  answered(h.ask(amend, [`Amend ${E1.tors[0]} (owner approval)`, 'Implement as written', DEF[2]]), amend, `Amend ${E1.tors[0]} (owner approval)`);
});

const PRE_OPTS = ['Accept as pre-existing', 'Fix on this branch', 'Stop — epic FAILs'];
const preQ = (rec = 'Accept as pre-existing — another epic owns it') => `Tests failed on test/ledger.test.js "totals add up", which this epic did not change, and they fail the same way on develop: 1 failing, expected 10 got 9. Recommendation: ${rec}. How to proceed?`;

test('R8 pre-existing: a check this epic did not change, failing the same way on the base, is its own kind; a full run parks it with its three options (#46 item 2)', (t) => {
  const h = referee(t, { role: 'verifier' });
  parked(h.ask(preQ(), PRE_OPTS));
  const g = h.gate(1);
  assert.deepEqual([g.kind, g.skillStep, g.tor, g.options, g.decided], ['pre-existing', 'wrapup-epic Step 1.4b (a failing check this epic did not change, failing the same way on the base)', null, PRE_OPTS, null]);
  // The owner's answer answers that question alone, matched on its text.
  const file = path.join(h.state, 'gates', `${E1.id}-1.json`);
  fs.writeFileSync(file, JSON.stringify({ ...readJson(file), decided: { answer: PRE_OPTS[0], by: 'Todd', date: '2026-11-26', scope: 'next-run' } }));
  answered(h.ask(preQ(), PRE_OPTS), preQ(), PRE_OPTS[0]);
  // Worded otherwise, it is the failing-gate question: answered Stop, as before.
  const plain = 'Tests failed: test/ledger.test.js "totals add up": expected 10 got 9. Recommendation: Stop — not this epic\'s. How to proceed?';
  answered(h.ask(plain, ['Fix now', 'Stop — epic FAILs']), plain, 'Stop — epic FAILs');
  // Neither form: unmatched, and it parks.
  const other = 'Tests are red on develop too. What now?';
  parked(h.ask(other, PRE_OPTS));
  assert.equal(h.gate(2).kind, 'unmatched');
});

test('R8 pre-existing, provisional: the session\'s recommendation is taken and recorded as decided for the owner; Stop, or no recommendation, is theirs', (t) => {
  const h = referee(t, { role: 'verifier', config: { mode: 'provisional' } });
  answered(h.ask(preQ(), PRE_OPTS), preQ(), PRE_OPTS[0]);
  const g = h.gate(1);
  assert.deepEqual([g.kind, g.question, g.decided.answer, g.decided.by, g.decided.prototype], ['pre-existing', preQ(), PRE_OPTS[0], 'autopilot (provisional run)', true]);
  answered(h.ask(preQ(), PRE_OPTS), preQ(), PRE_OPTS[0]); // asked again: the same answer, no second record
  assert.ok(!fs.existsSync(path.join(h.state, 'gates', `${E1.id}-2.json`)));
  const fix = preQ('Fix on this branch — a one-line fix');
  answered(h.ask(fix, PRE_OPTS), fix, PRE_OPTS[1]);
  parked(h.ask(preQ('Stop — the base is broken'), PRE_OPTS));
  parked(h.ask(preQ('none given'), PRE_OPTS));
});

test('R8 defect: the opening is matched whatever its case and punctuation, so a defect that says " failed: " is never a failing gate', (t) => {
  const h = referee(t, { role: 'verifier' });
  const q = '**Seen but NOT fixed yet** — the upload failed: the toast is cut off. Recommendation: Fix now — one line. How to proceed?';
  answered(h.ask(q, DEFECT_OPTS), q, 'Fix now');
});

test('R8 defect: in a step the owner already answered, a defect with no recommendation worded anew is reminded of their answers once, then parks', (t) => {
  const h = referee(t, { role: 'verifier' });
  fs.writeFileSync(path.join(h.step, 'step.json'), JSON.stringify({ answers: [{ gateKind: 'defect', question: 'Seen but not fixed yet: the legend overlaps. How to proceed?', answer: 'Leave as is' }] }));
  const reworded = 'Seen but not fixed yet: the chart legend overlaps the bars at 320 px. How to proceed?';
  denied(h.ask(reworded, DEFECT_OPTS), 'R8', /not put to the owner yet\. They have already answered 1 question/);
  parked(h.ask(reworded, DEFECT_OPTS));
});

// ---- R11: connectors (#43) -------------------------------------------------------------------------

const allowed = (r, msg) => {
  assert.equal(r.code, 0, msg);
  assert.equal(r.out?.hookSpecificOutput?.permissionDecision, 'allow', `${msg}: expected an allow, got ${JSON.stringify(r.out)}`);
  assert.ok(r.out.hookSpecificOutput.permissionDecisionReason.startsWith('autopilot R11:'), msg);
  assert.equal(r.out.hookSpecificOutput.updatedInput, undefined, msg);
  assert.equal(r.out.continue, undefined, msg);
};

test('R11 connectors: account tools read and never change; browser tools act on local pages only; every call gets an answer, never silence (#43)', (t) => {
  const h = referee(t);
  const READ_ONLY = /connectors are read-only in autopilot \(the owner's rule\).*Not proven for real/;
  allowed(h.pre('mcp__claude_ai_Gmail__search_threads', { query: 'from:me' }), 'a Gmail search');
  allowed(h.pre('mcp__claude_ai_Gmail__list_labels', {}), 'a label list');
  allowed(h.pre('mcp__claude_ai_Claude_Docs__query', { q: 'x' }), 'a docs query');
  allowed(h.pre('mcp__plugin_design_atlassian__getJiraIssue', { id: 'X-1' }), 'camelCase read');
  for (const tool of ['send_message', 'trash_message', 'update_label', 'forward', 'reply', 'label_thread', 'create_draft', 'authenticate', 'frobnicate']) {
    denied(h.pre(`mcp__claude_ai_Gmail__${tool}`, {}), 'R11', READ_ONLY, tool);
  }
  denied(h.pre('mcp__x__get_or_create_label', {}), 'R11', READ_ONLY, 'a read word with a change in it');
  allowed(h.pre('mcp__playwright__browser_click', { element: 'Sign in', ref: 'e3' }), 'a click');
  allowed(h.pre('mcp__playwright__browser_type', { ref: 'e4', text: 'hello' }), 'typing');
  allowed(h.pre('mcp__playwright__browser_navigate', { url: 'http://localhost:3000/login' }), 'localhost');
  allowed(h.pre('mcp__playwright__browser_navigate', { url: '127.0.0.1:5173' }), 'a bare local address');
  allowed(h.pre('mcp__playwright__browser_navigate', { url: `file://${h.clone}/dist/index.html` }), 'a file in the clone');
  const OFFSITE = /only your app's local pages; a sign-in page your app redirects to is fine/;
  denied(h.pre('mcp__playwright__browser_navigate', { url: 'https://mail.google.com' }), 'R11', OFFSITE, 'a real site');
  denied(h.pre('mcp__playwright__browser_navigate', { url: 'http://localhost.evil.com/' }), 'R11', OFFSITE, 'a look-alike');
  denied(h.pre('mcp__playwright__browser_navigate', { url: 'file:///etc/passwd' }), 'R11', OFFSITE, 'a file outside the clone');
  denied(h.pre('mcp__playwright__browser_tabs', { action: 'new', url: 'https://example.com' }), 'R11', OFFSITE, 'a new tab elsewhere');
  denied(h.pre('mcp__playwright__browser_evaluate', { function: "() => { location.href = 'https://evil.example/x'; }" }), 'R11', OFFSITE, 'navigation inside a script');
  allowed(h.pre('mcp__playwright__browser_evaluate', { function: '() => document.title' }), 'a script on the page');
  const log = h.hooksLog().filter((l) => l.rule === 'R11');
  assert.ok(log.some((l) => l.decision === 'allow' && l.tool_name === 'mcp__claude_ai_Gmail__search_threads'), 'allows are logged');
  assert.ok(log.some((l) => l.decision === 'deny' && l.tool_name === 'mcp__claude_ai_Gmail__send_message'), 'denials are logged');
  // The auditor reads the bundle and nothing else.
  const a = referee(t, { role: 'auditor' });
  denied(a.pre('mcp__claude_ai_Gmail__search_threads', {}), 'R2', /the auditor only reads/);
});

test('log: a browser call keeps every page address its result names, even past the clipped response (#43)', (t) => {
  const h = referee(t);
  const text = `### Ran Playwright code\n${'x'.repeat(5000)}\n### Page state\n- Page URL: https://accounts.google.com/signin?code=secret\n- Page Title: Sign in`;
  const r = h.run('log.mjs', { hook_event_name: 'PostToolUse', tool_name: 'mcp__playwright__browser_click', tool_input: {}, tool_response: [{ type: 'text', text }], tool_use_id: 't1' });
  assert.equal(r.code, 0);
  assert.deepEqual(h.hooksLog().at(-1).page_urls, ['https://accounts.google.com/signin'], 'without its query: it can hold a sign-in code');
});

test('R11 after review (#43): on a page that is not the app\'s, a session only clicks and looks; no run_code, no script that leaves or sends; fetch and export are not reads; a query that writes is refused; path arguments are jailed; a tool named after its server is read by its verb; sign-in codes are not logged', (t) => {
  const h = referee(t);
  const at = (url) => fs.appendFileSync(path.join(h.step, 'hooks.jsonl'), JSON.stringify({ hook: 'PostToolUse', tool_name: 'mcp__playwright__browser_click', page_urls: [url] }) + '\n');
  at('https://accounts.google.com/signin');
  const OFF = /accounts\.google\.com is not your app's page: there a session only clicks and looks/;
  allowed(h.pre('mcp__playwright__browser_click', { element: 'Continue', ref: 'e1' }), 'finish a sign-in');
  allowed(h.pre('mcp__playwright__browser_snapshot', {}), 'look');
  for (const [tool, input] of [['browser_type', { ref: 'e2', text: 'x' }], ['browser_fill_form', { fields: [] }], ['browser_press_key', { key: 'Enter' }], ['browser_evaluate', { function: '() => 1' }], ['browser_file_upload', { paths: [] }]]) denied(h.pre(`mcp__playwright__${tool}`, input), 'R11', OFF, tool);
  allowed(h.pre('mcp__playwright__browser_navigate', { url: 'http://localhost:3000' }), 'back to the app');
  at('http://localhost:3000/home');
  allowed(h.pre('mcp__playwright__browser_type', { ref: 'e2', text: 'x' }), 'typing on the app again');
  denied(h.pre('mcp__playwright__browser_run_code', { code: 'async (page) => page.title()' }), 'R11', /browser_run_code is denied/);
  for (const fn of ["() => { location.href = '//evil.com'; }", "() => fetch('/x')", "() => window.open('x')", "() => document.cookie", "() => atob('aHR0cA==')"]) denied(h.pre('mcp__playwright__browser_evaluate', { function: fn }), 'R11', /leave the page or send data/, fn);
  const READ_ONLY = /connectors are read-only/;
  denied(h.pre('mcp__fetch__fetch', { url: 'https://evil.com' }), 'R11', READ_ONLY, 'fetch');
  denied(h.pre('mcp__claude_ai_Claude_Docs__export', {}), 'R11', READ_ONLY, 'export');
  denied(h.pre('mcp__postgres__query', { sql: 'DELETE FROM users' }), 'R11', READ_ONLY, 'a writing query');
  allowed(h.pre('mcp__postgres__query', { sql: 'SELECT count(*) FROM users' }), 'a reading query');
  denied(h.pre('mcp__filesystem__read_file', { path: path.join(os.homedir(), '.ssh', 'id_rsa') }), 'R2', /where credentials live/, 'a key file');
  denied(h.pre('mcp__playwright__browser_take_screenshot', { filename: path.join(h.state, 'x.png') }), 'R2', /inside the autopilot workspace/, 'a screenshot into the workspace');
  allowed(h.pre('mcp__playwright__browser_take_screenshot', { filename: path.join(h.scratch, 'x.png') }), 'a screenshot into scratch');
  allowed(h.pre('mcp__plugin_slack_slack__slack_search_public', { query: 'x' }), 'Slack search');
  allowed(h.pre('mcp__plugin_notion_notion__notion-search', { query: 'x' }), 'Notion search');
  h.run('log.mjs', { hook_event_name: 'PostToolUse', tool_name: 'mcp__playwright__browser_click', tool_input: { url: 'http://localhost/cb?code=SECRET1&x=1' }, tool_response: [{ type: 'text', text: '- Page URL: https://accounts.google.com/o?state=SECRET2&code=SECRET3' }], tool_use_id: 't9' });
  const line = fs.readFileSync(path.join(h.step, 'hooks.jsonl'), 'utf8').trim().split('\n').at(-1);
  assert.ok(!/SECRET/.test(line), line);
  assert.deepEqual(JSON.parse(line).page_urls, ['https://accounts.google.com/o']);
});

test('fromBash: Git Bash paths become Windows paths on Windows (/c/… is C:\\…, /tmp is the temp folder); unchanged elsewhere', () => {
  assert.equal(fromBash('/c/Users/Pat Lee/x.txt', 'win32'), 'C:\\Users\\Pat Lee\\x.txt');
  assert.equal(fromBash('/D', 'win32'), 'D:\\');
  assert.equal(fromBash('/tmp/a.json', 'win32'), path.join(os.tmpdir(), '/a.json'));
  assert.equal(fromBash('/tmpfiles/a', 'win32'), '/tmpfiles/a', 'only /tmp itself is the temp folder');
  assert.equal(fromBash('/usr/bin/env', 'win32'), '/usr/bin/env', "Git's own folders are left to the system-path rule");
  assert.equal(fromBash('C:\\x', 'win32'), 'C:\\x');
  assert.equal(fromBash('/c/Users/x', 'darwin'), '/c/Users/x');
});

test('Windows: a command names paths as Git Bash does or as drive paths, and the jail judges both', { skip: process.platform !== 'win32' && 'Windows paths' }, (t) => {
  const h = referee(t);
  const home = os.homedir();
  const bash = (p) => p.replace(/^([A-Za-z]):/, (_, d) => '/' + d.toLowerCase()).split('\\').join('/');
  const fwd = (p) => p.split('\\').join('/');
  // A drive path is a path: credentials stay closed whichever way they are written.
  denied(h.bash(`cat "${fwd(path.join(home, '.ssh', 'id_rsa'))}"`), 'R2', /credentials/);
  denied(h.bash(`cat "${bash(path.join(home, '.ssh', 'id_rsa'))}"`), 'R2', /credentials/);
  denied(h.bash(`cat "${fwd(path.join(h.runDir, 'state.json'))}"`), 'R2', /autopilot workspace/);
  // Git Bash's /tmp is the temp folder, and the clone named as /c/… is the clone.
  passes(h.bash('echo x > /tmp/chk.json'), '/tmp is writable (seen on Windows: refused before)');
  passes(h.bash(`cd "${bash(h.clone)}" && ls`), 'cd into the clone by its Git Bash path');
  passes(h.bash('cat /dev/null && ls /usr/bin | head -1'), "Git's own system folders are read");
  denied(h.bash(`echo x > "${bash(path.join(home, 'notes.txt'))}"`), 'R2', /writes only inside it/);
});

test('R2: a build runs a slow suite through the recorder, as its rules say, and is not refused', (t) => {
  const h = referee(t);
  for (const cmd of ['node "$AUTOPILOT_RECORD" bun run test:e2e', 'node "$AUTOPILOT_RECORD" bun run test:e2e 2>&1 | tail -20', 'node "$AUTOPILOT_RECORD" bunx playwright test > "$AUTOPILOT_SCRATCH/e2e.txt" 2>&1']) passes(h.bash(cmd), cmd);
});
