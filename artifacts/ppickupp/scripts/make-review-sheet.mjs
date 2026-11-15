/** Собирает контактный лист только из отобранных кандидатов. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const idx = JSON.parse(
  fs.readFileSync(path.join(ROOT, '.data/candidates/index.json'), 'utf8'),
);
const curated = JSON.parse(
  fs.readFileSync(path.join(ROOT, '.data/curated.json'), 'utf8'),
);

const byId = new Map(idx.map((x) => [x.id, x]));
const cells = curated
  .map((c) => {
    const x = byId.get(c.id);
    if (!x) return '';
    return `<figure><img src="candidates/${x.poolFile}"><figcaption>${x.id} &middot; ${x.title.slice(0, 46)}</figcaption></figure>`;
  })
  .join('');

const html = `<!doctype html><meta charset="utf-8">
<style>
body{background:#111;color:#ddd;font:12px system-ui;margin:0;padding:8px}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
figure{margin:0}
img{width:100%;height:220px;object-fit:cover;display:block;background:#222}
figcaption{font-size:11px;padding:3px 0;overflow:hidden;height:30px}
</style><main>${cells}</main>`;

fs.writeFileSync(path.join(ROOT, '.data/review.html'), html);
console.log('review sheet:', curated.length, 'frames');
