// Fake OpenRouter /images transport for evals — no network.
// In-process: pass makeFakeFetch() as fetchImpl. As a preload (`node --import <this>`, after
// no-network.mjs) it replaces globalThis.fetch and appends each request as a JSON line to
// $PEAK_MEDIA_FAKE_IMAGES_LOG.
import { appendFileSync } from 'node:fs';
import { fakeImage } from '../../../lib/image/fake.mjs';

/** A successful body in the shape of the live trials, image_edit_details included. */
export function okBody({ image, mediaType, cost = 0.058 }) {
  return { created: 1, data: [{ b64_json: image.toString('base64'), media_type: mediaType, image_edit_details: [{ type: 'thought', data: 'EDITDETAILS'.repeat(50) }] }], usage: { cost } };
}

/**
 * fetch-compatible function; `calls` collects {url, headers, body}. `reply(call, n)` may return
 * {status, json | text, headers} to override the default: a PNG sized for the request.
 */
export function makeFakeFetch({ calls = [], reply, onRequest } = {}) {
  const f = async (url, init = {}) => {
    const call = { url: String(url), headers: init.headers, body: JSON.parse(init.body) };
    calls.push(call);
    onRequest?.(call);
    const r = reply?.(call, calls.length) ?? {
      json: okBody({ image: fakeImage({ key: '40c080', aspect: call.body.aspect_ratio, resolution: '1K', transparent: call.body.background === 'transparent' }), mediaType: 'image/png' }),
    };
    return new Response(r.text ?? JSON.stringify(r.json), { status: r.status ?? 200, headers: { 'content-type': 'application/json', ...r.headers } });
  };
  f.calls = calls;
  return f;
}

if (process.env.PEAK_MEDIA_FAKE_IMAGES_LOG) {
  const log = process.env.PEAK_MEDIA_FAKE_IMAGES_LOG;
  globalThis.fetch = makeFakeFetch({ onRequest: (c) => appendFileSync(log, `${JSON.stringify(c)}\n`) });
}
