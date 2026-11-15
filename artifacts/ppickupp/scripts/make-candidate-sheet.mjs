/**
 * Контактный лист по всем кандидатам — для визуального отбора.
 *
 * node scripts/make-candidate-sheet.mjs
 *
 * Кладёт .data/candidates.html: сетка миниатюр с id и названием файла.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const idx = JSON.parse(
  fs.readFileSync(path.join(ROOT, '.data/candidates/index.json'), 'utf8'),
);

const cells = idx
  .map(
    (x) =>
      `<figure><img src="candidates/${x.poolFile}" loading="lazy"><figcaption><b>${x.id}</b> · ${x.brand ?? '—'}<br>${x.title.slice(0, 60)}</figcaption></figure>`,
  )
  .join('');

const html = `<!doctype html><meta charset="utf-8">
<style>
body{background:#111;color:#ddd;font:12px system-ui;margin:0;padding:8px}
main{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
figure{margin:0}
img{width:100%;height:150px;object-fit:cover;display:block;background:#222}
figcaption{font-size:10px;padding:3px 0;overflow:hidden;height:34px;line-height:1.3}
b{color:#f5a524}
</style><main>${cells}</main>`;

fs.writeFileSync(path.join(ROOT, '.data/candidates.html'), html);
console.log('contact sheet:', idx.length, 'frames → .data/candidates.html');
