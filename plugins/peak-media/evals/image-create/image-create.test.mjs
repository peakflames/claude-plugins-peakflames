// Image library and generate-image evals (#68, DEC-54, -55, -58). No test touches the network or the
// real home cache: OpenRouter is a fake transport, PEAK_MEDIA_IMAGE_CACHE is a temp dir.
import { test } from '../helpers/suite.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, ROOT, baseline, tmpDir } from '../helpers/run.mjs';
import { makeFakeFetch, okBody } from './helpers/fake-openrouter.mjs';
import { ffmpeg } from '../../lib/ffmpeg.mjs';
import { planImages, createImages, PRESETS, MODELS, DEFAULT_MODEL } from '../../lib/image/index.mjs';
import { fakeImage } from '../../lib/image/fake.mjs';
import { sha256 } from '../../lib/image/cache.mjs';
import { fit, measure, sniff } from '../../lib/image/media.mjs';

const SCRIPT = 'skills/image-create/scripts/generate-image.mjs';
const KEY = 'sk-or-v1-TESTSECRET0123456789';
const tmp = (p) => tmpDir(`pm-img-${p}-`);
const png = (key, extra) => fakeImage({ key, aspect: '1:1', resolution: '1K', ...extra });
const errLines = (r) => r.stderr.trim().split('\n').filter((l) => l && !/^Run '.+ --help' for usage\.$/.test(l));

/** Plan and run in-process: {plan, r, calls, dir}. */
async function make(opts, { dir = tmp('run'), reply, debug, env = { PEAK_MEDIA_OPENROUTER_API_KEY: KEY } } = {}) {
  const fetchImpl = makeFakeFetch({ reply });
  const plan = planImages({ prompt: 'a red chair', out: path.join(dir, 'pic'), cacheDir: path.join(dir, 'cache'), ...opts });
  const r = await createImages(plan, { fetchImpl, debug, env });
  return { plan, r, calls: fetchImpl.calls, dir };
}

test('IMG-01: the request carries the prompt, settings and references in order', async () => {
  const dir = tmp('body');
  const a = path.join(dir, 'a.png'), b = path.join(dir, 'b.jpg'); // b is a PNG with a misleading name
  writeFileSync(a, png('112233')); writeFileSync(b, png('445566'));
  const { calls } = await make({ prompt: '  a red chair\n', refs: [a, b], aspect: '4:3', resolution: '4K', transparent: true }, { dir });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://openrouter.ai/api/v1/images');
  assert.equal(calls[0].headers.Authorization, `Bearer ${KEY}`);
  const item = (buf) => ({ type: 'image_url', image_url: { url: `data:image/png;base64,${buf.toString('base64')}` } });
  assert.deepEqual(calls[0].body, {
    model: DEFAULT_MODEL, prompt: 'a red chair', aspect_ratio: '4:3', resolution: '4K', background: 'transparent',
    input_references: [item(png('112233')), item(png('445566'))], provider: { zdr: true },
  });
  // the plainest request: 2K, 16:9, no background or reference fields
  const plain = await make({});
  assert.deepEqual(plain.calls[0].body, { model: DEFAULT_MODEL, prompt: 'a red chair', aspect_ratio: '16:9', resolution: '2K', provider: { zdr: true } });
});

test('IMG-02: zero data retention is on for every request and only --allow-retention turns it off', async () => {
  const on = await make({ variants: 3 });
  assert.deepEqual(on.calls.map((c) => c.body.provider), [{ zdr: true }, { zdr: true }, { zdr: true }]);
  assert.ok(on.r.images.every((i) => i.zeroDataRetention === true));
  const off = await make({ retention: true });
  assert.equal('provider' in off.calls[0].body, false);
  assert.equal(JSON.parse(readFileSync(off.r.images[0].sidecar, 'utf8')).zeroDataRetention, false);
  // a refusal while it is on names the flag; it is never dropped by a retry
  const none = await make({}, { reply: () => ({ status: 404, json: { error: { code: 404, message: 'No endpoints found' } } }) });
  assert.equal(none.calls.length, 1);
  assert.match(none.r.failed[0].message, /--allow-retention/);
});

test('IMG-03: a repeat is free; the prompt, a setting, a reference\'s bytes or a new variant is not', async () => {
  const dir = tmp('cache');
  const ref = path.join(dir, 'ref.png');
  writeFileSync(ref, png('112233'));
  const base = { refs: [ref], overwrite: true };
  const count = async (opts, ctx) => { const x = await make({ ...base, ...opts }, { dir, ...ctx }); assert.deepEqual(x.r.failed, []); return x; };
  assert.equal((await count({})).calls.length, 1, 'first run');
  const again = await count({}, { env: {} });
  assert.equal(again.calls.length, 0, 'repeat: no call, and no key needed');
  assert.equal(again.r.costUsd, 0, 'a cached image costs nothing now');
  assert.equal(again.r.images[0].costUsd, 0.058, 'and keeps what it cost then');
  assert.equal((await count({ preset: 'social-card' })).calls.length, 0, 'another finished size reuses the image');
  assert.equal((await count({ prompt: 'a blue chair' })).calls.length, 1, 'prompt');
  assert.equal((await count({ resolution: '4K' })).calls.length, 1, 'resolution');
  assert.equal((await count({ transparent: true })).calls.length, 1, 'background');
  assert.equal((await count({ refs: [] })).calls.length, 1, 'no reference');
  assert.equal((await count({ variants: 3 })).calls.length, 2, 'only the two new variants');
  writeFileSync(ref, png('998877')); // same path, new bytes
  assert.equal((await count({})).calls.length, 1, 'changed reference file');
});

test('IMG-04: the extension follows media_type, whatever --out says; image_edit_details is not kept', async () => {
  const dir = tmp('ext');
  const jpg = path.join(dir, 'src.jpg');
  ffmpeg(['-y', '-f', 'lavfi', '-i', 'color=c=teal:s=2720x1530', '-frames:v', '1', '-update', '1', jpg]);
  const image = readFileSync(jpg);
  const { r } = await make({ out: path.join(dir, 'hero.png'), preset: 'article-lead' }, { dir, reply: () => ({ json: okBody({ image, mediaType: 'image/jpeg' }) }) });
  assert.equal(r.images[0].path, path.join(dir, 'hero.jpg'));
  assert.equal(sniff(readFileSync(r.images[0].path)), 'image/jpeg');
  assert.deepEqual([r.images[0].width, r.images[0].height], [1920, 1080]);
  assert.equal(existsSync(path.join(dir, 'hero.png')), false);
  assert.deepEqual(readFileSync(r.images[0].original), image, 'original: the image as the model returned it');
  const cut = await make({ preset: 'cutout' });
  assert.match(cut.r.images[0].path, /pic\.png$/);
  assert.equal(measure(cut.r.images[0].path).alpha, true);
  for (const f of readdirSync(path.join(dir, 'cache'))) assert.doesNotMatch(readFileSync(path.join(dir, 'cache', f), 'latin1'), /EDITDETAILS/);
});

test('IMG-05: the sidecar says how the image was made, without local paths or the key', async () => {
  const dir = tmp('side');
  const ref = path.join(dir, 'logo.png');
  writeFileSync(ref, png('112233'));
  const { r } = await make({ refs: [ref], preset: 'social-card' }, { dir });
  const text = readFileSync(r.images[0].sidecar, 'utf8');
  const s = JSON.parse(text);
  assert.equal(r.images[0].sidecar, `${r.images[0].path}.json`);
  const { createdAt, key, sha256: hash, ...rest } = s;
  assert.ok(Math.abs(Date.parse(createdAt) - Date.now()) < 60000);
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(hash, sha256(readFileSync(r.images[0].path)));
  assert.deepEqual(rest, {
    schemaVersion: 1, generatedBy: 'peak-media image-create', model: DEFAULT_MODEL, prompt: 'a red chair',
    settings: { aspect: '16:9', resolution: '2K', transparent: false }, variant: 1,
    references: [{ name: 'logo.png', sha256: sha256(png('112233')), mediaType: 'image/png' }],
    zeroDataRetention: true, costUsd: 0.058, mediaType: 'image/png', preset: 'social-card', finishedSize: [1200, 630],
    width: 1200, height: 630, source: { width: 1366, height: 768 },
  });
  assert.ok(!text.includes(dir) && !text.includes(KEY));
});

test('IMG-06: every failure is one actionable line, never repeats the key, and caches nothing', async (t) => {
  const zod = JSON.stringify([{ code: 'invalid_value', values: Array(60).fill('some long value'), path: ['resolution'], message: 'Invalid option: expected one of "1K"|"2K"' }], null, 2);
  const error = (code, message, metadata) => ({ status: code, json: { error: { code, message, metadata } } });
  const cases = [
    ['401', error(401, `bad key ${KEY}`), /\(401\) — check PEAK_MEDIA_OPENROUTER_API_KEY/],
    ['402 no credit', error(402, 'Insufficient credits', { limit_source: 'openrouter_credits' }), /out of credit \(402\) — add credit/],
    ['402 hold', { ...error(402, 'hold', { limit_source: 'openrouter_in_flight_budget' }), headers: { 'retry-after': '12' } }, /\(402\) — run the same command again in 12 s/],
    ['403 key limit', error(403, 'limit', { limit_source: 'openrouter_key_limit' }), /own spending limit \(403\) — raise it/],
    ['404', error(404, 'No endpoints found'), /"Allow Safety Retention".*--allow-retention/],
    ['400 ZodError', { status: 400, json: { success: false, error: { name: 'ZodError', message: zod } } }, /failed \(400\): resolution: Invalid option: expected one of "1K"\|"2K"$/],
    ['400 text', { status: 400, text: `<html>\nbad ${KEY}\n</html>` }, /failed \(400\): <html> bad/],
    ['502', error(502, 'upstream'), /\(502: upstream\) — run the same command again/],
    ['empty data', { json: { created: 1, data: [], usage: { cost: 0.01 } } }, /returned no image .*charged \$0\.010 — a content filter may have blocked it/],
    ['no body', { text: '' }, /returned no image/],
    ['not an image', { json: { data: [{ b64_json: Buffer.from('<svg/>').toString('base64'), media_type: 'image/svg+xml' }] } }, /isn't a JPEG, PNG or WebP image \(image\/svg\+xml\)/],
    ['error with 200', { json: { error: { code: 500, message: 'odd' } } }, /failed \(200\): odd/],
  ];
  for (const [name, reply, want] of cases) {
    const { r, dir } = await make({}, { reply: () => reply });
    assert.equal(r.images.length, 0, name);
    assert.equal(r.failed.length, 1, name);
    const { message } = r.failed[0];
    t.diagnostic(`${name}: ${message}`);
    assert.match(message, want, name);
    assert.ok(!message.includes('\n') && !message.includes(KEY), `${name}: one line, no key`);
    assert.equal(existsSync(path.join(dir, 'cache')), false, `${name}: nothing cached`);
  }
  await assert.rejects(make({}, { env: {} }), (e) => e.code === 3 && /PEAK_MEDIA_OPENROUTER_API_KEY/.test(e.message) && !e.message.includes('\n'));
});

test('IMG-07: an estimate above --max-cost, one fix per image included, stops before any request', async () => {
  assert.equal(planImages({ prompt: 'x', variants: 7, cacheDir: tmp('c'), out: path.join(tmp('o'), 'x') }).estimate.maxUsd, 0.98);
  const fetchImpl = makeFakeFetch();
  const plan = (o) => { const d = tmp('cost'); return planImages({ prompt: 'x', out: path.join(d, 'x'), cacheDir: path.join(d, 'c'), ...o }); };
  const env = { PEAK_MEDIA_OPENROUTER_API_KEY: KEY };
  await assert.rejects(createImages(plan({ variants: 8 }), { fetchImpl, env }), /up to \$1\.12.*over --max-cost 1\.00/);
  await assert.rejects(createImages(plan({ maxCost: 0.1 }), { fetchImpl, env }), /over --max-cost 0\.10/);
  assert.equal(fetchImpl.calls.length, 0);
  assert.equal((await createImages(plan({ variants: 8, maxCost: 2 }), { fetchImpl, env })).images.length, 8);
});

test('IMG-08: one failed variant keeps the paid ones; the rerun pays only for what is missing', async () => {
  const dir = tmp('partial');
  const first = await make({ variants: 6, maxCost: 5 }, { dir, reply: (c, n) => (n === 2 ? { status: 502, json: { error: { message: 'upstream' } } } : undefined) });
  assert.equal(first.r.images.length + first.r.failed.length, 6);
  assert.ok(first.r.images.length >= 1 && first.calls.length < 6, 'no new request after the failure');
  assert.ok(first.r.images.every((i) => existsSync(i.path)));
  const second = await make({ variants: 6, maxCost: 5 }, { dir });
  assert.equal(second.calls.length, first.r.failed.length);
  assert.equal(second.r.images.length, 6);
});

test('IMG-09: a different image at --out is never replaced without --overwrite, and nothing is spent finding out', async () => {
  const dir = tmp('keep');
  writeFileSync(path.join(dir, 'pic.jpg'), 'the user\'s own photo');
  assert.throws(() => planImages({ prompt: 'x', out: path.join(dir, 'pic'), cacheDir: path.join(dir, 'cache') }), /already exists/);
  const other = tmp('keep2');
  await make({}, { dir: other });
  await make({}, { dir: other }); // the same image again is fine
  await assert.rejects(make({ prompt: 'something else' }, { dir: other }), /already exists/);
  writeFileSync(path.join(other, 'pic.png'), 'edited by hand');
  await assert.rejects(make({}, { dir: other }), /already exists/);
  assert.equal((await make({ overwrite: true }, { dir: other })).r.images.length, 1);
});

test('IMG-10: presets use shapes the model makes; sizes crop round the centre and never scale up', () => {
  for (const [name, p] of Object.entries(PRESETS)) assert.ok(MODELS[DEFAULT_MODEL].aspects.includes(p.aspect), name);
  assert.deepEqual(fit({ width: 2720, height: 1530 }, [1200, 630]), { crop: [2720, 1428], size: [1200, 630] });
  assert.deepEqual(fit({ width: 1000, height: 1000 }, [1920, 1080]), { crop: [1000, 562], size: [1000, 562] });
  const size = (o) => planImages({ prompt: 'x', cacheDir: tmp('c'), out: path.join(tmp('o'), 'x'), ...o }).size;
  assert.deepEqual(size({ preset: 'article-lead' }), [1920, 1080]);
  const thumb = planImages({ prompt: 'x', cacheDir: tmp('c'), out: path.join(tmp('o'), 'x'), preset: 'youtube-thumbnail', variants: 3 });
  assert.deepEqual([thumb.settings.resolution, thumb.size], ['4K', [3840, 2160]], 'YouTube\'s recommended size, never scaled up to');
  assert.ok(thumb.estimate.maxUsd <= 1, 'three thumbnail ideas fit under the $1 limit');
  assert.equal(size({ preset: 'article-lead', aspect: '1:1' }), null, 'another aspect drops the finished size');
});

test('IMG-11: the script end to end: --json, --debug-requests and the key', () => {
  const d = tmp('cli');
  const log = path.join(d, 'requests.jsonl');
  const ref = path.join(d, 'ref.png');
  writeFileSync(ref, png('112233'));
  writeFileSync(path.join(d, 'prompt.txt'), 'a red chair\n');
  const pre = (...p) => ['--import', pathToFileURL(path.join(ROOT, 'evals', ...p)).href];
  const r = spawnSync(process.execPath, [
    ...pre('helpers', 'no-network.mjs'), ...pre('image-create', 'helpers', 'fake-openrouter.mjs'), path.join(ROOT, SCRIPT),
    '--prompt-file', 'prompt.txt', '--ref', 'ref.png', '--variants', '2', '--out', 'images/chair', '--json', '--debug-requests',
  ], { encoding: 'utf8', cwd: d, env: { ...process.env, PEAK_MEDIA_OPENROUTER_API_KEY: KEY, PEAK_MEDIA_IMAGE_CACHE: path.join(d, 'cache'), PEAK_MEDIA_FAKE_IMAGES_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.images.map((i) => path.basename(i.path)), ['chair-1.png', 'chair-2.png']);
  assert.ok(out.images.every((i) => path.isAbsolute(i.path) && existsSync(i.path) && existsSync(i.sidecar)));
  assert.equal(out.costUsd, 0.116);
  assert.deepEqual(out.failed, []);
  assert.equal(readFileSync(log, 'utf8').trim().split('\n').length, 2);
  const debug = r.stderr.split('\n').filter((l) => l.startsWith('[debug-requests]'));
  assert.equal(debug.length, 4, 'a request and a response line each');
  assert.match(r.stderr, new RegExp(`<image/png, ${png('112233').length} bytes>`));
  assert.ok(!r.stderr.includes(png('112233').toString('base64').slice(0, 60)), 'no image bytes in the log');
  assert.match(r.stderr, /Bearer \*\*\*REDACTED\*\*\*/);
  assert.ok(!(r.stdout + r.stderr).includes(KEY), 'key never printed');
  assert.doesNotMatch(r.stderr, /NETWORK-ATTEMPT/);
});

test('IMG-12: fake/image works with no key and no network; --dry-run only prices', () => {
  const d = tmp('fake');
  const env = { PEAK_MEDIA_IMAGE_CACHE: path.join(d, 'cache'), PEAK_MEDIA_OPENROUTER_API_KEY: '', TTS_OPENROUTER_API_KEY: '' };
  const args = ['--prompt', 'a card', '--preset', 'social-card', '--out', path.join(d, 'card')];
  const dry = run(SCRIPT, [...args, '--dry-run', '--json'], { env });
  assert.equal(dry.code, 0, dry.stderr);
  assert.deepEqual(JSON.parse(dry.stdout).estimate, { newImages: 1, perImageUsd: 0.07, usd: 0.07, maxUsd: 0.14 });
  assert.equal(existsSync(path.join(d, 'cache')), false);
  const r = run(SCRIPT, [...args, '--model', 'fake/image'], { env });
  assert.equal(r.code, 0, r.stderr);
  assert.match(r.stdout, /card\.png {2}1200x630 {2}\$0\.000\n1 of 1 image · spent \$0\.00/);
  assert.match(run(SCRIPT, [...args, '--model', 'fake/image'], { env }).stdout, /cached/);
  const noKey = run(SCRIPT, [...args, '--out', path.join(d, 'real')], { env });
  assert.equal(noKey.code, 3);
  assert.match(errLines(noKey).at(-1), /image generation needs PEAK_MEDIA_OPENROUTER_API_KEY/);
  for (const x of [dry, r, noKey]) assert.doesNotMatch(x.stderr, /NETWORK-ATTEMPT/);
});

test('IMG-14: review-image cuts every tile at full size and says where an edit changed the picture', () => {
  const d = tmp('review');
  const REVIEW = 'skills/image-create/scripts/review-image.mjs';
  const draw = (name, extra = '') => {
    const f = path.join(d, name);
    ffmpeg(['-y', '-f', 'lavfi', '-i', `gradients=s=1920x1080:c0=0x406080:c1=0x203040:x0=0:y0=0:x1=1919:y1=1079:d=1${extra}`, '-frames:v', '1', '-update', '1', '-q:v', '2', f]);
    return f;
  };
  const before = draw('a.jpg'), after = draw('b.jpg', ',drawbox=x=960:y=270:w=96:h=96:c=red:t=fill');
  const look = (...args) => { const r = run(REVIEW, [...args, '--json']); assert.equal(r.code, 0, r.stderr); return JSON.parse(r.stdout); };
  const one = look(after, '--before', before);
  assert.equal(one.tiles.length, 4);
  assert.deepEqual([measure(one.tiles[0]).width, measure(one.tiles[0]).height], [960, 540]);
  assert.equal(measure(one.small).width, 168);
  const { box, sideBySide } = one.comparison;
  assert.ok(box.left > 0.45 && box.left <= 0.5 && box.right >= 0.55 && box.right < 0.6 && box.top > 0.2 && box.top <= 0.25 && box.bottom >= 0.33 && box.bottom < 0.4, JSON.stringify(box));
  assert.ok(existsSync(sideBySide));
  assert.equal(look(before, '--before', before).comparison.box, null);
  assert.match(run(REVIEW, [before, '--before', before]).stdout, /nothing visible — the edit did not happen/);
  const cut = path.join(d, 'cut.png');
  writeFileSync(cut, png('112233', { transparent: true }));
  const c = look(cut);
  assert.ok(c.transparent && existsSync(c.onLight) && existsSync(c.onDark));
  assert.notEqual(run(REVIEW, [after, '--before', cut]).code, 0, 'different shapes');
  baseline(null, assert, REVIEW, { flags: ['--before', '--out-dir', '--json'], badArgs: [[], ['missing.png'], ['--nope'], [after, '--before', 'missing.png'], [path.join(ROOT, 'package.json')]] });
});

test('IMG-13: generate-image baseline (help, version, bad input, no stack, no network)', (t) => {
  const p = ['--prompt', 'x'];
  baseline(t, assert, SCRIPT, {
    flags: ['--prompt', '--prompt-file', '--ref', '--preset', '--aspect', '--resolution', '--transparent', '--variants', '--model', '--allow-retention', '--out', '--overwrite', '--max-cost', '--dry-run', '--json', '--debug-requests', ...Object.keys(PRESETS)],
    badArgs: [[], ['--nope'], ['--prompt', '  '], [...p, '--prompt-file', 'x.txt'], ['--prompt-file', 'missing.txt'], [...p, '--model', 'no/model'], [...p, '--model', 'toString'], [...p, '--preset', 'nope'], [...p, '--preset', 'constructor'],
      [...p, '--aspect', '2:1'], [...p, '--resolution', '3K'], [...p, '--variants', '0'], [...p, '--variants', '1.5'], [...p, '--variants', '11'], [...p, '--max-cost', '-1'], [...p, '--ref', 'missing.png'], [...p, '--ref', 'package.json'], [...p, '--out', 'images/'], ['extra']],
  });
});
