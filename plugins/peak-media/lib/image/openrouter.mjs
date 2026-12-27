// OpenRouter image generation: POST https://openrouter.ai/api/v1/images
// Request (JSON): {model, prompt, aspect_ratio, resolution, background?, input_references?, provider?}.
// Response: {data:[{b64_json, media_type, image_edit_details?}], usage:{cost}}. image_edit_details is
// megabytes of base64 and isn't kept. Errors are {error:{code,message,metadata?}}, or for an invalid value
// {success:false, error:{name:'ZodError', message:'<JSON text>'}}.
// Source: https://openrouter.ai/docs/features/multimodal/image-generation (checked 2026-12-26) and the
// trials in docs/decisions.md, "Run-time findings".
import { CliError } from '../cli.mjs';
import { post, redact, responseError } from '../openrouter.mjs';
import { EXTENSIONS, sniff } from './media.mjs';

export const ENDPOINT = 'https://openrouter.ai/api/v1/images';
const TIMEOUT_MS = 300000; // the slowest 2K trial image took 51 s; 4K and 8K weren't timed

/** The JSON body for one image. `refs` are {buf, mediaType}. Zero data retention unless `retention` (DEC-55). */
export function requestBody({ model, prompt, aspect, resolution, transparent, refs = [], retention = false }) {
  const body = { model, prompt, aspect_ratio: aspect, resolution };
  if (transparent) body.background = 'transparent';
  if (refs.length) body.input_references = refs.map((r) => ({ type: 'image_url', image_url: { url: `data:${r.mediaType};base64,${r.buf.toString('base64')}` } }));
  if (!retention) body.provider = { zdr: true };
  return body;
}

/** The body as logged: each reference image is replaced by its type and size. */
function loggable(body, refs) {
  if (!refs.length) return body;
  return { ...body, input_references: refs.map((r) => `<${r.mediaType}, ${r.buf.length} bytes>`) };
}

/** The readable part of an error body: its message, or a ZodError's "field: problem" list. */
function errorText(json, buf) {
  const e = json?.error;
  let text = typeof e === 'string' ? e : e?.message;
  if (e?.name === 'ZodError') {
    try { text = JSON.parse(text).map((i) => `${(i.path ?? []).join('.') || 'request'}: ${i.message}`).join('; '); } catch { /* keep the text */ }
  }
  return String(text || buf.toString('utf8') || 'no details').slice(0, 300);
}

function hint({ status, msg, limit, retryAfter, model, retention }) {
  const wait = /^\d+$/.test(retryAfter ?? '') ? `in ${retryAfter} s` : 'in a minute';
  if (status === 402 && (retryAfter || limit === 'openrouter_in_flight_budget')) return `OpenRouter is holding credit for requests still running (402) — run the same command again ${wait}`;
  if (status === 403 && limit === 'openrouter_key_limit') return 'the OpenRouter key has reached its own spending limit (403) — raise it at https://openrouter.ai/settings/keys';
  if (status === 404 && !retention) return `no zero-data-retention endpoint for ${model} (404: ${msg}) — enable "Allow Safety Retention" in OpenRouter privacy settings, or pass --allow-retention to let the provider keep the request`;
  if (status === 429 || status >= 500) return `OpenRouter couldn't make the image (${status}: ${msg}) — run the same command again ${wait}`;
  return undefined;
}

/** Make one image; returns {buf, mediaType, costUsd} (costUsd null when OpenRouter doesn't say). */
export async function generate({ model, prompt, aspect, resolution, transparent, refs = [], retention = false, apiKey, fetchImpl, debug }) {
  const body = requestBody({ model, prompt, aspect, resolution, transparent, refs, retention });
  const res = await post({ url: ENDPOINT, body, logBody: loggable(body, refs), apiKey, fetchImpl, debug, timeoutMs: TIMEOUT_MS });
  let json = null;
  try { json = JSON.parse(res.buf.toString('utf8')); } catch { /* handled below */ }
  if (!res.ok || json?.error) {
    const msg = errorText(json, res.buf);
    const limit = json?.error?.metadata?.limit_source;
    throw responseError(res, {
      apiKey, label: 'image generation', offline: '--model fake/image for a placeholder', message: msg,
      hint: (status, m) => hint({ status, msg: m, limit, retryAfter: res.retryAfter, model, retention }),
    });
  }
  const cost = json?.usage?.cost;
  const costUsd = typeof cost === 'number' ? cost : null;
  const item = json?.data?.[0];
  const buf = Buffer.from(item?.b64_json ?? '', 'base64');
  const found = sniff(buf);
  if (!found) {
    const charged = costUsd === null ? '' : `, and charged $${costUsd.toFixed(3)}`;
    if (buf.length) throw new CliError(`OpenRouter returned a file that isn't a JPEG, PNG or WebP image (${redact(item.media_type ?? 'no type', apiKey)}) for ${model}${charged} — run the same command again`);
    throw new CliError(`OpenRouter returned no image for ${model}${charged} — a content filter may have blocked it; reword the prompt and try again`);
  }
  return { buf, mediaType: EXTENSIONS[item.media_type] ? item.media_type : found, costUsd };
}
