// Image models and purpose presets (DEC-54). Limits from the model's endpoint record,
// https://openrouter.ai/google/gemini-nano-banana-3 (checked 2026-12-26); OpenRouter rejects other values.
export const DEFAULT_MODEL = 'google/gemini-nano-banana-3';
export const DEFAULT_ASPECT = '16:9';
export const DEFAULT_RESOLUTION = '2K';

const NANO_BANANA = {
  aspects: ['1:1', '1:4', '1:8', '2:3', '3:2', '3:4', '4:1', '4:3', '4:5', '5:4', '8:1', '9:16', '16:9', '21:9'],
  maxRefs: 14,
};

/** usd: the estimate for one image per resolution: the listed image price plus $0.02 for thinking and references. */
export const MODELS = {
  [DEFAULT_MODEL]: { family: 'nano-banana', ...NANO_BANANA, usd: { '1K': 0.055, '2K': 0.07, '4K': 0.135, '8K': 0.36 } },
  // offline placeholder images for tests: the same limits, no key, no cost
  'fake/image': { family: 'fake', ...NANO_BANANA, usd: { '1K': 0, '2K': 0, '4K': 0, '8K': 0 } },
};

/**
 * One preset per purpose. `size` is the finished [width, height]: the image is cropped around its
 * centre and scaled down to it, never up. Without `size` the image keeps the size the model made.
 * `resolution` is set only where the finished size needs more than the 2K default.
 */
export const PRESETS = {
  // YouTube's recommended size, https://support.google.com/youtube/answer/72431 (checked 2026-12-26; limit 50 MB)
  'youtube-thumbnail': { aspect: '16:9', resolution: '4K', size: [3840, 2160] },
  'article-lead': { aspect: '16:9', size: [1920, 1080] },
  'in-article': { aspect: '3:2', size: [1800, 1200] },
  'social-card': { aspect: '16:9', size: [1200, 630] },
  'video-backdrop': { aspect: '16:9', size: [1920, 1080] },
  cutout: { aspect: '1:1', transparent: true },
  'product-scene': { aspect: '16:9' },
};
