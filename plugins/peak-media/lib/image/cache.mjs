// Image cache: ~/.cache/peak-media/images/ (PEAK_MEDIA_IMAGE_CACHE overrides; tests must set it).
// Holds the image as the model returned it plus <key>.json with how it was made, so a repeat run is
// free and a different preset size doesn't pay again.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { store } from '../tts/cache.mjs';
import { EXTENSIONS } from './media.mjs';

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

export function defaultCacheDir(env = process.env) {
  return env.PEAK_MEDIA_IMAGE_CACHE || path.join(os.homedir(), '.cache', 'peak-media', 'images');
}

/** Everything that decides the picture. Zero data retention isn't part of it: a cached image sends nothing. */
export function cacheKey({ model, prompt, aspect, resolution, transparent, refs = [], variant = 1 }) {
  return sha256(JSON.stringify([1, model, prompt, aspect, resolution, !!transparent, refs.map((r) => r.sha256), variant]));
}

/** {path, meta} or null. */
export function lookup(dir, key) {
  const metaFile = path.join(dir, `${key}.json`);
  if (!existsSync(metaFile)) return null;
  let meta;
  try { meta = JSON.parse(readFileSync(metaFile, 'utf8')); } catch { return null; }
  const file = path.join(dir, `${key}.${EXTENSIONS[meta.mediaType]}`);
  return existsSync(file) ? { path: file, meta } : null;
}

/** The image first, then its record: a record without an image never exists. */
export function save(dir, key, buf, meta) {
  const file = store(dir, `${key}.${EXTENSIONS[meta.mediaType]}`, buf);
  store(dir, `${key}.json`, `${JSON.stringify(meta, null, 2)}\n`);
  return { path: file, meta };
}
