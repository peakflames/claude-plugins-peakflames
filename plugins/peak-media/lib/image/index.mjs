// peak-media image layer — the API generate-image and other skills' scripts build on.
//   planImages    validate everything, read references, look in the cache and price the rest (no network)
//   createImages  make what the plan is missing, then write each image and its <image>.json sidecar
import { existsSync, readFileSync, renameSync, mkdirSync, rmSync, statSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { CliError, EXIT, usageError } from '../cli.mjs';
import { requireKey as requireOpenRouterKey } from '../openrouter.mjs';
import { store } from '../tts/cache.mjs';
import { cacheKey, defaultCacheDir, lookup, save, sha256 } from './cache.mjs';
import { fakeImage } from './fake.mjs';
import { EXTENSIONS, measure, resize, sniff } from './media.mjs';
import { DEFAULT_ASPECT, DEFAULT_MODEL, DEFAULT_RESOLUTION, MODELS, PRESETS } from './models.mjs';
import { generate } from './openrouter.mjs';

export { DEFAULT_MODEL, DEFAULT_ASPECT, DEFAULT_RESOLUTION, MODELS, PRESETS, defaultCacheDir };

export const DEFAULT_MAX_COST = 1;
export const MAX_VARIANTS = 10;
const AT_ONCE = 4;
export const usd = (n) => `$${n.toFixed(2)}`;
const round = (n) => Math.round(n * 10000) / 10000;

function readRef(file) {
  if (!existsSync(file) || !statSync(file).isFile()) throw usageError(`--ref not found: ${file}`);
  const buf = readFileSync(file);
  const mediaType = sniff(buf);
  if (!mediaType) throw usageError(`--ref ${file} is not a JPEG, PNG or WebP image — convert it first`);
  return { name: path.basename(file), buf, mediaType, sha256: sha256(buf) };
}

const oneOf = (flag, value, list, model) => {
  if (!list.includes(value)) throw usageError(`${flag} '${value}' is not one ${model} makes — use one of ${list.join(', ')}`);
};

/** Is the file at `dest` exactly what this run would write? Then writing it again loses nothing. */
function isOurs(dest, key, size) {
  try {
    const side = JSON.parse(readFileSync(`${dest}.json`, 'utf8'));
    return side.key === key && JSON.stringify(side.finishedSize) === JSON.stringify(size) && side.sha256 === sha256(readFileSync(dest));
  } catch { return false; }
}

/**
 * Check a request without spending anything. `out` is the image path without its extension (an image
 * extension is dropped: the real one follows what the model returns). An explicit `aspect` other than
 * the preset's drops the preset's finished size. Returns the plan createImages() runs; its
 * estimate.maxUsd includes one fix per new image (DEC-58).
 */
export function planImages({
  prompt, preset, aspect, resolution, transparent, refs = [], variants = 1, model = DEFAULT_MODEL, retention = false,
  out = 'image', overwrite = false, maxCost = DEFAULT_MAX_COST, cacheDir, env = process.env,
}) {
  const m = MODELS[model];
  if (!Object.hasOwn(MODELS, model)) throw usageError(`unknown --model '${model}' — use one of ${Object.keys(MODELS).join(', ')}`);
  const p = preset === undefined ? {} : PRESETS[preset];
  if (preset !== undefined && !Object.hasOwn(PRESETS, preset)) throw usageError(`unknown --preset '${preset}' — use one of ${Object.keys(PRESETS).join(', ')}`);
  const text = String(prompt ?? '').trim();
  if (!text) throw usageError('the prompt is empty — pass --prompt "..." or --prompt-file <file>');
  const settings = {
    aspect: aspect ?? p.aspect ?? DEFAULT_ASPECT,
    resolution: resolution ?? p.resolution ?? DEFAULT_RESOLUTION,
    transparent: transparent ?? p.transparent ?? false,
  };
  oneOf('--aspect', settings.aspect, m.aspects, model);
  oneOf('--resolution', settings.resolution, Object.keys(m.usd), model);
  if (!Number.isInteger(variants) || variants < 1 || variants > MAX_VARIANTS) throw usageError(`--variants must be a whole number from 1 to ${MAX_VARIANTS}, got ${variants}`);
  if (!(maxCost >= 0)) throw usageError(`--max-cost must be 0 or more, got ${maxCost}`);
  if (refs.length > m.maxRefs) throw usageError(`${refs.length} --ref images is more than ${model} takes (${m.maxRefs})`);
  const references = refs.map(readRef);
  const size = p.size && settings.aspect === p.aspect ? p.size : null;

  const base = path.resolve(out).replace(/\.(jpe?g|png|webp)$/i, '');
  if (/[\\/]$/.test(out) || !path.basename(base)) throw usageError(`--out '${out}' has no file name — e.g. --out images/hero`);
  const dir = cacheDir ?? defaultCacheDir(env);
  const items = [];
  for (let variant = 1; variant <= variants; variant++) {
    const key = cacheKey({ model, prompt: text, ...settings, refs: references, variant });
    const stem = variants === 1 ? base : `${base}-${variant}`;
    for (const ext of Object.values(EXTENSIONS)) {
      const dest = `${stem}.${ext}`;
      if (!overwrite && existsSync(dest) && !isOurs(dest, key, size)) throw new CliError(`${dest} already exists and is a different image — choose another --out, or pass --overwrite`);
    }
    items.push({ variant, key, stem, hit: lookup(dir, key) });
  }
  const missing = items.filter((i) => !i.hit).length;
  const each = m.usd[settings.resolution];
  const estimate = { newImages: missing, perImageUsd: each, usd: round(missing * each), maxUsd: round(missing * each * 2) };
  return { model, family: m.family, preset: preset ?? null, prompt: text, settings, references, size, retention, dir, items, estimate, maxCost };
}

/** "2 new images at about $0.07 = $0.14, up to $0.28 with one fix each". */
export function describeEstimate({ newImages: n, perImageUsd, usd: total, maxUsd }) {
  if (!n) return 'nothing to make: every image is in the cache ($0.00)';
  return `${n} new image${n === 1 ? '' : 's'} at about ${usd(perImageUsd)} = ${usd(total)}, up to ${usd(maxUsd)} with one fix each`;
}

/** Put one cached image where it was asked for, cropped to the finished size, with its sidecar. */
function deliver(plan, item, { path: src, meta }) {
  const dest = `${item.stem}.${EXTENSIONS[meta.mediaType]}`;
  mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${item.stem}.${process.pid}.tmp.${EXTENSIONS[meta.mediaType]}`;
  const source = measure(src);
  try {
    if (plan.size) resize(src, tmp, source, plan.size);
    else copyFileSync(src, tmp);
    renameSync(tmp, dest);
  } finally { rmSync(tmp, { force: true }); }
  const { width, height } = plan.size ? measure(dest) : source;
  const sidecar = {
    ...meta, preset: plan.preset, finishedSize: plan.size, width, height,
    source: { width: source.width, height: source.height }, sha256: sha256(readFileSync(dest)),
  };
  store(path.dirname(dest), `${path.basename(dest)}.json`, `${JSON.stringify(sidecar, null, 2)}\n`);
  const notes = [];
  if (plan.settings.transparent && !source.alpha) notes.push(`${path.basename(dest)} was asked for with a transparent background but has none`);
  if (plan.size && (width < plan.size[0] || height < plan.size[1])) notes.push(`${path.basename(dest)} is ${width}x${height}, smaller than the preset's ${plan.size.join('x')} — use a higher --resolution`);
  return { result: { variant: item.variant, path: dest, sidecar: `${dest}.json`, original: src, width, height, mediaType: meta.mediaType, costUsd: meta.costUsd, cached: !!item.hit, zeroDataRetention: meta.zeroDataRetention }, notes };
}

/**
 * Run a plan. Throws before any request when the estimate is over the limit or the key is missing.
 * Each image is cached as soon as it arrives, so a failure never loses a paid one. After a failure no
 * further request starts. Returns {images, failed: [{variant, message, code}], costUsd, notes}.
 */
export async function createImages(plan, { fetchImpl, debug = false, env = process.env } = {}) {
  const { estimate, maxCost, model, settings, retention } = plan;
  if (estimate.maxUsd > maxCost) throw new CliError(`${describeEstimate(estimate)}: over --max-cost ${maxCost.toFixed(2)} — make fewer or smaller images, or raise --max-cost once the user agrees`);
  const todo = plan.items.filter((i) => !i.hit);
  const fake = plan.family === 'fake';
  const apiKey = todo.length && !fake ? requireOpenRouterKey(env, { what: 'image generation', otherwise: 'use --model fake/image for a placeholder' }) : null;
  const made = new Map(plan.items.filter((i) => i.hit).map((i) => [i.variant, i.hit]));
  const failed = [];
  const fail = (item, e) => {
    const known = e instanceof CliError;
    failed.push({ variant: item.variant, message: known ? e.message : `unexpected error: ${e?.message ?? e}`, code: known ? e.code : EXIT.UNEXPECTED });
  };
  const queue = [...todo];
  const worker = async () => {
    while (queue.length && !failed.length) {
      const item = queue.shift();
      try {
        const r = fake
          ? { buf: fakeImage({ key: item.key, ...settings }), mediaType: 'image/png', costUsd: 0 }
          : await generate({ model, prompt: plan.prompt, ...settings, refs: plan.references, retention, apiKey, fetchImpl, debug });
        made.set(item.variant, save(plan.dir, item.key, r.buf, {
          schemaVersion: 1, generatedBy: 'peak-media image-create', createdAt: new Date().toISOString(), key: item.key,
          model, prompt: plan.prompt, settings, variant: item.variant,
          references: plan.references.map(({ name, sha256: hash, mediaType }) => ({ name, sha256: hash, mediaType })),
          zeroDataRetention: fake ? null : !retention, costUsd: r.costUsd, mediaType: r.mediaType,
        }));
      } catch (e) { fail(item, e); }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  for (const item of queue) failed.push({ variant: item.variant, message: 'not started, because another image failed', code: EXIT.FAIL });

  const images = [], notes = [];
  for (const item of plan.items) {
    if (!made.has(item.variant)) continue;
    try {
      const d = deliver(plan, item, made.get(item.variant));
      images.push(d.result);
      notes.push(...d.notes);
    } catch (e) { fail(item, e); }
  }
  const paid = todo.filter((i) => made.has(i.variant)).map((i) => made.get(i.variant).meta.costUsd);
  if (paid.includes(null)) notes.push('OpenRouter gave no cost for some images, so the total is too low');
  return { images, failed: failed.sort((a, b) => a.variant - b.variant), costUsd: round(paid.reduce((s, c) => s + (c ?? 0), 0)), notes };
}
