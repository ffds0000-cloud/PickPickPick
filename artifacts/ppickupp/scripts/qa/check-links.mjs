/**
 * Проверяет внутренние ссылки на всех страницах: ищет 404.
 *
 * node scripts/qa/check-links.mjs [baseUrl]
 */
const base = process.argv[2] ?? 'http://localhost:3300';

const PAGES = [
  '/',
  '/catalog',
  '/catalog/rollety',
  '/catalog/kryshki',
  '/catalog/kungi',
  '/catalog/dugi',
  '/catalog/diski',
  '/catalog/vkladysh',
  '/catalog/tyuning',
  '/catalog/ekspediciya',
  '/catalog/oborudovanie',
  '/configurator',
  '/contact',
  '/portfolio',
  '/service',
  '/faq',
  '/reviews',
  '/blog',
  '/about',
  '/delivery',
  '/wholesale',
  '/privacy',
  '/login',
  '/account',
];

const seen = new Set();
const broken = [];

for (const page of PAGES) {
  let html;
  try {
    const res = await fetch(base + page);
    if (!res.ok) {
      broken.push(`${page} → ${res.status}`);
      continue;
    }
    html = await res.text();
  } catch (e) {
    broken.push(`${page} → ${e.message}`);
    continue;
  }

  const hrefs = [
    ...html.matchAll(/href="(\/[^"#?]*)"/g),
    ...html.matchAll(/href='(\/[^"#?]*)'/g),
  ].map((m) => m[1]);

  for (const href of new Set(hrefs)) {
    if (href.startsWith('/_next') || href.startsWith('/images')) continue;
    if (seen.has(href)) continue;
    seen.add(href);
    try {
      const res = await fetch(base + href, { method: 'GET' });
      if (res.status >= 400) broken.push(`${page} → ${href} (${res.status})`);
    } catch (e) {
      broken.push(`${page} → ${href} (${e.message})`);
    }
  }
}

console.log(`проверено ссылок: ${seen.size}`);
if (broken.length === 0) {
  console.log('битых ссылок нет');
} else {
  console.log(`\nбитые (${broken.length}):`);
  for (const b of broken) console.log('  ' + b);
}
