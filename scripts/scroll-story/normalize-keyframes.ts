// Normalize keyframes: exact page background, consistent book scale, centered subject.
// Run from the repo root: bun <this file> <keyframes dir>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(join(process.cwd(), 'package.json'));
const sharp = require('sharp');

const dir = process.argv[2];
const out = join(dir, 'normalized');
mkdirSync(out, { recursive: true });

const W = 1672;
const H = 941;
const TARGET = [0xf4, 0xf2, 0xee];
const BOOK_HEIGHT = Math.round(H * 0.63); // dark-cover bounding height for KF5, KF6
const FEATHER = 70;

type Box = { x0: number; y0: number; x1: number; y1: number };
const median = (a: number[]) => a.sort((p, q) => p - q)[a.length >> 1];
const smooth = (lo: number, hi: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

const bbox = (px: Float32Array, test: (r: number, g: number, b: number) => boolean): Box => {
  const box = { x0: W, y0: H, x1: -1, y1: -1 };
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 3;
      if (test(px[i], px[i + 1], px[i + 2])) {
        if (x < box.x0) box.x0 = x;
        if (x > box.x1) box.x1 = x;
        if (y < box.y0) box.y0 = y;
        if (y > box.y1) box.y1 = y;
      }
    }
  }
  return box;
};

for (const k of [1, 2, 3, 4, 5, 6]) {
  const { data } = await sharp(join(dir, `KF${k}.png`))
    .removeAlpha()
    .resize(W, H, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Background = median of a 24px border ring.
  const ring: number[][] = [[], [], []];
  for (let y = 0; y < H; y += 3) {
    for (let x = 0; x < W; x += 3) {
      if (x < 24 || y < 24 || x >= W - 24 || y >= H - 24) {
        const i = (y * W + x) * 3;
        for (let c = 0; c < 3; c += 1) ring[c].push(data[i + c]);
      }
    }
  }
  const bg = ring.map(median);
  const gain = bg.map((v, c) => TARGET[c] / v);

  // Gain to the page color.
  const px = new Float32Array(W * H * 3);
  for (let i = 0; i < px.length; i += 3) for (let c = 0; c < 3; c += 1) px[i + c] = data[i + c] * gain[c];

  // Protected zone = everything that is not background (subject plus soft shadows), found on 8px block
  // means so pixel noise cannot trigger it. Only pixels outside it are pulled to the exact page color.
  const B = 8;
  const zone = { x0: W, y0: H, x1: -1, y1: -1 };
  for (let by = 0; by + B <= H; by += B) {
    for (let bx = 0; bx + B <= W; bx += B) {
      const sum = [0, 0, 0];
      for (let y = by; y < by + B; y += 1) for (let x = bx; x < bx + B; x += 1) {
        const i = (y * W + x) * 3;
        sum[0] += px[i]; sum[1] += px[i + 1]; sum[2] += px[i + 2];
      }
      const d = Math.max(...sum.map((v, c) => Math.abs(v / (B * B) - TARGET[c])));
      if (d > 3.5) {
        zone.x0 = Math.min(zone.x0, bx); zone.y0 = Math.min(zone.y0, by);
        zone.x1 = Math.max(zone.x1, bx + B); zone.y1 = Math.max(zone.y1, by + B);
      }
    }
  }
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const outside = Math.max(zone.x0 - 24 - x, x - zone.x1 - 24, zone.y0 - 24 - y, y - zone.y1 - 24);
      const f = smooth(0, 80, outside);
      if (f === 0) continue;
      const i = (y * W + x) * 3;
      const diff = Math.max(Math.abs(px[i] - TARGET[0]), Math.abs(px[i + 1] - TARGET[1]), Math.abs(px[i + 2] - TARGET[2]));
      const w = 1 - f * (1 - smooth(3, 11, diff));
      for (let c = 0; c < 3; c += 1) px[i + c] = TARGET[c] + (px[i + c] - TARGET[c]) * w;
    }
  }
  const zoneNote = `zone=${zone.x0},${zone.y0}-${zone.x1},${zone.y1}`;

  const isBook = k >= 5; // KF4 is the open book: its dark bounding box includes the swung cover, so it keeps its own scale
  const box = isBook
    ? bbox(px, (r, g, b) => (r + g + b) / 3 < 70)
    : bbox(px, (r, g, b) => Math.max(Math.abs(r - TARGET[0]), Math.abs(g - TARGET[1]), Math.abs(b - TARGET[2])) > 34);
  const bw = box.x1 - box.x0 + 1;
  const bh = box.y1 - box.y0 + 1;
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  const s = isBook ? BOOK_HEIGHT / bh : 1;

  // Scale about the subject center, move it to the horizontal center, feather any exposed source edge.
  const result = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const u = (x - W / 2) / s + cx;
      const v = (y - cy) / s + cy;
      const o = (y * W + x) * 3;
      const edge = Math.min(u, W - 1 - u, v, H - 1 - v);
      if (edge <= 0) {
        result[o] = TARGET[0]; result[o + 1] = TARGET[1]; result[o + 2] = TARGET[2];
        continue;
      }
      const x0 = Math.floor(u);
      const y0 = Math.floor(v);
      const fx = u - x0;
      const fy = v - y0;
      const x1 = Math.min(x0 + 1, W - 1);
      const y1 = Math.min(y0 + 1, H - 1);
      const a = smooth(0, FEATHER, edge);
      for (let c = 0; c < 3; c += 1) {
        const top = px[(y0 * W + x0) * 3 + c] * (1 - fx) + px[(y0 * W + x1) * 3 + c] * fx;
        const bot = px[(y1 * W + x0) * 3 + c] * (1 - fx) + px[(y1 * W + x1) * 3 + c] * fx;
        const val = top * (1 - fy) + bot * fy;
        result[o + c] = Math.round(Math.min(255, Math.max(0, TARGET[c] + (val - TARGET[c]) * a)));
      }
    }
  }

  await sharp(result, { raw: { width: W, height: H, channels: 3 } }).png().toFile(join(out, `KF${k}.png`));
  console.log(
    `KF${k} bg=${bg.join(',')} box=${bw}x${bh} (${Math.round((bh / H) * 100)}% h) center=${Math.round(cx)},${Math.round(cy)} scale=${s.toFixed(3)} shiftX=${Math.round(W / 2 - cx)} ${zoneNote}`,
  );
}
