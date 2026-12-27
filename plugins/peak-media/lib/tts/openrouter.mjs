// OpenRouter text-to-speech: POST https://openrouter.ai/api/v1/audio/speech
// Request (JSON): {model, input, voice, response_format:'pcm', instructions?, provider:{zdr:true}}.
// Response: raw s16le PCM bytes (Content-Type audio/pcm); errors are JSON {error:{code,message}}.
// Source: https://openrouter.ai/docs/api/api-reference/tts/create-speech and
// https://openrouter.ai/docs/features/multimodal/tts (checked 2026-11-08).
import { CliError } from '../cli.mjs';
import { post, requireKey as requireOpenRouterKey, responseError } from '../openrouter.mjs';
import { MODELS, apiVoice } from './voices.mjs';

export const ENDPOINT = 'https://openrouter.ai/api/v1/audio/speech';

/** The JSON body for one clip. Every request opts out of retention (DEC-04). */
export function requestBody({ model, voice, style, text }) {
  const body = { model, input: text, voice: apiVoice(model, voice), response_format: 'pcm', provider: { zdr: true } };
  // `instructions` carries the style; only Gemini reads it (DEC-03).
  if (style && MODELS[model]?.family === 'gemini') body.instructions = style;
  return body;
}

/** Gemini's only ZDR endpoint needs an account setting, so its 404 says which one. */
function hint(status, msg, model) {
  if (status !== 404 || MODELS[model]?.family !== 'gemini') return undefined;
  return `no zero-data-retention endpoint for ${model} (404: ${msg}) — enable "Allow Safety Retention" in OpenRouter privacy settings, or use --tts-model microsoft/mai-voice-2.1-flash`;
}

/** Synthesize one clip; returns {pcm: Buffer, sampleRate}. */
export async function synthesize({ model, voice, style, text, apiKey, fetchImpl, debug, env = process.env }) {
  const res = await post({ url: ENDPOINT, body: requestBody({ model, voice, style, text }), apiKey, fetchImpl, debug });
  const { type, buf } = res;
  if (!res.ok || /json|text\//i.test(type)) {
    throw responseError(res, { apiKey, label: 'TTS', offline: '--tts-model fake/tone', hint: (status, msg) => hint(status, msg, model) });
  }
  if (buf.length < 2) throw new CliError(`OpenRouter returned no audio for ${model}/${voice}`);
  // Rate: explicit override, else what the response declares (audio/pcm;rate=24000), else the model table.
  const override = Number(env.PEAK_MEDIA_TTS_PCM_RATE);
  const declared = Number(/rate=(\d+)/i.exec(type)?.[1]);
  const sampleRate = Number.isFinite(override) && override > 0 ? override : declared > 0 ? declared : MODELS[model].sampleRate;
  return { pcm: buf, sampleRate };
}

export const requireKey = (env = process.env) =>
  requireOpenRouterKey(env, { what: 'narration', otherwise: 'run without narration (offline tests: --tts-model fake/tone)' });
