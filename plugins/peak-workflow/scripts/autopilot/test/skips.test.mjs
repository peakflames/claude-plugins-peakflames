// The skipped-test count the merge gate compares with the base (cause 16): read from every common runner's summary.
// node and Bun fixtures are real output (node 22 `--test`, Bun 1.4.5 `bun test`, one skip and one todo each).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { skippedCount } from '../lib.mjs';

const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'skips');
const fx = (name) => fs.readFileSync(path.join(FX, name), 'utf8');

test('node --test: spec and TAP summaries count skipped plus todo', () => {
  assert.equal(skippedCount(fx('node-spec.txt')), 2);
  assert.equal(skippedCount(fx('node-tap.txt')), 2);
});

test('Bun: skip and todo lines above "Ran N tests"; a summary without them is zero, not unread', () => {
  assert.equal(skippedCount(fx('bun.txt')), 2);
  assert.equal(skippedCount('bun test v1.4.5 (a7733435c)\n\n 1 pass\n 0 fail\n 1 expect() calls\nRan 1 test across 1 file. [7.00ms]\n'), 0);
  // Bun writes its summary to stderr: the driver reads stdout and stderr together, and colour codes are ignored.
  assert.equal(skippedCount('\x1b[32m 3 pass\x1b[0m\n\x1b[33m 2 skip\x1b[0m\n 0 fail\nRan 5 tests across 2 files. [9.00ms]'), 2);
});

test('Jest: the Tests: line', () => {
  assert.equal(skippedCount('Test Suites: 1 passed, 1 total\nTests:       1 skipped, 1 todo, 2 passed, 4 total\nSnapshots:   0 total\nTime:        0.5 s'), 2);
  assert.equal(skippedCount('Tests:       3 passed, 3 total'), 0);
});

test('Vitest: the Tests line with | separators', () => {
  assert.equal(skippedCount(' Test Files  1 passed (1)\n      Tests  2 passed | 1 skipped | 1 todo (4)\n   Start at  10:00:00\n   Duration  300ms'), 2);
  assert.equal(skippedCount('      Tests  3 passed (3)'), 0);
});

test('pytest: the closing line', () => {
  assert.equal(skippedCount('tests/test_a.py .s.                                [100%]\n\n========================= 2 passed, 1 skipped in 0.03s =========================\n'), 1);
  assert.equal(skippedCount('============================== 3 passed in 0.01s ===============================\n'), 0);
});

test('mocha: pending under passing', () => {
  assert.equal(skippedCount('\n  3 passing (12ms)\n  2 pending\n'), 2);
});

test('no summary of a known runner: null', () => {
  assert.equal(skippedCount(''), null);
  assert.equal(skippedCount('All good!\nDone in 2s.\n'), null);
  assert.equal(skippedCount(null), null);
});

test('a wrapper that runs two runners: the summaries are summed', () => {
  assert.equal(skippedCount(`${fx('bun.txt')}\n== e2e ==\n${fx('node-tap.txt')}`), 4);
});
