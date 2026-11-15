/**
 * Подготовка фото для панели «Чертёж кузова» на главной.
 *
 * Задача: убрать светлый студийный фон, оставив только автомобиль,
 * развернуть машину лицом к подписи (фаркопом вправо) и выдать файл
 * максимально приличного качества.
 *
 * Запуск:
 *   node scripts/prepare-hero-truck.mjs <исходник> <результат.png>
 *
 * Порядок шагов важен:
 *   1. маска объекта по яркости и насыщенности;
 *   2. отрезаем отражение в полу по наклонной линии контакта колёс;
 *   3. крупнейшая связная компонента — это автомобиль;
 *   4. заполняем внутренние дыры (окна, просветы);
 *   5. вырезаем отражение далёкого колеса — ПОСЛЕ заливки дыр, иначе
 *      заливка вернёт его обратно;
 *   6. вырезаем блики студийной стены внутри кузова;
 *   7. мягкий край, зеркалирование, обрезка, увеличение.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2];
const OUT = process.argv[3];

if (!SRC || !OUT) {
  console.error('usage: prepare-hero-truck.mjs <src> <out.png>');
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Пороги                                                               */
/* ------------------------------------------------------------------ */

/** Яркость выше этого — светлый фон либо светлая деталь кузова. */
const LIGHT = 172;
/** Насыщенность выше этого — цветная деталь (не фон). */
const SAT = 26;
/** Темнее этого — точно шина или кузов. */
const TIRE = 120;

/**
 * Окно отражения далёкого колеса в координатах исходника: [x0, y0, x1, y1].
 *
 * Под средней частью кузова, в просвете между порогом и полом, видно
 * далёкое колесо и его отражение. В готовом вырезе это выглядит как
 * «парящее» тёмное пятно под машиной, поэтому окно вырезает и колесо,
 * и отражение целиком.
 */
const REFLECTION_BOX = [548, 432, 706, 508];

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const sat = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b);

const { data, info } = await sharp(SRC)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const at = (x, y) => {
  const i = (y * width + x) * channels;
  return [data[i], data[i + 1], data[i + 2]];
};

/* ------------------------------------------------------------------ */
/* 1. Маска объекта                                                     */
/* ------------------------------------------------------------------ */

const object = new Uint8Array(width * height);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const [r, g, b] = at(x, y);
    const l = lum(r, g, b);
    const s = sat(r, g, b);
    object[y * width + x] = l < LIGHT || s > SAT ? 1 : 0;
  }
}

/* ------------------------------------------------------------------ */
/* 2. Отсечение отражения по линии контакта колёс с полом                */
/*                                                                      */
/* Точки контакта ближних колёс находим как нижние границы тёмных       */
/* пикселей в двух окнах. Из-за перспективы линия пола наклонная,       */
/* поэтому по двум точкам строим прямую. Всё, что ниже неё — отражение. */
/* ------------------------------------------------------------------ */

const columnBottom = new Int32Array(width).fill(-1);
for (let x = 2; x < width - 2; x++) {
  for (let y = height - 2; y >= 0; y--) {
    const [r, g, b] = at(x, y);
    if (lum(r, g, b) < TIRE) {
      columnBottom[x] = y;
      break;
    }
  }
}

/** Самая нижняя точка профиля в диапазоне x. */
function deepestIn(x0, x1) {
  let best = { x: -1, y: -1 };
  for (let x = x0; x <= x1; x++) {
    const y = columnBottom[x];
    if (y > best.y) best = { x, y };
  }
  return best;
}

const front = deepestIn(320, 480);
const rear = deepestIn(860, 990);

if (front.y > 0 && rear.y > 0) {
  const slope = (rear.y - front.y) / (rear.x - front.x);
  const intercept = front.y - slope * front.x;
  console.log(
    `точки контакта: (${front.x},${front.y}) и (${rear.x},${rear.y}); ` +
      `линия пола y = ${intercept.toFixed(1)} + ${slope.toFixed(4)}*x`,
  );
  for (let x = 0; x < width; x++) {
    const y = Math.round(intercept + slope * x) + 1;
    for (let yy = y; yy < height; yy++) {
      object[yy * width + x] = 0;
    }
  }
} else {
  console.log('точки контакта не найдены — отражение не отрезано');
}

/* ------------------------------------------------------------------ */
/* 3. Крупнейшая связная компонента                                     */
/* ------------------------------------------------------------------ */

const label = new Int32Array(width * height).fill(-1);
const stack = new Int32Array(width * height);
const componentSize = new Map();
let labelId = 0;

for (let start = 0; start < width * height; start++) {
  if (!object[start] || label[start] !== -1) continue;
  let sp = 0;
  let size = 0;
  stack[sp++] = start;
  label[start] = labelId;
  while (sp > 0) {
    const idx = stack[--sp];
    size++;
    const x = idx % width;
    const y = (idx - x) / width;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const nIdx = ny * width + nx;
        if (!object[nIdx] || label[nIdx] !== -1) continue;
        label[nIdx] = labelId;
        stack[sp++] = nIdx;
      }
    }
  }
  componentSize.set(labelId, size);
  labelId++;
}

let bestLabel = -1;
let bestSize = 0;
for (const [id, size] of componentSize) {
  if (size > bestSize) {
    bestSize = size;
    bestLabel = id;
  }
}

console.log(
  `силуэт: ${Math.round((bestSize / (width * height)) * 100)}% кадра ` +
    `(${bestSize} px, компонент #${bestLabel})`,
);

const solid = new Uint8Array(width * height);
for (let i = 0; i < width * height; i++) solid[i] = label[i] === bestLabel ? 1 : 0;

/* ------------------------------------------------------------------ */
/* 4. Заполнение внутренних дыр                                        */
/*                                                                      */
/* Фон, не окружённый объектом, — дыра внутри кузова (окна, просветы).  */
/* Их надо заполнить, иначе получится дырявый силуэт.                   */
/* ------------------------------------------------------------------ */

const outside = new Uint8Array(width * height);
let sp = 0;
const pushOutside = (x, y) => {
  const idx = y * width + x;
  if (solid[idx] || outside[idx]) return;
  outside[idx] = 1;
  stack[sp++] = idx;
};

for (let x = 0; x < width; x++) {
  pushOutside(x, 0);
  pushOutside(x, height - 1);
}
for (let y = 0; y < height; y++) {
  pushOutside(0, y);
  pushOutside(width - 1, y);
}
while (sp > 0) {
  const idx = stack[--sp];
  const x = idx % width;
  const y = (idx - x) / width;
  if (x > 0) pushOutside(x - 1, y);
  if (x < width - 1) pushOutside(x + 1, y);
  if (y > 0) pushOutside(x, y - 1);
  if (y < height - 1) pushOutside(x, y + 1);
}

let holes = 0;
for (let i = 0; i < width * height; i++) {
  if (!solid[i] && !outside[i]) {
    solid[i] = 1;
    holes++;
  }
}
console.log(`внутренних дыр заполнено: ${holes} px`);

/* ------------------------------------------------------------------ */
/* 5. Вырезание отражения далёкого колеса                               */
/*                                                                      */
/* Под средней частью кузова видно далёкое колесо и его отражение в     */
/* полу. Отражение размытое и лежит выше наклонной линии контакта      */
/* ближних колёс, поэтому общий срез его не убирает.                     */
/*                                                                      */
/* Этот шаг идёт ПОСЛЕ заливки дыр: иначе заливка вернёт вырезанное.    */
/* ------------------------------------------------------------------ */

{
  const [bx0, by0, bx1, by1] = REFLECTION_BOX;
  let cut = 0;
  for (let y = by0; y < by1 && y < height; y++) {
    for (let x = bx0; x < bx1 && x < width; x++) {
      const idx = y * width + x;
      if (!solid[idx]) continue;
      solid[idx] = 0;
      cut++;
    }
  }
  console.log(`отражение далёкого колеса вырезано: ${cut} px`);
}

/* ------------------------------------------------------------------ */
/* 6. Вырезание бликов студийной стены внутри кузова                     */
/*                                                                      */
/* На лобовом стекле и навесе остаётся светлый отражение стены — это    */
/* фон, попавший внутрь силуэта. Отличаем его по тому, что он светлее    */
/* и почти серый: краска, стекло и хром в кадре либо темнее, либо       */
/* цветные. Проверяем окрестности: пиксель считается бликом, только      */
/* если он окружён преимущественно «светлыми серыми» соседями.           */
/* ------------------------------------------------------------------ */

/** Светлее этого — кандидат в блик. */
const GLINT = 196;
/** Доля светло-серых соседей, выше которой пиксель считается бликом. */
const GLINT_RATIO = 0.55;

let glintCount = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = y * width + x;
    if (!solid[idx]) continue;
    const [r, g, b] = at(x, y);
    const l = lum(r, g, b);
    const s = sat(r, g, b);
    if (l < GLINT || s > 30) continue;

    let light = 0;
    let total = 0;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const [nr, ng, nb] = at(nx, ny);
        total++;
        if (lum(nr, ng, nb) >= GLINT && sat(nr, ng, nb) <= 30) light++;
      }
    }
    if (total === 0 || light / total <= GLINT_RATIO) continue;

    // не вырезаем блики у самого края силуэта — иначе съедается кромка
    let edge = false;
    for (let dy = -2; dy <= 2 && !edge; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) {
          edge = true;
          break;
        }
        if (!solid[ny * width + nx]) {
          edge = true;
          break;
        }
      }
    }
    if (!edge) {
      solid[idx] = 0;
      glintCount++;
    }
  }
}
console.log(`бликов стены удалено: ${glintCount} px`);

/* ------------------------------------------------------------------ */
/* 7. Альфа-канал со смягчённым краем                                   */
/* ------------------------------------------------------------------ */

const alpha = Buffer.alloc(width * height);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = y * width + x;
    if (solid[idx]) {
      alpha[idx] = 255;
      continue;
    }
    // смотрим 4 соседей: если хотя бы один объект — край
    let near = 0;
    if (x > 0 && solid[idx - 1]) near++;
    if (x < width - 1 && solid[idx + 1]) near++;
    if (y > 0 && solid[idx - width]) near++;
    if (y < height - 1 && solid[idx + width]) near++;
    alpha[idx] = near >= 2 ? 110 : near === 1 ? 30 : 0;
  }
}

/* ------------------------------------------------------------------ */
/* 8. Зеркалирование                                                    */
/*                                                                      */
/* В исходнике машина смотрит влево. Подпись («Длина кузова») стоит    */
/* справа, поэтому машина должна смотреть вправо — на подпись.          */
/* Зеркалим вручную: `sharp.flip('horizontal')` в этой версии library    */
/* отражает по вертикали.                                                */
/* ------------------------------------------------------------------ */

const rgba = Buffer.alloc(width * height * 4);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const src = y * width + x;
    const dst = y * width + (width - 1 - x);
    const i = src * channels;
    const o = dst * 4;
    rgba[o] = data[i];
    rgba[o + 1] = data[i + 1];
    rgba[o + 2] = data[i + 2];
    rgba[o + 3] = alpha[src];
  }
}

/* ------------------------------------------------------------------ */
/* 9. Финал: обрезка пустого поля, увеличение, сохранение                */
/* ------------------------------------------------------------------ */

await fs.promises.mkdir(path.dirname(OUT), { recursive: true });

const cut = await sharp(rgba, { raw: { width, height, channels: 4 } })
  .png()
  .toBuffer();

// Обрезаем пустое поле сами, а не через sharp.trim: так известно
// смещение вывода относительно исходника и можно точно привязать
// координаты вырезаемых участков.
let minX = width;
let minY = height;
let maxX = -1;
let maxY = -1;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (rgba[(y * width + x) * 4 + 3] < 8) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}
const cropLeft = minX;
const cropTop = minY;
const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;
console.log(
  `обрезка: x=${cropLeft} y=${cropTop} w=${cropW} h=${cropH} (в исходных координатах)`,
);

const trimmed = await sharp(cut)
  .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
  .resize({ width: 1800, kernel: 'lanczos3' })
  .sharpen({ sigma: 0.6, m1: 0.6, m2: 2 })
  .png({ compressionLevel: 9, palette: true, quality: 92 })
  .toBuffer();

await fs.promises.writeFile(OUT, trimmed);

const meta = await sharp(trimmed).metadata();
console.log(
  `готово: ${OUT}  ${meta.width}x${meta.height}  ${Math.round(trimmed.length / 1024)} КБ`,
);

// контрольный рендер на белом — так видно качество выреза
const check = OUT.replace(/\.png$/, '-check.jpg');
await sharp(trimmed)
  .flatten({ background: '#ffffff' })
  .resize({ width: 1100 })
  .jpeg({ quality: 88 })
  .toFile(check);
console.log('контроль:', check);
