#!/usr/bin/env node
// generate-image — a prompt (and reference images) -> image files, each with a <image>.json sidecar.
// Any skill can call it: flags in, one JSON result out (--json). No video project needed.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { runCli, EXIT, isMain, usageError } from '../../../lib/cli.mjs';
import { requireFfmpeg } from '../../../lib/ffmpeg.mjs';
import {
  planImages, createImages, describeEstimate, usd, DEFAULT_MODEL, DEFAULT_ASPECT, DEFAULT_RESOLUTION, DEFAULT_MAX_COST, MAX_VARIANTS, PRESETS,
} from '../../../lib/image/index.mjs';

const presetLine = ([name, p]) => `  ${name.padEnd(18)} ${p.aspect.padEnd(5)} ${p.size ? p.size.join('x') : 'size as made'}${p.resolution ? `, made at ${p.resolution}` : ''}${p.transparent ? ', transparent' : ''}`;

export const spec = {
  name: 'generate-image',
  summary: 'make or edit still images from a prompt',
  usage: 'generate-image (--prompt "..." | --prompt-file f) [--ref image]... [--preset name] [--out path] [options]',
  description: `
Writes <out>.jpg or .png (the model decides which) and a <image>.json sidecar with the prompt, model,
settings, reference hashes, cost and date. Several --variants are written as <out>-1, <out>-2, ...
To edit an image, pass it as --ref with the same --preset or --aspect and say what to change. Use the
"original" path from --json: it is the image before the preset cropped and scaled it.

Needs PEAK_MEDIA_OPENROUTER_API_KEY unless --model fake/image. Every request asks for zero data
retention; --allow-retention turns that off for this run. Images are cached in
~/.cache/peak-media/images/ (PEAK_MEDIA_IMAGE_CACHE overrides), so repeating a command is free.

Presets (aspect, finished size):
${Object.entries(PRESETS).map(presetLine).join('\n')}`,
  options: {
    prompt: { type: 'string', arg: 'text', desc: 'What to make' },
    'prompt-file': { type: 'string', arg: 'file', desc: 'Read the prompt from a file instead' },
    ref: { type: 'string', arg: 'image', multiple: true, desc: 'Reference image (JPEG, PNG or WebP), uploaded with the prompt; repeat for more, in order' },
    preset: { type: 'string', arg: 'name', desc: 'Aspect and finished size for a purpose (listed above)' },
    aspect: { type: 'string', arg: 'w:h', desc: `Aspect ratio, instead of the preset's (default: ${DEFAULT_ASPECT})` },
    resolution: { type: 'string', arg: 'tier', desc: `1K, 2K, 4K or 8K (default: the preset's, else ${DEFAULT_RESOLUTION})` },
    transparent: { type: 'boolean', desc: 'Transparent background (PNG)' },
    variants: { type: 'number', default: 1, desc: `Different images from the same prompt, 1 to ${MAX_VARIANTS}` },
    model: { type: 'string', arg: 'id', default: DEFAULT_MODEL, desc: 'Image model (fake/image for offline placeholders)' },
    'allow-retention': { type: 'boolean', desc: 'Let the provider keep the request (default: zero data retention)' },
    out: { type: 'string', arg: 'path', default: 'image', desc: 'Where to write, without the extension' },
    overwrite: { type: 'boolean', desc: 'Replace a different image already at --out' },
    'max-cost': { type: 'number', arg: 'usd', default: DEFAULT_MAX_COST, desc: 'Stop before any request if the estimate, with one fix per image, is above this' },
    'dry-run': { type: 'boolean', desc: 'Print the cost estimate and stop' },
    json: { type: 'boolean', desc: 'Print one JSON result on stdout' },
    'debug-requests': { type: 'boolean', desc: 'Log each request/response to stderr (key and image bytes left out)' },
  },
  positionals: { max: 0 },
  examples: [
    'generate-image --preset article-lead --prompt-file hero.txt --out images/hero',
    'generate-image --ref images/hero.jpg --preset article-lead --prompt "Change only the lamp: switch it off. Keep everything else unchanged." --out images/hero-edit',
  ],
};

function readPrompt(v) {
  if (v.prompt !== undefined && v['prompt-file'] !== undefined) throw usageError('pass --prompt or --prompt-file, not both');
  if (v['prompt-file'] === undefined) return v.prompt;
  if (!existsSync(v['prompt-file'])) throw usageError(`--prompt-file not found: ${v['prompt-file']}`);
  return readFileSync(v['prompt-file'], 'utf8');
}

const shown = (f) => { const rel = path.relative(process.cwd(), f); return rel && !rel.startsWith('..') ? rel : f; };

export async function main({ values: v }, { fetchImpl, env = process.env, stdout = process.stdout, stderr = process.stderr } = {}) {
  const plan = planImages({
    prompt: readPrompt(v), preset: v.preset, aspect: v.aspect, resolution: v.resolution, transparent: v.transparent,
    refs: v.ref, variants: v.variants, model: v.model, retention: v['allow-retention'], out: v.out, overwrite: v.overwrite,
    maxCost: v['max-cost'], env,
  });
  const about = { model: plan.model, preset: plan.preset, settings: plan.settings, estimate: plan.estimate };
  if (v['dry-run']) {
    stdout.write(v.json ? `${JSON.stringify({ ...about, dryRun: true }, null, 2)}\n` : `${describeEstimate(plan.estimate)}\n`);
    return EXIT.OK;
  }
  requireFfmpeg();
  if (plan.estimate.maxUsd <= plan.maxCost) stderr.write(`generate-image: ${describeEstimate(plan.estimate)}\n`);
  const r = await createImages(plan, { fetchImpl, debug: v['debug-requests'], env });
  for (const n of r.notes) stderr.write(`generate-image: note: ${n}\n`);
  for (const f of r.failed) stderr.write(`generate-image: ${plan.items.length > 1 ? `image ${f.variant}: ` : ''}${f.message}\n`);
  if (v.json) {
    stdout.write(`${JSON.stringify({ ...about, costUsd: r.costUsd, images: r.images, failed: r.failed.map(({ variant, message }) => ({ variant, message })), notes: r.notes }, null, 2)}\n`);
  } else {
    for (const i of r.images) stdout.write(`${shown(i.path)}  ${i.width}x${i.height}  ${i.cached ? 'cached' : i.costUsd === null ? 'cost unknown' : `$${i.costUsd.toFixed(3)}`}\n`);
    stdout.write(`${r.images.length} of ${plan.items.length} image${plan.items.length === 1 ? '' : 's'} · spent ${usd(r.costUsd)}${plan.retention ? ' · zero data retention OFF' : ''}\n`);
  }
  return r.failed[0]?.code ?? EXIT.OK;
}

if (isMain(import.meta.url)) {
  await runCli(spec, main);
}
