/**
 * Находит линию пола (ось зеркального отражения) по колонкам с шинами.
 *
 * Отражение на полированном полу — зеркальное, поэтому линия пола
 * совпадает с осью симметрии изображения. Ищем ось в каждой колонке
 * как y, минимизирующий разницу строк y-d и y+d.
 *
 * node scripts/find-floor-line.mjs <src>
 */
import sharp from 'sharp';

const SRC = process.argv[2];

const { data, info } = await sharp(SRC)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const lumAt = (x, y) => {
  const i = (y * width + x) * channels;
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
};

/** Ось в одной колонке: перебор y, оценка разницы зеркальных строк. */
function axisInColumn(x, yMin, yMax, span) {
  let bestY = -1;
  let bestScore = Infinity;
  for (let y0 = yMin; y0 <= yMax; y0++) {
    let sum = 0;
    let n = 0;
    for (let d = 3; d <= span; d++) {
      const up = y0 - d;
      const dn = y0 + d;
      if (up < 0 || dn >= height) continue;
      sum += Math.abs(lumAt(x, up) - lumAt(x, dn));
      n++;
    }
    if (n < 5) continue;
    const score = sum / n;
    if (score < bestScore) {
      bestScore = score;
      bestY = y0;
    }
  }
  return { y: bestY, score: bestScore };
}

// зоны, где под машиной видно отражение шин
const ZONES = [
  ['переднее колесо', 320, 500],
  ['зона между колёсами', 540, 700],
  ['заднее колесо', 800, 960],
];

const points = [];
for (const [name, x0, x1] of ZONES) {
  const axes = [];
  for (let x = x0; x <= x1; x += 4) {
    const { y, score } = axisInColumn(x, 400, 560, 26);
    if (y > 0) axes.push({ x, y, score });
  }
  axes.sort((a, b) => a.y - b.y);
  const median = axes.length ? axes[Math.floor(axes.length / 2)] : null;
  console.log(
    `${name} (x=${x0}..${x1}): ось ${median?.y} score=${median?.score.toFixed(2)} ` +
      `разброс ${axes[0]?.y}..${axes[axes.length - 1]?.y}`,
  );
  if (median) points.push(median);
}

// общая прямая по двум крайним зонам
if (points.length >= 2) {
  const a = points[0];
  const b = points[points.length - 1];
  const slope = (b.y - a.y) / (b.x - a.x);
  const intercept = a.y - slope * a.x;
  console.log(
    `\nлиния пола: y = ${intercept.toFixed(1)} + ${slope.toFixed(4)} * x`,
  );
  for (const p of points) {
    console.log(
      `  x=${p.x}: ось ${p.y}, по прямой ${(intercept + slope * p.x).toFixed(0)}`,
    );
  }
}
