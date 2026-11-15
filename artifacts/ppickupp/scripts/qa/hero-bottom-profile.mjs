/**
 * Нижний профиль силуэта: для каждого столбца — самый нижний
 * непрозрачный пиксель. Нужен, чтобы найти отражения в полу:
 * они образуют «карманы» ниже линии контакта колёс.
 *
 * node scripts/qa/hero-bottom-profile.mjs <png>
 */
import sharp from 'sharp';

const SRC = process.argv[2] ?? 'public/images/hero-truck-v2.png';
const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

const bottom = new Int32Array(width).fill(-1);
for (let x = 0; x < width; x++) {
  for (let y = height - 1; y >= 0; y--) {
    if (data[(y * width + x) * channels + 3] > 100) {
      bottom[x] = y;
      break;
    }
  }
}

// печатаем профиль блоками по 40 px, чтобы увидеть «карманы»
for (let x = 0; x < width; x += 40) {
  const vals = [];
  for (let k = 0; k < 40 && x + k < width; k++) vals.push(bottom[x + k]);
  const s = vals.map((v) => String(v).padStart(4)).join('');
  console.log(`${String(x).padStart(5)} ${s}`);
}
