import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Icon } from '@/components/icons';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { ProductCard } from '@/components/product-card';
import { products, productMap, productWarranty } from '@/lib/products';
import { ProductGallery } from '@/components/product-gallery';
import importedDetails from '@/lib/mbm-product-details.json';

const productDetails: Record<string, { specs: Record<string, string>; paragraphs: string[] }> = importedDetails;
import { categoryMap } from '@/lib/catalog-meta';
import { formatPrice } from '@/lib/utils';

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
  return {
    title: p.title,
    description: `${p.title}. ${p.summary} Гарантия ${productWarranty}.`.slice(0, 180),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = productMap[slug];
  if (!product) notFound();

  const details = productDetails[product.id];
  if (!details) redirect(`/catalog/${product.category}`);
  const cat = categoryMap[product.category];
  const specs = { ...details.specs, Гарантия: productWarranty };
  const structuredProduct = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: details.paragraphs.join(' '),
    image: product.images,
    ...(details.specs.Артикул ? { sku: details.specs.Артикул } : {}),
    ...(!product.priceOnRequest ? {
      offers: {
        '@type': 'Offer',
        priceCurrency: 'RUB',
        price: product.price,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    } : {}),
  };
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredProduct).replace(/</g, '\\u003c'),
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
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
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
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <section>
            <h2 className="font-display text-xl font-extrabold">
              Подробнее о товаре
            </h2>
            <div className="prose-sm mt-4 space-y-3 text-sm leading-relaxed text-muted">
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

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-xl font-extrabold">
              Похожие товары
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
