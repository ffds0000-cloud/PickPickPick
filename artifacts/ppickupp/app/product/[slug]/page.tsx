import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { RelatedProductsCarousel } from '@/components/related-products-carousel';
import { catalogVehicles, catalogBrandName, products, productMap, productWarranty } from '@/lib/products';
import { ProductGallery } from '@/components/product-gallery';
import { getProductContent } from '@/lib/product-content';
import { breadcrumbSchema, pageMetadata, schemaJson, siteLink } from '@/lib/seo';
import { categoryMap } from '@/lib/catalog-meta';
import { catalogSelections, selectionPath } from '@/lib/catalog-selections';
import { formatPrice } from '@/lib/utils';

function displayVehicle(label: string) {
  const option = catalogVehicles.find((entry) => entry.label === label);
  return option ? catalogBrandName(option.brand) + ' ' + option.name : label;
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = productMap[slug];
  if (!p) return { title: 'Товар не найден' };
  const content = getProductContent(p);
  return pageMetadata('/product/' + p.slug, {
    title: content.title,
    description: content.description,
    openGraph: { images: p.images.slice(0, 1).map(siteLink) },
  });
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ vehicle?: string }>;
}) {
  const { slug } = await params;
  const product = productMap[slug];
  if (!product) notFound();

  const details = getProductContent(product);
  const cat = categoryMap[product.category];
  const specs = { ...details.specs, Гарантия: productWarranty };
  const structuredProduct = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: details.paragraphs.join(' '),
    url: siteLink('/product/' + product.slug),
    image: product.images.map(siteLink),
    sku: details.specs.Артикул || product.id,
    ...(!product.priceOnRequest ? {
      offers: {
        '@type': 'Offer',
        url: siteLink('/product/' + product.slug),
        priceCurrency: 'RUB',
        seller: { '@type': 'Organization', name: 'Pickup King' },
        price: product.price,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    } : {}),
  };
  const { vehicle: requestedVehicle } = await searchParams;
  const matchedVehicles = catalogVehicles.filter(({ label }) => product.compatible.includes(label));
  const selectedVehicle = catalogVehicles.find(({ label }) => label === requestedVehicle &&
    (product.universal || product.compatible.includes(label)));
  const vehicle = (selectedVehicle ?? matchedVehicles[0])?.label;
  const related = vehicle ? products
    .filter((candidate) => candidate.id !== product.id && candidate.compatible.includes(vehicle))
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 10) : [];
  const selectionLinks = catalogSelections.filter((selection) =>
    (!selection.category || selection.category === product.category) &&
    selection.vehicles.some((model) => product.compatible.includes(model)),
  ).slice(0, 3);
  const breadcrumbs = breadcrumbSchema([
    { name: 'Главная', path: '/' },
    { name: 'Каталог', path: '/catalog' },
    ...(cat ? [{ name: cat.title, path: '/catalog/' + cat.slug }] : []),
    { name: product.title, path: '/product/' + product.slug },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: schemaJson([structuredProduct, breadcrumbs]),
      }} />
      <div className="container-app pt-6">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-accent">
            Главная
          </Link>
          <Icon.Chevron className="h-3 w-3" />
          <Link href="/catalog" className="hover:text-accent">
            Каталог
          </Link>
          {cat && (
            <>
              <Icon.Chevron className="h-3 w-3" />
              <Link href={`/catalog/${cat.slug}`} className="hover:text-accent">
                {cat.title}
              </Link>
            </>
          )}
          <Icon.Chevron className="h-3 w-3" />
          <span className="min-w-0 break-words text-app">{product.title}</span>
        </nav>
      </div>

      <article className="container-app py-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
          <ProductGallery images={product.images} title={product.title} />

          {/* info */}
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-accent uppercase">
              {product.subcategory}
            </p>
            <h1 className="font-display mt-2 text-2xl leading-tight font-extrabold sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Icon.Check className="h-4 w-4 text-moss" />
                {product.stock > 0
                  ? 'В наличии'
                  : 'Под заказ'}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {product.summary}
            </p>

            <div className="mt-6 rounded-card border border-line bg-elevated p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  {product.oldPrice && (
                    <p className="text-sm text-subtle line-through">
                      {formatPrice(product.oldPrice)}
                    </p>
                  )}
                  <p className="font-display text-3xl leading-none font-extrabold">
                    {product.priceOnRequest ? 'Цена по запросу' : formatPrice(product.price)}
                  </p>
                </div>
                {!product.priceOnRequest && <span className="text-xs text-muted">за {product.unit}</span>}
              </div>

              <div className="mt-4 space-y-2">
                {product.priceOnRequest ? (
                  <Link href="/contact" className="btn btn-accent w-full">Уточнить цену</Link>
                ) : <AddToCartButton product={product} />}
                <Link href="/contact" className="btn btn-outline w-full">
                  Запросить установку
                </Link>
              </div>

              <ul className="mt-4 space-y-2 border-t border-line pt-4 text-xs text-muted">
                <li className="flex items-center gap-2">
                  <Icon.Truck className="h-4 w-4 shrink-0 text-steel" />
                  Доставка по РФ, от 2 дней
                </li>
                <li className="flex items-center gap-2">
                  <Icon.Shield className="h-4 w-4 shrink-0 text-steel" />
                  Гарантия {productWarranty}
                </li>
                <li className="flex items-center gap-2">
                  <Icon.Wrench className="h-4 w-4 shrink-0 text-steel" />
                  Установка в 32 городах от 12 000 ₽
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* tabs: description + specs */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:mt-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
          <section>
            <h2 className="font-display text-xl font-extrabold">
              Подробнее о товаре
            </h2>
            <div className="mt-4 space-y-3 rounded-card border border-line bg-elevated px-4 py-4 text-sm leading-relaxed text-muted">
              {details.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold">Характеристики</h2>
            <dl className="mt-4 overflow-hidden rounded-card border border-line bg-elevated">
              {Object.entries(specs).map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5 text-sm last:border-0"
                >
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {selectionLinks.length > 0 && (
          <nav className="mt-8" aria-labelledby="product-selections">
            <h2 id="product-selections" className="font-display text-lg font-bold">Подборки для этой модели</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectionLinks.map((selection) => (
                <Link key={selection.slug} href={selectionPath(selection.slug)} className="btn btn-outline">
                  {selection.title}
                </Link>
              ))}
            </div>
          </nav>
        )}

        {vehicle ? (
          <section className="mt-14" aria-labelledby="related-products">
            <h2 id="related-products" className="font-display text-xl font-extrabold">Похожие товары</h2>
            <p className="mt-1 text-sm text-muted">Для {displayVehicle(vehicle)}</p>
            {matchedVehicles.length > 1 && (
              <nav className="mt-3 flex flex-wrap gap-2" aria-label="Автомобиль для подбора похожих товаров">
                {matchedVehicles.map((option) => (
                  <Link key={option.label} href={{ pathname: '/product/' + product.slug, query: { vehicle: option.label }, hash: 'related-products' }}
                    className="chip" data-active={option.label === vehicle} aria-current={option.label === vehicle ? 'true' : undefined}>
                    {displayVehicle(option.label)}
                  </Link>
                ))}
              </nav>
            )}
            {related.length > 0 ? (
              <RelatedProductsCarousel key={vehicle} products={related} vehicle={vehicle} />
            ) : (
              <p className="mt-4 text-sm text-muted">Других товаров для этой модели пока нет в каталоге.</p>
            )}
          </section>
        ) : (
          <section className="mt-14" aria-labelledby="related-products">
            <h2 id="related-products" className="font-display text-xl font-extrabold">Похожие товары</h2>
            <Link href="/catalog" className="btn btn-outline mt-4">Подобрать товары по автомобилю</Link>
          </section>
        )}
      </article>
    </>
  );
}
