// What every OpenRouter caller shares: key lookup, redaction, debug log, the POST and error messages.
// Each caller keeps its own request body, response parsing and model table (speech: lib/tts/openrouter.mjs).
import { CliError, EXIT } from './cli.mjs';

// DEC-30: PEAK_MEDIA_OPENROUTER_API_KEY first, then the legacy TTS_OPENROUTER_API_KEY.
export const KEY_ENV = 'PEAK_MEDIA_OPENROUTER_API_KEY';
export const LEGACY_KEY_ENV = 'TTS_OPENROUTER_API_KEY';

/** The key, or undefined when neither variable is set. */
export const findKey = (env = process.env) => env[KEY_ENV] || env[LEGACY_KEY_ENV] || undefined;

/** The key, or a one-line exit-3 error: `what` needs it, `otherwise` is what to do without one. */
export function requireKey(env, { what, otherwise }) {
  const key = findKey(env);
  if (!key) throw new CliError(`${what} needs ${KEY_ENV} — export ${KEY_ENV}=<your OpenRouter key>, or ${otherwise}`, EXIT.MISSING_PREREQ);
  return key;
}

export const redact = (s, key) => (key ? String(s).split(key).join('***REDACTED***') : String(s));

/** One debug line, key redacted. `debug` is true (stderr) or a function(line). */
function debugLog(debug, obj, key) {
  if (!debug) return;
  const line = `[debug-requests] ${redact(JSON.stringify(obj), key)}`;
  if (typeof debug === 'function') debug(line);
  else process.stderr.write(`${line}\n`);
}

/**
 * POST a JSON body. Returns {ok, status, type, retryAfter, buf} for any HTTP status; throws only when
 * the request itself fails. `logBody` is what the debug log shows when the body is too big to print.
 */
export async function post({ url, body, logBody = body, apiKey, fetchImpl = globalThis.fetch, debug = false, timeoutMs = 120000 }) {
  const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
  debugLog(debug, { request: { method: 'POST', url, headers, body: logBody } }, apiKey);
  let res, buf;
  try {
    res = await fetchImpl(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
    buf = Buffer.from(await res.arrayBuffer());
  } catch (e) {
    throw new CliError(`OpenRouter request failed: ${redact(e?.cause?.message ?? e?.message ?? e, apiKey)}`);
  }
  const type = res.headers?.get?.('content-type') ?? '';
  debugLog(debug, { response: { status: res.status, contentType: type, bytes: buf.length, generationId: res.headers?.get?.('x-generation-id') ?? null } }, apiKey);
  return { ok: res.ok, status: res.status, type, retryAfter: res.headers?.get?.('retry-after') ?? null, buf };
}

/**
 * The one-line error for a failed response from post(). `label` names the service ("TTS"), `offline` is
 * the flag that avoids OpenRouter, `hint(status, message)` may return a caller's own line instead, and
 * `message` replaces the text read from the body when the caller has parsed it already.
 */
export function responseError({ status, buf }, { apiKey, label, offline, hint, message }) {
  let msg = message;
  if (msg === undefined) {
    msg = buf.toString('utf8').slice(0, 300);
    try { msg = JSON.parse(msg).error?.message ?? msg; } catch { /* not JSON */ }
  }
  msg = msg.replace(/\s+/g, ' ').trim();
  let line = hint?.(status, msg);
  if (!line && status === 401) line = `OpenRouter rejected the API key (401) — check ${KEY_ENV} at https://openrouter.ai/settings/keys`;
  if (!line && status === 402) line = `OpenRouter says the account is out of credit (402) — add credit or use ${offline}`;
  line ??= `OpenRouter ${label} failed (${status}): ${msg}`;
  return new CliError(redact(line, apiKey));
}
