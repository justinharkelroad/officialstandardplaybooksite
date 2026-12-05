// Clip 3 resample: drop the smeared stretch (source frames 43..53) and bridge it with a short cross-dissolve.
import { createRequire } from 'node:module';
import { join } from 'node:path';
const sharp = createRequire(join(process.cwd(), 'package.json'))('sharp');
const [src, dest] = process.argv.slice(2);
const A = 40, Bf = 55;
type Src = { a: number; b?: number; t?: number };
const line: Src[] = [];
for (let f = 1; f <= A; f++) line.push({ a: f });
for (const t of [0.08,0.17,0.25,0.33,0.42,0.5,0.58,0.67,0.75,0.83,0.92]) line.push({ a: A, b: Bf, t });
for (let f = Bf; f <= 120; f++) line.push({ a: f });
const name = (f: number) => join(src, `${String(f).padStart(3, '0')}.png`);
const picks: string[] = [];
for (let k = 1; k <= 30; k++) {
  const s = line[Math.round((k / 30) * (line.length - 1))];
  const out = join(dest, `${String(61 + k).padStart(4, '0')}.png`);
  if (s.b === undefined) { await sharp(name(s.a)).png().toFile(out); picks.push(String(s.a)); continue; }
  const a = await sharp(name(s.a)).removeAlpha().raw().toBuffer();
  const b = await sharp(name(s.b)).removeAlpha().raw().toBuffer();
  const o = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i++) o[i] = Math.round(a[i] * (1 - s.t!) + b[i] * s.t!);
  await sharp(o, { raw: { width: 1600, height: 900, channels: 3 } }).png().toFile(out);
  picks.push(`${s.a}~${s.b}@${s.t}`);
}
console.log('clip 3 samples (source frames):', picks.join(' '));
