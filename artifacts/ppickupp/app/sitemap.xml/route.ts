import type { NextRequest } from 'next/server';
import { categories } from '@/lib/catalog-meta';
import { products } from '@/lib/products';

export function GET(request: NextRequest) {
  const origin = process.env.SITE_URL ?? request.nextUrl.origin;
  const paths = [
    '/',
    '/catalog',
    ...categories.map(({ slug }) => `/catalog/${slug}`),
    ...products.map(({ slug }) => `/product/${slug}`),
  ];
  const entries = paths.map((path) => {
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
