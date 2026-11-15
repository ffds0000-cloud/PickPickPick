/**
 * Поиск отражений в полу: светло-серые пятна в нижней полосе кадра,
 * не соприкасающиеся с кузовом. Шины тёмные, поэтому всё светлое
 * внизу — это отражение студийного пола.
 *
 * node scripts/qa/hero-floor.mjs <png>
 */
import sharp from 'sharp';

const SRC = process.argv[2] ?? 'public/images/hero-truck-v2.png';
const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

const lum = (i) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
const sat = (i) =>
  Math.max(data[i], data[i + 1], data[i + 2]) -
  Math.min(data[i], data[i + 1], data[i + 2]);

const from = Number(process.argv[3] ?? 600);

const light = new Uint8Array(width * height);
for (let y = from; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * channels;
    if (data[i + 3] < 200) continue;
    if (lum(i) > 120 && sat(i) < 22) light[y * width + x] = 1;
  }
}

const label = new Int32Array(width * height).fill(-1);
const stack = new Int32Array(width * height);
const boxes = [];
let id = 0;
for (let s = 0; s < width * height; s++) {
  if (!light[s] || label[s] !== -1) continue;
  let sp = 0;
  let size = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  stack[sp++] = s;
  label[s] = id;
  while (sp) {
    const p = stack[--sp];
    const x = p % width;
    const y = (p - x) / width;
    size++;
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const n = ny * width + nx;
        if (!light[n] || label[n] !== -1) continue;
        label[n] = id;
        stack[sp++] = n;
      }
    }
  }
  boxes.push({ id, size, x0, y0, x1, y1 });
  id++;
}
boxes.sort((a, b) => b.size - a.size);
console.log(`светлых зон ниже y=${from}: ${boxes.length}\n`);
for (const b of boxes.slice(0, 12)) {
  console.log(
    `#${b.id} ${String(b.size).padStart(6)} px  ` +
      `x=${b.x0}..${b.x1} y=${b.y0}..${b.y1}`,
  );
}
