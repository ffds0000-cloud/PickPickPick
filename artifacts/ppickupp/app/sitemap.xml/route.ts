import type { NextRequest } from 'next/server';
import { catalogSelections, selectionPath } from '@/lib/catalog-selections';
import { categories } from '@/lib/catalog-meta';
import { services } from '@/lib/content';
import { products } from '@/lib/products';
import { portfolioWorks, workPath } from '@/lib/portfolio';
import { publicPagePaths, siteOrigin } from '@/lib/seo';

export function GET(request: NextRequest) {
  const origin = siteOrigin ?? request.nextUrl.origin;
  const paths = [
    ...publicPagePaths,
    ...services.map(({ slug }) => '/service/' + slug),
    ...catalogSelections.map(({ slug }) => selectionPath(slug)),
    ...portfolioWorks.map(workPath),
    ...categories.map(({ slug }) => `/catalog/${slug}`),
    ...products.map(({ slug }) => `/product/${slug}`),
  ];
  const entries = [...new Set(paths)].map((path) => {
    const url = new URL(path, origin).href.replace(/&/g, '&amp;');
    return `<url><loc>${url}</loc></url>`;
  });

  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
