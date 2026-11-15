/**
 * Диагностика hero-truck.png: где внутри силуэта остались белые
 * (студийные) пиксели и как распределена альфа по кадру.
 *
 * node scripts/qa/inspect-hero.mjs [png]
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

let opaque = 0;
let whiteInside = 0;
const whiteBox = { x0: 1e9, y0: 1e9, x1: -1, y1: -1 };

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * channels;
    const a = data[i + 3];
    if (a < 200) continue;
    opaque++;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // почти белый и почти серый — остаток студийного фона
    if (lum(r, g, b) > 205 && sat(r, g, b) < 25) {
      whiteInside++;
      if (x < whiteBox.x0) whiteBox.x0 = x;
      if (y < whiteBox.y0) whiteBox.y0 = y;
      if (x > whiteBox.x1) whiteBox.x1 = x;
      if (y > whiteBox.y1) whiteBox.y1 = y;
    }
  }
}

console.log(`кадр ${width}x${height}`);
console.log(`непрозрачных пикселей: ${opaque}`);
console.log(
  `белых внутри силуэта: ${whiteInside} ` +
    `(${((whiteInside / opaque) * 100).toFixed(2)}%)`,
);
if (whiteInside) {
  console.log(
    `габариты белых: x=${whiteBox.x0}..${whiteBox.x1} y=${whiteBox.y0}..${whiteBox.y1}`,
  );
}

// карта белых — красным по прозрачному фону
const out = Buffer.alloc(width * height * 3);
for (let i = 0; i < width * height; i++) {
  const s = i * channels;
  const d = i * 3;
  const a = data[s + 3];
  const r = data[s];
  const g = data[s + 1];
  const b = data[s + 2];
  const isWhite = a >= 200 && lum(r, g, b) > 205 && sat(r, g, b) < 25;
  if (isWhite) {
    out[d] = 255;
    out[d + 1] = 0;
    out[d + 2] = 0;
  } else if (a < 40) {
    out[d] = 0;
    out[d + 1] = 0;
    out[d + 2] = 80;
  } else {
    out[d] = (r * a) / 255;
    out[d + 1] = (g * a) / 255;
    out[d + 2] = (b * a) / 255;
  }
}
await sharp(out, { raw: { width, height, channels: 3 } })
  .png()
  .toFile('C:/Users/User/projects/pickup-tuning-shots/hero-white-map.png');
console.log('карта: hero-white-map.png');
