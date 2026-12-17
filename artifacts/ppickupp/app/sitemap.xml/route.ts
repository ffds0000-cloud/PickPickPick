import type { NextRequest } from 'next/server';
import { articles, articlePath } from '@/lib/articles';
import { bodyAccessoriesPath } from '@/lib/body-accessories';
import { catalogSelections, selectionPath } from '@/lib/catalog-selections';
import { categories } from '@/lib/catalog-meta';
import { services } from '@/lib/content';
import { products } from '@/lib/products';
import { portfolioWorks, workPath } from '@/lib/portfolio';
import { publicPagePaths, siteOrigin } from '@/lib/seo';

export function GET(request: NextRequest) {
  const origin = siteOrigin ?? request.nextUrl.origin;
  const imagesByPath = new Map<string, readonly string[]>([
    ...articles.map((article) => [articlePath(article), [article.image]] as const),
    ...products.map((product) => ['/product/' + product.slug, product.images] as const),
    ...portfolioWorks.map((work) => [workPath(work), work.images] as const),
  ]);
  const paths = [
    ...publicPagePaths,
    bodyAccessoriesPath,
    ...articles.map(articlePath),
    ...services.map(({ slug }) => '/service/' + slug),
    ...catalogSelections.map(({ slug }) => selectionPath(slug)),
    ...portfolioWorks.map(workPath),
    ...categories.map(({ slug }) => `/catalog/${slug}`),
    ...products.map(({ slug }) => `/product/${slug}`),
  ];
  const entries = [...new Set(paths)].map((path) => {
    const url = new URL(path, origin).href.replace(/&/g, '&amp;');
    const images = [...new Set(imagesByPath.get(path) ?? [])].map((src) => {
      const imageUrl = new URL(src, origin).href.replace(/&/g, '&amp;');
      return `<image:image><image:loc>${imageUrl}</image:loc></image:image>`;
    });
    return `<url><loc>${url}</loc>${images.join('')}</url>`;
  });

  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    entries.join('\n') + '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
