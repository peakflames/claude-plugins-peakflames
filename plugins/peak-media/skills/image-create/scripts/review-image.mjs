#!/usr/bin/env node
// review-image — what a reviewer needs to judge one image: full-size tiles, the image at thumbnail
// size, a cutout on light and dark, and for an edit, where the picture changed. No network.
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { runCli, EXIT, isMain, usageError } from '../../../lib/cli.mjs';
import { ffmpeg, requireFfmpeg } from '../../../lib/ffmpeg.mjs';
import { measure } from '../../../lib/image/media.mjs';

const THUMB_WIDTH = 168; // about what YouTube shows beside a playing video
const TILE = 1000;
const CELL = 40; // grid cells across the longer side when comparing
const CHANGED = 30; // a pixel counts as changed above this difference (0-255); an edit redraws the rest a little
const CELL_SHARE = 0.08;

export const spec = {
  name: 'review-image',
  summary: 'full-size tiles, a thumbnail-size view and a before/after comparison of one image',
  usage: 'review-image <image> [--before <image>] [--out-dir dir] [--json]',
  description: `
Writes to <image folder>/review/: <name>-tile-<row>-<column>.png at full size, <name>-small.png
(${THUMB_WIDTH} px wide) and, for a transparent image, <name>-on-light.png and <name>-on-dark.png.
With --before it also says how much changed and where, and writes <name>-before-after.png: the
changed area of both images side by side. Pass images of the same shape.`,
  options: {
    before: { type: 'string', arg: 'image', desc: 'The image this one was edited from' },
    'out-dir': { type: 'string', arg: 'dir', desc: 'Where the review images go (default: review/ beside the image)' },
    json: { type: 'boolean', desc: 'Print the paths and the comparison as JSON' },
  },
  positionals: { min: 1, max: 1 },
  examples: ['review-image images/hero/a.jpg', 'review-image images/hero/a-fix.jpg --before images/hero/a.jpg'],
};

const still = ['-frames:v', '1', '-update', '1'];

/** `src` on a plain background, so clear pixels and their edges can be seen. */
function flatten(src, dest, { width, height }, color) {
  ffmpeg(['-y', '-f', 'lavfi', '-i', `color=c=${color}:s=${width}x${height}`, '-i', src, '-filter_complex', '[0][1]overlay=format=rgb,format=rgb24', ...still, dest], { what: 'flattening the image' });
}

/** Where two images differ: {changedShare, box} with box as fractions of the frame, null when nothing visibly changed. */
export function compare(before, after, { width, height }, work) {
  const raw = path.join(work, `diff-${process.pid}.gray`);
  try {
    // the largest difference of the three colours, so a change of hue at the same brightness counts
    ffmpeg(['-y', '-i', before, '-i', after, '-filter_complex',
      `[0]scale=${width}:${height}:flags=lanczos,format=gbrp[a];[1]format=gbrp[b];[a][b]blend=all_mode=difference,format=gbrp`,
      '-frames:v', '1', '-f', 'rawvideo', raw], { what: 'comparing the images' });
    const d = readFileSync(raw), n = width * height;
    const cell = Math.ceil(Math.max(width, height) / CELL);
    const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
    const hits = new Uint32Array(cols * rows);
    for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
      if (Math.max(d[i], d[n + i], d[2 * n + i]) > CHANGED) hits[Math.floor(y / cell) * cols + Math.floor(x / cell)]++;
    }
    let count = 0, x0 = cols, y0 = rows, x1 = -1, y1 = -1;
    hits.forEach((h, i) => {
      if (h < CELL_SHARE * cell * cell) return;
      const x = i % cols, y = Math.floor(i / cols);
      count++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    });
    const at = (v, max) => Math.min(1, (v * cell) / max);
    return { changedShare: count / hits.length, box: count ? { left: at(x0, width), top: at(y0, height), right: at(x1 + 1, width), bottom: at(y1 + 1, height) } : null };
  } finally { rmSync(raw, { force: true }); }
}

/** The changed area of both images, with some surroundings, side by side. */
function sideBySide(before, after, dest, { width, height }, box) {
  const pad = 0.04;
  const x = Math.floor(Math.max(0, box.left - pad) * width), y = Math.floor(Math.max(0, box.top - pad) * height);
  const w = Math.ceil(Math.min(1, box.right + pad) * width) - x, h = Math.ceil(Math.min(1, box.bottom + pad) * height) - y;
  const cut = `crop=${w}:${h}:${x}:${y},scale='min(${TILE},iw)':-2,format=rgb24`;
  ffmpeg(['-y', '-i', before, '-i', after, '-filter_complex', `[0]scale=${width}:${height}:flags=lanczos,${cut},pad=iw+16:ih:0:0:white[a];[1]${cut}[b];[a][b]hstack`, ...still, dest], { what: 'placing the images side by side' });
}

const pct = (n) => `${Math.round(n * 100)}%`;
const shown = (f) => { const rel = path.relative(process.cwd(), f); return rel && !rel.startsWith('..') ? rel : f; };

export function main({ values: v, positionals: [image] }, { stdout = process.stdout } = {}) {
  for (const f of [image, v.before]) if (f !== undefined && !existsSync(f)) throw usageError(`image not found: ${f}`);
  requireFfmpeg();
  const src = path.resolve(image);
  const dir = path.resolve(v['out-dir'] ?? path.join(path.dirname(src), 'review'));
  mkdirSync(dir, { recursive: true });
  const name = path.basename(src, path.extname(src));
  const file = (suffix) => path.join(dir, `${name}-${suffix}.png`);
  const size = measure(src);
  const out = { image: src, width: size.width, height: size.height, transparent: size.alpha, tiles: [], small: file('small') };

  let view = src;
  if (size.alpha) {
    out.onLight = file('on-light'); out.onDark = file('on-dark');
    flatten(src, out.onLight, size, 'white');
    flatten(src, out.onDark, size, '0x202020');
    view = out.onDark;
  }
  const cols = Math.min(4, Math.ceil(size.width / TILE)), rows = Math.min(4, Math.ceil(size.height / TILE));
  const w = Math.floor(size.width / cols), h = Math.floor(size.height / rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const tile = file(`tile-${r + 1}-${c + 1}`);
    ffmpeg(['-y', '-i', view, '-vf', `format=rgb24,crop=${w}:${h}:${c * w}:${r * h}`, ...still, tile], { what: 'cutting a tile' });
    out.tiles.push(tile);
  }
  ffmpeg(['-y', '-i', view, '-vf', `scale=${THUMB_WIDTH}:-2:flags=lanczos,format=rgb24`, ...still, out.small], { what: 'making the small view' });

  if (v.before !== undefined) {
    const was = measure(path.resolve(v.before));
    if (Math.abs(was.width / was.height - size.width / size.height) > 0.02) throw usageError(`--before is ${was.width}x${was.height} and the image is ${size.width}x${size.height}: not the same shape`);
    let old = path.resolve(v.before);
    if (was.alpha) { old = file('before-on-dark'); flatten(path.resolve(v.before), old, was, '0x202020'); }
    out.comparison = compare(old, view, size, dir);
    if (out.comparison.box) { out.comparison.sideBySide = file('before-after'); sideBySide(old, view, out.comparison.sideBySide, size, out.comparison.box); }
  }
  if (v.json) { stdout.write(`${JSON.stringify(out, null, 2)}\n`); return EXIT.OK; }
  stdout.write(`${shown(src)}  ${size.width}x${size.height}${size.alpha ? ', transparent' : ''}\n`);
  for (const f of [...out.tiles, out.small, out.onLight, out.onDark].filter(Boolean)) stdout.write(`  ${shown(f)}\n`);
  if (out.comparison) {
    const { changedShare, box, sideBySide: s } = out.comparison;
    stdout.write(box
      ? `changed: ${changedShare < 0.01 ? 'under 1%' : pct(changedShare)} of the picture, within ${pct(box.left)}-${pct(box.right)} from the left and ${pct(box.top)}-${pct(box.bottom)} from the top\n  ${shown(s)}\n`
      : 'changed: nothing visible — the edit did not happen\n');
  }
  return EXIT.OK;
}

if (isMain(import.meta.url)) {
  await runCli(spec, main);
}
