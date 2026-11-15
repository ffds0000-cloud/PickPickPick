/**
 * Наложение координатной сетки на нижнюю часть фото — помогает
 * вручную определить линию контакта шин с полом.
 *
 * node scripts/grid-probe.mjs <src> <out.jpg> [top] [height] [step]
 */
import sharp from 'sharp';

const SRC = process.argv[2];
const OUT = process.argv[3];
const TOP = Number(process.argv[4] ?? 440);
const HEIGHT = Number(process.argv[5] ?? 135);
const STEP = Number(process.argv[6] ?? 10);
const SCALE = 2;

const base = await sharp(SRC)
  .extract({ left: 0, top: TOP, width: 1024, height: HEIGHT })
  .resize({ width: 1024 * SCALE, kernel: 'nearest' })
  .png()
  .toBuffer();

const { data, info } = await sharp(base).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels } = info;
const out = Buffer.from(data);

const set = (x, y, r, g, b) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * channels;
  out[i] = r;
  out[i + 1] = g;
  out[i + 2] = b;
};

for (let oy = TOP; oy <= TOP + HEIGHT; oy += STEP) {
  const y = (oy - TOP) * SCALE;
  for (let x = 0; x < W; x++) set(x, y, 255, 0, 0);
  // засечка слева
  for (let t = 0; t < 14; t++) {
    set(t + 2, y - 6, 255, 0, 0);
    set(t + 2, y - 7, 255, 0, 0);
  }
}

await sharp(out, { raw: { width: W, height: H, channels } })
  .jpeg({ quality: 92 })
  .toFile(OUT);

console.log(
  `ok ${OUT} — красные линии через каждые ${STEP} исходных px, начиная с y=${TOP}`,
);
