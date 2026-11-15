/**
 * Контактный лист кандидатов «белого внутри силуэта».
 * Каждый кроп вырезается из hero-truck.png и склеивается в один кадр,
 * чтобы визуально отличить студийный фон от легитимных бликов.
 *
 * node scripts/qa/hero-candidates.mjs [png]
 */
import sharp from 'sharp';

const SRC = process.argv[2] ?? 'public/images/hero-truck.png';
const OUT = 'C:/Users/User/projects/pickup-tuning-shots/hero-candidates.png';

const REGIONS = [
  ['A сетка задней дуги', 180, 130, 200, 120],
  ['B лобовое стекло', 880, 60, 200, 180],
  ['C крыша/середина', 780, 160, 200, 90],
  ['D фара/хром', 1270, 335, 230, 90],
  ['E фары бампера', 1590, 505, 170, 80],
  ['F под кузовом', 500, 580, 160, 70],
  ['G под кузовом 2', 790, 595, 200, 90],
  ['H артефакт снизу', 540, 690, 300, 160],
];

const tiles = [];
for (const [name, left, top, width, height] of REGIONS) {
  const buf = await sharp(SRC)
    .extract({ left, top, width, height })
    .flatten({ background: '#ff00ff' })
    .resize({ width: 460, height: Math.round((460 * height) / width), fit: 'fill' })
    .png()
    .toBuffer();
  tiles.push({ name, buf });
}

const labelH = 30;
const tileH = Math.max(...tiles.map((t) => t.buf.length ? 0 : 0));
const metas = await Promise.all(
  tiles.map(async (t) => ({ ...t, meta: await sharp(t.buf).metadata() })),
);
const rowH = Math.max(...metas.map((t) => t.meta.height)) + labelH;
const totalH = rowH * metas.length;

const layers = [];
let y = 0;
for (const t of metas) {
  const svg = Buffer.from(
    `<svg width="460" height="${labelH}"><rect width="460" height="${labelH}" fill="#111"/>` +
      `<text x="8" y="21" font-family="sans-serif" font-size="16" fill="#0f0">${t.name} [${t.meta.width}x${t.meta.height}]</text></svg>`,
  );
  layers.push({ input: svg, left: 0, top: y });
  layers.push({ input: t.buf, left: 0, top: y + labelH });
  y += rowH;
}

await sharp({
  create: { width: 460, height: totalH, channels: 4, background: '#111' },
})
  .composite(layers)
  .png()
  .toFile(OUT);
console.log('готово:', OUT);
