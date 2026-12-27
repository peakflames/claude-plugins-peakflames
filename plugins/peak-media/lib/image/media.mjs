// Image bytes: what type they are, and cropping and scaling them to a finished size.
import { ffmpeg, probe } from '../ffmpeg.mjs';

export const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** The media type from the first bytes, whatever the file is called; null when it isn't JPEG, PNG or WebP. */
export function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** {width, height, alpha} of an image file. */
export function measure(file) {
  const s = probe(file).streams.find((x) => x.codec_type === 'video');
  return { width: s.width, height: s.height, alpha: /^(rgba|bgra|argb|abgr|ya|yuva|gbrap|pal8)/.test(s.pix_fmt ?? '') };
}

/** How to reach `size` from a source: the centred crop, then the scaled size. Never larger than the source. */
export function fit({ width, height }, [w, h]) {
  const even = (n) => Math.floor(n / 2) * 2;
  const wide = width * h > height * w;
  const crop = wide ? [even((height * w) / h), even(height)] : [even(width), even((width * h) / w)];
  return { crop, size: width >= w && height >= h ? [w, h] : crop };
}

/** Crop and scale `src` into `dest` (same format). */
export function resize(src, dest, source, size) {
  const { crop, size: out } = fit(source, size);
  ffmpeg(['-y', '-i', src, '-vf', `crop=${crop.join(':')},scale=${out.join(':')}:flags=lanczos`, '-frames:v', '1', '-update', '1', '-q:v', dest.endsWith('.webp') ? '95' : '2', dest], { what: 'resizing the image' });
}
