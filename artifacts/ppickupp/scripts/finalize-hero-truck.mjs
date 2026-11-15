/**
 * Финальная зачистка hero-truck-v2.png и выпуск ассета для первого экрана.
 *
 *   node scripts/finalize-hero-truck.mjs <вход.png> <выход.png>
 *
 * Убирает отражение студийного пола под передним колесом (светло-серое
 * пятно, оставшееся после выреза машины) и обрезает кадр по контуру
 * силуэта вплотную.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2];
const OUT = process.argv[3];
if (!SRC || !OUT) {
  console.error('usage: finalize-hero-truck.mjs <in.png> <out.png>');
  process.exit(1);
}

/** Отражение пола под передним колесом [x0, y0, x1, y1] в координатах v2. */
const FLOOR_REFLECTION = [70, 795, 330, 872];

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const px = Buffer.from(data);
const idx = (x, y) => (y * width + x) * 4;

const [x0, y0, x1, y1] = FLOOR_REFLECTION;
let cut = 0;
for (let y = y0; y <= y1 && y < height; y++) {
  for (let x = x0; x <= x1 && x < width; x++) {
    const i = idx(x, y);
    if (px[i + 3]) cut++;
    px[i + 3] = 0;
  }
}
console.log(`отражение пола: ${cut} px`);

/* Мягкий край: полупрозрачные соседи убираем, чтобы не было каймы. */
let soft = 0;
for (let pass = 0; pass < 2; pass++) {
  const kill = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = idx(x, y);
      const a = px[i + 3];
      if (a === 0 || a === 255) continue;
      kill.push(i);
    }
  }
  for (const i of kill) {
    px[i + 3] = 0;
    soft++;
  }
}
console.log(`полупрозрачные пиксели: ${soft} px`);

/* Обрезка по контуру силуэта. */
let minX = width;
let minY = height;
let maxX = -1;
let maxY = -1;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (px[idx(x, y) + 3] < 8) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}
const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;

await fs.promises.mkdir(path.dirname(OUT), { recursive: true });
await sharp(px, { raw: { width, height, channels: 4 } })
  .extract({ left: minX, top: minY, width: cropW, height: cropH })
  .png({ compressionLevel: 9 })
  .toFile(OUT);

console.log(`готово: ${OUT}  ${cropW}x${cropH}`);
