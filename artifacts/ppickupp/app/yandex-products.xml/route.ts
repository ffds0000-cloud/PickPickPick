import type { NextRequest } from 'next/server';
import { categories } from '@/lib/catalog-meta';
import { products } from '@/lib/products';
import { siteOrigin } from '@/lib/seo';

function xml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char] ?? char);
}

export function GET(request: NextRequest) {
  const origin = siteOrigin ?? request.nextUrl.origin;
  const categoryIds = new Map(categories.map(({ slug }, index) => [slug, index + 1]));
  const categoryElements = categories.map(({ slug, title }) =>
    '<category id="' + categoryIds.get(slug) + '">' + xml(title) + '</category>');
  const offers = products
    .filter((product) => product.stock > 0 && !product.priceOnRequest && product.price > 0 &&
      product.images.length > 0 && categoryIds.has(product.category))
    .map((product) => {
      const offer = [
        '<offer id="' + xml(product.id) + '" available="true">',
        '<url>' + xml(new URL('/product/' + product.slug, origin).href) + '</url>',
        '<price>' + product.price + '</price>',
        ...(product.oldPrice && product.oldPrice > product.price ? ['<oldprice>' + product.oldPrice + '</oldprice>'] : []),
        '<currencyId>RUR</currencyId>',
        '<categoryId>' + categoryIds.get(product.category) + '</categoryId>',
        ...product.images.slice(0, 5).map((src) => '<picture>' + xml(new URL(src, origin).href) + '</picture>'),
        '<name>' + xml(product.title) + '</name>',
        ...(product.summary ? ['<description>' + xml(product.summary) + '</description>'] : []),
        '</offer>',
      ];
      return offer.join('');
    });

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<yml_catalog date="' + new Date().toISOString().replace(/\.\d{3}Z$/, '+00:00') + '">',
    '<shop><name>Pickup King</name><company>Pickup King</company><url>' + xml(origin) + '</url>',
    '<currencies><currency id="RUR" rate="1"/></currencies>',
    '<categories>' + categoryElements.join('') + '</categories>',
    '<offers>' + offers.join('\n') + '</offers>',
    '</shop></yml_catalog>',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
