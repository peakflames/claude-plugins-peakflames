// fake/image: an offline placeholder PNG, about the size the real model returns, coloured by its key.
// Opaque: a flat colour that darkens downwards. Transparent: a disc on clear pixels.
import zlib from 'node:zlib';

const SIDE = { '1K': 1024, '2K': 2048, '4K': 4096, '8K': 8192 };

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(zlib.crc32(body), body.length + 4);
  return out;
}

/** {width, height} with the tier's pixel area at this aspect ratio. */
export function fakeSize(aspect, resolution) {
  const [a, b] = aspect.split(':').map(Number);
  const side = SIDE[resolution];
  return { width: Math.round((side * Math.sqrt(a / b)) / 2) * 2, height: Math.round((side * Math.sqrt(b / a)) / 2) * 2 };
}

export function fakeImage({ key, aspect, resolution, transparent }) {
  const { width, height } = fakeSize(aspect, resolution);
  const rgb = [0, 2, 4].map((i) => 80 + (parseInt(key.slice(i, i + 2), 16) % 150));
  const px = transparent ? 4 : 3;
  const raw = Buffer.alloc(height * (1 + width * px));
  const radius = Math.min(width, height) * 0.4;
  for (let y = 0; y < height; y++) {
    const row = y * (1 + width * px) + 1;
    const color = Buffer.from([...rgb.map((c) => Math.round(c * (1 - (0.5 * y) / height))), 255].slice(0, px));
    const half = transparent ? Math.floor(Math.sqrt(Math.max(0, radius ** 2 - (y - height / 2) ** 2))) : width / 2;
    const from = Math.floor(width / 2 - half), to = Math.floor(width / 2 + half);
    raw.fill(color, row + from * px, row + to * px);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, transparent ? 6 : 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
}
