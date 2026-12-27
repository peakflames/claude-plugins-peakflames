// WP2 shared verify tools: contact-sheet, probe-spec, check-cuts, setup.mjs (AC-SKL-03/04, AC-BASE-01/03/04/05).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { run, baseline, tmpDir } from '../helpers/run.mjs';

let dir, cuts, plain;
before(() => {
  dir = tmpDir('pm-verify-');
  // 4 s: red | blue at 1.0 s (audio silent 0–2 s) | green at 3.0 s (440 Hz tone 2–4 s)
  cuts = path.join(dir, 'cuts.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y',
    '-f', 'lavfi', '-i', 'color=c=red:s=320x240:r=30:d=1', '-f', 'lavfi', '-i', 'color=c=blue:s=320x240:r=30:d=2', '-f', 'lavfi', '-i', 'color=c=green:s=320x240:r=30:d=1',
    '-f', 'lavfi', '-i', "aevalsrc='if(lt(t,2),0,0.5*sin(2*PI*440*t))':s=48000:d=4",
    '-filter_complex', '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]', '-map', '[v]', '-map', '3:a',
    '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-movflags', '+faststart', cuts]);
  assert.equal(r.status, 0, r.stderr?.toString());
  plain = path.join(dir, 'plain.mp4'); // no faststart, no audio, wrong profile
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=320x240:r=30:d=1', '-c:v', 'libx264', '-profile:v', 'baseline', '-pix_fmt', 'yuv420p', plain]);
});

test('contact-sheet: one labelled frame every 0.5 s (supports AC-SKL-03)', () => {
  const out = path.join(dir, 'sheet.jpg');
  const r = run('lib/verify/contact-sheet.mjs', [cuts, '--every', '0.5s', '-o', out, '--json']);
  assert.equal(r.code, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.deepEqual(j.frames.map((f) => f.label), ['00.00', '00.50', '01.00', '01.50', '02.00', '02.50', '03.00', '03.50', '03.97']);
  assert.ok(existsSync(out) && statSync(out).size > 1000);
});

test('contact-sheet: the time sits in a strip above the frame, so it hides no part of the picture (#68)', () => {
  const out = path.join(dir, 'strip.jpg');
  assert.equal(run('lib/verify/contact-sheet.mjs', [cuts, '--at', '0s', '--width', '480', '-o', out]).code, 0);
  // 6 px margin, a 52 px strip, then the 480x360 frame: every corner of it is the red source
  const px = (x, y) => [...spawnSync('ffmpeg', ['-v', 'error', '-i', out, '-vf', `crop=8:8:${x}:${y},scale=1:1,format=rgb24`, '-f', 'rawvideo', '-']).stdout];
  for (const [x, y] of [[8, 60], [476, 60], [8, 408], [476, 408]]) {
    const [r, g, b] = px(x, y);
    assert.ok(r > 200 && g < 60 && b < 60, `frame corner at ${x},${y} is red (${[r, g, b]})`);
  }
  assert.ok(px(476, 10).every((c) => c < 30), 'the strip above is dark');
});

test('AC-SKL-04: check-cuts passes the cut in silence and fails the cut over a tone, with its timecode', () => {
  const r = run('lib/verify/check-cuts.mjs', [cuts, '--min-silence-ms', '300', '--json']);
  assert.equal(r.code, 1, 'overall FAIL');
  const j = JSON.parse(r.stdout);
  assert.equal(j.cuts.length, 2, `detected cuts: ${j.cuts.map((c) => c.timecode)}`);
  const [a, b] = j.cuts;
  assert.ok(Math.abs(a.cutMs - 1000) <= 34 && a.ok, 'cut at 1.0 s in silence passes');
  assert.ok(Math.abs(b.cutMs - 3000) <= 34 && !b.ok, 'cut at 3.0 s over tone fails');
  const txt = run('lib/verify/check-cuts.mjs', [cuts, '--min-silence-ms', '300']);
  assert.match(txt.stdout, /FAIL\s+cut at 0:03\.0\d\d/);
  assert.equal(run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '1000', '--min-silence-ms', '300']).code, 0, 'given cut in silence passes');
  assert.equal(run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '1000', '--min-silence-ms', '2500']).code, 1, 'gap shorter than the minimum fails');
});

test('WP17-D5: contact-sheet samples the video stream, not the longer audio: --every ends on the last frame, --at past it is clamped (not AC-bound)', () => {
  // 1.0 s of video (30 frames) muxed with 1.5 s of audio: the container runs 1.5 s
  const long = path.join(dir, 'audio-longer.mp4');
  const mk = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=320x240:r=30:d=1', '-f', 'lavfi', '-i', 'sine=f=440:r=48000:d=1.5',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', long]);
  assert.equal(mk.status, 0, mk.stderr?.toString());
  const every = run('lib/verify/contact-sheet.mjs', [long, '--every', '0.25s', '-o', path.join(dir, 'long-every.jpg'), '--json']);
  assert.equal(every.code, 0, every.stderr);
  const ms = JSON.parse(every.stdout).frames.map((f) => f.ms);
  assert.ok(ms.at(-1) <= 1000 - 1000 / 30, `last sample on the video's last frame, not past it: ${ms}`);
  assert.ok(ms.at(-1) >= 900, `still reaches the end of the video: ${ms}`);
  const at = run('lib/verify/contact-sheet.mjs', [long, '--at', '0s,1.2s', '-o', path.join(dir, 'long-at.jpg'), '--json']);
  assert.equal(at.code, 0, at.stderr);
  assert.deepEqual(JSON.parse(at.stdout).frames.map((f) => f.label), ['00.00', '00.97'], '1.2 s (past the video) is clamped to its last frame');
});

test('probe-spec: catches a file that misses the spec (not AC-bound)', () => {
  const r = run('lib/verify/probe-spec.mjs', [plain, '--json']);
  assert.equal(r.code, 1);
  const failed = JSON.parse(r.stdout).checks.filter((c) => !c.ok).map((c) => c.name);
  for (const n of ['video profile', 'audio codec', 'faststart (moov before mdat)']) assert.ok(failed.includes(n), n);
});

test('AC-BASE-01: setup.mjs baseline (help, version, bad input)', (t) => {
  baseline(t, assert, 'scripts/setup.mjs', { flags: ['--check', '--skip-browser', '--data-dir', '--quiet'], badArgs: [['--bogus'], ['--data-dir']] });
  const r = run('scripts/setup.mjs', ['--check'], { env: { PEAK_MEDIA_FFMPEG: '/nonexistent/ffmpeg' } });
  assert.equal(r.code, 3);
  assert.match(r.stderr.trim(), /^setup\.mjs: ffmpeg not found — install it \(macOS: brew install ffmpeg · Windows: winget install Gyan\.FFmpeg · Linux: sudo apt-get install ffmpeg\)$/);
});

test('AC-BASE-03: contact-sheet baseline', (t) => {
  baseline(t, assert, 'lib/verify/contact-sheet.mjs', { flags: ['--out', '--every', '--count', '--at', '--cols', '--width', '--json'], badArgs: [[], ['nope.mp4'], [cuts, '--every', 'soon'], [cuts, '--cols', '0'], ['--x']] });
  const r = run('lib/verify/contact-sheet.mjs', [cuts], { env: { PEAK_MEDIA_FFMPEG: '/nonexistent/ffmpeg' } });
  assert.equal(r.code, 3);
  assert.match(r.stderr, /ffmpeg not found — install it/);
});

test('AC-BASE-04: probe-spec baseline', (t) => {
  baseline(t, assert, 'lib/verify/probe-spec.mjs', { flags: ['--preset', '--width', '--height', '--size', '--fps', '--duration-ms', '--tolerance-frames', '--no-audio', '--json'], badArgs: [[], ['nope.mp4'], [cuts, '--size', 'big'], [path.join(dir)], [cuts, '--preset', 'vhs']] });
});

test('probe-spec --preset youtube: catches an open GOP, a wrong GOP length, 3 B-frames and edit lists (not AC-bound; AC-W2V-12 runs it on real takes)', () => {
  // 1920x1080 @ 30, AAC 48 kHz stereo: right size, wrong youtube encode
  const bad = path.join(dir, 'open-gop.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=1920x1080:r=30:d=3', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '3',
    '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-b:v', '8000k', '-maxrate', '12000k', '-bufsize', '16000k',
    '-x264-params', 'open-gop=1:keyint=20:min-keyint=20:scenecut=0:bframes=3:b-adapt=0', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', bad]);
  assert.equal(r.status, 0, r.stderr?.toString());
  const j = JSON.parse(run('lib/verify/probe-spec.mjs', [bad, '--preset', 'youtube', '--json']).stdout);
  const failed = j.checks.filter((c) => !c.ok).map((c) => c.name);
  for (const n of ['[youtube] closed GOP', '[youtube] 2 consecutive B-frames', '[youtube] no edit lists']) assert.ok(failed.includes(n), `${n}: ${failed}`);
  assert.ok(failed.some((n) => /GOP length = 15/.test(n)), `GOP length: ${failed}`);
  for (const n of ['width', 'height', 'fps', '[youtube] encoder rate control (x264 SEI)', '[youtube] CABAC (x264 SEI)']) assert.ok(!failed.includes(n), `${n} passes`);
  // --size/--fps override the preset's capture values
  assert.ok(JSON.parse(run('lib/verify/probe-spec.mjs', [bad, '--preset', 'youtube', '--size', '1280x720', '--json']).stdout).checks.some((c) => c.name === 'width' && !c.ok && c.expected === '1280'));
});

test('AC-BASE-05: check-cuts baseline', (t) => {
  baseline(t, assert, 'lib/verify/check-cuts.mjs', { flags: ['--min-silence-ms', '--cuts', '--scene-threshold', '--noise-db', '--json'], badArgs: [[], ['nope.mp4'], [cuts, '--cuts', 'a,b'], [cuts, '--min-silence-ms', 'x']] });
});

test('check-cuts: edge margin, negative --noise-db, bad threshold, out-of-range cut (not AC-bound)', () => {
  // silence runs 0–2000 ms; a cut at 1950 ms sits 50 ms before the tone starts
  assert.equal(run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '1950']).code, 1, 'cut 50 ms before sound fails the 100 ms edge');
  assert.equal(run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '1950', '--edge-ms', '0']).code, 0);
  assert.equal(run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '1000', '--noise-db', '-50']).code, 0, 'negative number accepted');
  const bad = run('lib/verify/check-cuts.mjs', [cuts, '--scene-threshold', '7']);
  assert.equal(bad.code, 2); assert.match(bad.stderr, /between 0 and 1/);
  const late = run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '9000']);
  assert.equal(late.code, 2); assert.match(late.stderr, /past the end/);
  const none = run('lib/verify/check-cuts.mjs', [cuts, '--cuts', '', '--expect-cuts', '1']);
  assert.equal(none.code, 1); assert.match(none.stdout, /no cuts found/);
});
