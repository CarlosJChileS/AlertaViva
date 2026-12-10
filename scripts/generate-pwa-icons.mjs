/**
 * Genera PNG PWA de AlertaViva sin dependencias externas (zlib nativo).
 * Uso: node scripts/generate-pwa-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'icons');

const TEAL = [0x0b, 0x3d, 0x4a, 0xff];
const CREAM = [0xf3, 0xef, 0xe6, 0xff];
const WATER = [0x7e, 0xc8, 0xd8, 0xff];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function setPx(rgba, w, x, y, color) {
  if (x < 0 || y < 0 || x >= w || y >= w) return;
  const i = (y * w + x) * 4;
  rgba[i] = color[0];
  rgba[i + 1] = color[1];
  rgba[i + 2] = color[2];
  rgba[i + 3] = color[3];
}

function fillCircle(rgba, w, cx, cy, r, color) {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) setPx(rgba, w, x, y, color);
    }
  }
}

function fillTriangle(rgba, w, x1, y1, x2, y2, x3, y3, color) {
  const minX = Math.floor(Math.min(x1, x2, x3));
  const maxX = Math.ceil(Math.max(x1, x2, x3));
  const minY = Math.floor(Math.min(y1, y2, y3));
  const maxY = Math.ceil(Math.max(y1, y2, y3));
  const area = (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
  if (area === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w1 = (x * (y2 - y3) + x2 * (y3 - y) + x3 * (y - y2)) / area;
      const w2 = (x1 * (y - y3) + x * (y3 - y1) + x3 * (y1 - y)) / area;
      const w3 = (x1 * (y2 - y) + x2 * (y - y1) + x * (y1 - y2)) / area;
      if (w1 >= 0 && w2 >= 0 && w3 >= 0) setPx(rgba, w, x, y, color);
    }
  }
}

function fillRoundedRect(rgba, size, radius, color) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let inside = true;
      if (x < radius && y < radius) {
        const dx = x + 0.5 - radius;
        const dy = y + 0.5 - radius;
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (x >= size - radius && y < radius) {
        const dx = x + 0.5 - (size - radius);
        const dy = y + 0.5 - radius;
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (x < radius && y >= size - radius) {
        const dx = x + 0.5 - radius;
        const dy = y + 0.5 - (size - radius);
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (x >= size - radius && y >= size - radius) {
        const dx = x + 0.5 - (size - radius);
        const dy = y + 0.5 - (size - radius);
        inside = dx * dx + dy * dy <= radius * radius;
      }
      if (inside) setPx(rgba, size, x, y, color);
    }
  }
}

/** Drop shape: circle + triangle point up */
function fillDrop(rgba, size, cx, cy, scale, color) {
  const r = 0.14 * size * scale;
  const top = cy - 0.28 * size * scale;
  const midY = cy - 0.02 * size * scale;
  fillTriangle(rgba, size, cx, top, cx - r * 1.05, midY + r * 0.35, cx + r * 1.05, midY + r * 0.35, color);
  fillCircle(rgba, size, cx, midY + r * 0.15, r, color);
}

function drawIcon(size, { maskable }) {
  const rgba = Buffer.alloc(size * size * 4);
  // Transparent outside for "any"; solid for maskable full-bleed
  if (maskable) {
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = TEAL[0];
      rgba[i + 1] = TEAL[1];
      rgba[i + 2] = TEAL[2];
      rgba[i + 3] = 255;
    }
  } else {
    fillRoundedRect(rgba, size, Math.round(size * 0.1875), TEAL);
  }

  const scale = maskable ? 0.82 : 1;
  const cx = size / 2;
  const cy = size / 2 - size * 0.02;

  fillDrop(rgba, size, cx, cy - size * 0.04, scale, WATER);

  // Alert triangle
  const tTop = cy - 0.06 * size * scale;
  const tBot = cy + 0.22 * size * scale;
  const tHalf = 0.14 * size * scale;
  fillTriangle(rgba, size, cx, tTop, cx - tHalf, tBot, cx + tHalf, tBot, CREAM);

  // Bang
  const bangW = Math.max(2, Math.round(0.035 * size * scale));
  const bangTop = cy + 0.02 * size * scale;
  const bangBot = cy + 0.12 * size * scale;
  for (let y = Math.round(bangTop); y <= Math.round(bangBot); y++) {
    for (let x = Math.round(cx - bangW); x <= Math.round(cx + bangW); x++) {
      setPx(rgba, size, x, y, TEAL);
    }
  }
  fillCircle(rgba, size, cx, cy + 0.155 * size * scale, Math.max(2, 0.025 * size * scale), TEAL);

  // Wave accent (bottom)
  const waveY = cy + 0.32 * size * scale;
  const amp = 0.025 * size * scale;
  const thick = Math.max(2, Math.round(0.018 * size));
  for (let x = Math.round(cx - 0.32 * size * scale); x <= Math.round(cx + 0.32 * size * scale); x++) {
    const t = (x - cx) / (0.16 * size * scale);
    const y = Math.round(waveY + Math.sin(t * Math.PI) * amp);
    for (let dy = -thick; dy <= thick; dy++) {
      const px = [...CREAM];
      px[3] = 90;
      setPx(rgba, size, x, y + dy, px);
    }
  }

  return encodePNG(size, size, rgba);
}

mkdirSync(outDir, { recursive: true });

const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-192-maskable.png', 192, true],
  ['icon-512-maskable.png', 512, true],
  ['apple-touch-icon.png', 180, false],
];

for (const [name, size, maskable] of targets) {
  const png = drawIcon(size, { maskable });
  writeFileSync(join(outDir, name), png);
  console.log(`wrote ${name} (${png.length} bytes)`);
}
