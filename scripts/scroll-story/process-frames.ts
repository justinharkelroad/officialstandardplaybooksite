// Scroll-sequence frames: match the page color exactly, remove the soft glow the video model adds around
// the subject, flatten the background outside the subject, write WebP.
// Run from the repo root: bun <this file> <png frames dir> <public/scroll/playbook dir>
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const sharp = createRequire(join(process.cwd(), 'package.json'))('sharp');
const [src, dest] = process.argv.slice(2);
const W = 1600, H = 900, TARGET = [0xf4, 0xf2, 0xee], B = 8;
const GW = W / B, GH = Math.floor(H / B);
const median = (a: number[]) => a.sort((p, q) => p - q)[a.length >> 1];
const smooth = (lo: number, hi: number, v: number) => { const t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
const boxBlur = (a: Float32Array, r: number) => {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < GW) { s += a[y * GW + xx]; n++; } } t[y * GW + x] = s / n; }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < GH) { s += t[yy * GW + x]; n++; } } o[y * GW + x] = s / n; }
  return o;
};
mkdirSync(join(dest, 'd'), { recursive: true }); mkdirSync(join(dest, 'm'), { recursive: true });
const files = readdirSync(src).filter((f) => f.endsWith('.png')).sort();
let bytesD = 0, bytesM = 0;
for (const [n, file] of files.entries()) {
  const data: Buffer = await sharp(join(src, file)).removeAlpha().raw().toBuffer();
  const ring: number[][] = [[], [], []];
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (x < 24 || y < 24 || x >= W - 24 || y >= H - 24) { const i = (y * W + x) * 3; for (let c = 0; c < 3; c++) ring[c].push(data[i + c]); }
  const gain = ring.map(median).map((v, c) => TARGET[c] / v);
  const px = new Float32Array(W * H * 3);
  for (let i = 0; i < px.length; i += 3) for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, data[i + c] * gain[c]);

  // Low-frequency background offset: blocks that are background-like (close to the page color and flat)
  // vote for a smooth offset field, which is then subtracted everywhere. Paper (+9 or more) never votes.
  const mask = new Float32Array(GW * GH);
  const off = [new Float32Array(GW * GH), new Float32Array(GW * GH), new Float32Array(GW * GH)];
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const sum = [0, 0, 0]; let l1 = 0, l2 = 0;
    for (let y = gy * B; y < gy * B + B; y++) for (let x = gx * B; x < gx * B + B; x++) { const i = (y * W + x) * 3; sum[0] += px[i]; sum[1] += px[i + 1]; sum[2] += px[i + 2]; const l = (px[i] + px[i + 1] + px[i + 2]) / 3; l1 += l; l2 += l * l; }
    const d = sum.map((v, c) => v / (B * B) - TARGET[c]);
    const sd = Math.sqrt(Math.max(0, l2 / (B * B) - (l1 / (B * B)) ** 2));
    if (Math.max(...d.map(Math.abs)) <= 5.5 && sd < 2.5) { mask[gy * GW + gx] = 1; for (let c = 0; c < 3; c++) off[c][gy * GW + gx] = d[c]; }
  }
  const den = boxBlur(boxBlur(mask, 5), 5);
  const field = off.map((o) => { const num = boxBlur(boxBlur(o, 5), 5); return num.map((v, i) => (den[i] > 0.02 ? v / den[i] : 0)); });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fx = Math.min(GW - 1, Math.max(0, (x + 0.5) / B - 0.5)), fy = Math.min(GH - 1, Math.max(0, (y + 0.5) / B - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(GW - 1, x0 + 1), y1 = Math.min(GH - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    const i = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) { const f = field[c]; px[i + c] -= (f[y0 * GW + x0] * (1 - ax) + f[y0 * GW + x1] * ax) * (1 - ay) + (f[y1 * GW + x0] * (1 - ax) + f[y1 * GW + x1] * ax) * ay; }
  }

  // Exact page color outside the subject and its shadows.
  const zone = { x0: W, y0: H, x1: -1, y1: -1 };
  for (let by = 0; by + B <= H; by += B) for (let bx = 0; bx + B <= W; bx += B) {
    const sum = [0, 0, 0];
    for (let y = by; y < by + B; y++) for (let x = bx; x < bx + B; x++) { const i = (y * W + x) * 3; sum[0] += px[i]; sum[1] += px[i + 1]; sum[2] += px[i + 2]; }
    if (Math.max(...sum.map((v, c) => Math.abs(v / (B * B) - TARGET[c]))) > 3.5) { zone.x0 = Math.min(zone.x0, bx); zone.y0 = Math.min(zone.y0, by); zone.x1 = Math.max(zone.x1, bx + B); zone.y1 = Math.max(zone.y1, by + B); }
  }
  const out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const f = smooth(0, 80, Math.max(zone.x0 - 24 - x, x - zone.x1 - 24, zone.y0 - 24 - y, y - zone.y1 - 24));
    let w = 1;
    if (f > 0) { const diff = Math.max(Math.abs(px[i] - TARGET[0]), Math.abs(px[i + 1] - TARGET[1]), Math.abs(px[i + 2] - TARGET[2])); w = 1 - f * (1 - smooth(3, 11, diff)); }
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(Math.min(255, Math.max(0, TARGET[c] + (px[i + c] - TARGET[c]) * w)));
  }
  const name = `${String(n + 1).padStart(4, '0')}.webp`;
  const img = sharp(out, { raw: { width: W, height: H, channels: 3 } });
  bytesD += (await img.clone().webp({ quality: 80 }).toFile(join(dest, 'd', name))).size;
  bytesM += (await img.clone().resize(960, 540).webp({ quality: 78 }).toFile(join(dest, 'm', name))).size;
}
console.log(`${files.length} frames. desktop ${(bytesD / 1e6).toFixed(1)} MB, mobile ${(bytesM / 1e6).toFixed(1)} MB`);
