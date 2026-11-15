/**
 * Доработка готового выреза hero-truck.png для первого экрана.
 *
 *   node scripts/refine-hero-truck.mjs <вход.png> <выход.png>
 *
 * Что делает (по порядку):
 *   1. убирает студийный фон, просвечивающий сквозь сетку задней дуги
 *      и в просветах между кузовом, порогом и колёсами;
 *   2. отрезает остатки отражений в полу под колёсами;
 *   3. снимает светлую кайму по контуру (на тёмном фоне она видна как
 *      белый ореол);
 *   4. оставляет только крупнейший связный силуэт — без «мусора»;
 *   5. разворачивает машину мордой влево;
 *   6. обрезает пустое поле вплотную к силуэту.
 *
 * Координаты зон заданы для входа 1800x877 (машина мордой вправо).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2];
const OUT = process.argv[3];
if (!SRC || !OUT) {
  console.error('usage: refine-hero-truck.mjs <in.png> <out.png>');
  process.exit(1);
}

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height } = info;
if (width !== 1800 || height !== 877) {
  console.error(`ожидался вход 1800x877, получено ${width}x${height}`);
  process.exit(1);
}

const px = Buffer.from(data); // RGBA
const lum = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
const sat = (i) =>
  Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]);
const idx = (x, y) => (y * width + x) * 4;

/* ------------------------------------------------------------------ */
/* 1. Фон в просветах                                                   */
/* ------------------------------------------------------------------ */

/**
 * Зоны, где светлое — гарантированно студийный фон, а не деталь машины:
 * [x0, y0, x1, y1, порог яркости].
 */
const BACKGROUND_ZONES = [
  // сетка и просвет под задней дугой, над бортом кузова
  [150, 60, 470, 235, 165],
  // просветы между порогом, рамой и колёсами
  [480, 570, 1010, 690, 165],
  // просвет под передним бампером, у дальнего колеса
  [1480, 650, 1680, 730, 170],
];

let bgCut = 0;
for (const [x0, y0, x1, y1, thr] of BACKGROUND_ZONES) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = idx(x, y);
      if (px[i + 3] === 0) continue;
      if (lum(i) > thr && sat(i) < 32) {
        px[i + 3] = 0;
        bgCut++;
      }
    }
  }
}
console.log(`фон в просветах: ${bgCut} px`);

/* ------------------------------------------------------------------ */
/* 2. Отражения в полу                                                  */
/* ------------------------------------------------------------------ */

/** Прямоугольники отражений: всё внутри — прозрачное. */
const REFLECTIONS = [
  // отражение дальнего заднего колеса под порогом
  [540, 704, 870, 876],
];

let reflCut = 0;
for (const [x0, y0, x1, y1] of REFLECTIONS) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = idx(x, y);
      if (px[i + 3]) reflCut++;
      px[i + 3] = 0;
    }
  }
}
console.log(`отражения: ${reflCut} px`);

/* ------------------------------------------------------------------ */
/* 3. Светлая кайма по контуру                                          */
/*                                                                      */
/* Полупрозрачные пиксели края, светлые по цвету, дают белый ореол.     */
/* Плюс два прохода «очистки»: непрозрачный светло-серый пиксель,       */
/* касающийся прозрачного, — тоже кайма.                                */
/* ------------------------------------------------------------------ */

let fringe = 0;
for (let i = 0; i < px.length; i += 4) {
  const a = px[i + 3];
  if (a > 0 && a < 255 && lum(i) > 120) {
    px[i + 3] = 0;
    fringe++;
  }
}

for (let pass = 0; pass < 3; pass++) {
  const kill = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = idx(x, y);
      if (px[i + 3] === 0) continue;
      if (lum(i) < 175 || sat(i) > 30) continue;
      if (
        px[idx(x - 1, y) + 3] === 0 ||
        px[idx(x + 1, y) + 3] === 0 ||
        px[idx(x, y - 1) + 3] === 0 ||
        px[idx(x, y + 1) + 3] === 0
      ) {
        kill.push(i);
      }
    }
  }
  for (const i of kill) px[i + 3] = 0;
  fringe += kill.length;
}
console.log(`светлая кайма: ${fringe} px`);

/* ------------------------------------------------------------------ */
/* 4. Крупнейший связный силуэт                                         */
/* ------------------------------------------------------------------ */

const N = width * height;
const label = new Int32Array(N).fill(-1);
const stack = new Int32Array(N);
let best = -1;
let bestSize = 0;
let nextId = 0;
for (let s = 0; s < N; s++) {
  if (px[s * 4 + 3] < 8 || label[s] !== -1) continue;
  let sp = 0;
  let size = 0;
  stack[sp++] = s;
  label[s] = nextId;
  while (sp) {
    const p = stack[--sp];
    size++;
    const x = p % width;
    const y = (p - x) / width;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const n = ny * width + nx;
        if (label[n] !== -1 || px[n * 4 + 3] < 8) continue;
        label[n] = nextId;
        stack[sp++] = n;
      }
    }
  }
  if (size > bestSize) {
    bestSize = size;
    best = nextId;
  }
  nextId++;
}
let debris = 0;
for (let p = 0; p < N; p++) {
  if (px[p * 4 + 3] && label[p] !== best) {
    px[p * 4 + 3] = 0;
    debris++;
  }
}
console.log(`мусор вне силуэта: ${debris} px (компонент: ${nextId})`);

/* ------------------------------------------------------------------ */
/* 5. Разворот мордой влево                                             */
/*                                                                      */
/* Зеркалим вручную — `sharp.flop()` в этом окружении ведёт себя        */
/* непредсказуемо (см. prepare-hero-truck.mjs).                         */
/* ------------------------------------------------------------------ */

const flipped = Buffer.alloc(px.length);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const s = idx(x, y);
    const d = idx(width - 1 - x, y);
    flipped[d] = px[s];
    flipped[d + 1] = px[s + 1];
    flipped[d + 2] = px[s + 2];
    flipped[d + 3] = px[s + 3];
  }
}

/* ------------------------------------------------------------------ */
/* 6. Обрезка по контуру                                                */
/* ------------------------------------------------------------------ */

let minX = width;
let minY = height;
let maxX = -1;
let maxY = -1;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (flipped[idx(x, y) + 3] < 8) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}
const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;

await fs.promises.mkdir(path.dirname(OUT), { recursive: true });
await sharp(flipped, { raw: { width, height, channels: 4 } })
  .extract({ left: minX, top: minY, width: cropW, height: cropH })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

console.log(`готово: ${OUT}  ${cropW}x${cropH}`);
