/**
 * Поиск связных областей «белого внутри силуэта» в hero-truck.png.
 * Нужно, чтобы точечно вырезать фон, просвечивающий сквозь сетку
 * задней дуги, не трогая блики на стёклах и хроме.
 *
 * node scripts/qa/hero-regions.mjs [png]
 */
import sharp from 'sharp';

const SRC = process.argv[2] ?? 'public/images/hero-truck.png';

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const sat = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b);

const white = new Uint8Array(width * height);
for (let i = 0; i < width * height; i++) {
  const s = i * channels;
  if (data[s + 3] < 200) continue;
  const r = data[s];
  const g = data[s + 1];
  const b = data[s + 2];
  if (lum(r, g, b) > 205 && sat(r, g, b) < 25) white[i] = 1;
}

/* компоненты связности */
const label = new Int32Array(width * height).fill(-1);
const stack = new Int32Array(width * height);
const boxes = [];
let id = 0;

for (let start = 0; start < width * height; start++) {
  if (!white[start] || label[start] !== -1) continue;
  let sp = 0;
  let size = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  stack[sp++] = start;
  label[start] = id;
  while (sp > 0) {
    const idx = stack[--sp];
    const x = idx % width;
    const y = (idx - x) / width;
    size++;
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const n = ny * width + nx;
        if (!white[n] || label[n] !== -1) continue;
        label[n] = id;
        stack[sp++] = n;
      }
    }
  }
  boxes.push({ id, size, x0, y0, x1, y1 });
  id++;
}

boxes.sort((a, b) => b.size - a.size);
console.log(`кадр ${width}x${height}, областей: ${boxes.length}\n`);
for (const b of boxes.slice(0, 22)) {
  console.log(
    `#${b.id} ${String(b.size).padStart(6)} px  ` +
      `x=${b.x0}..${b.x1} y=${b.y0}..${b.y1}  ` +
      `(${b.x1 - b.x0 + 1}x${b.y1 - b.y0 + 1})`,
  );
}
