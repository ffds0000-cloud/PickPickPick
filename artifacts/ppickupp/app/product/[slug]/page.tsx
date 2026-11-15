import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { ProductCard } from '@/components/product-card';
import { products, productMap } from '@/lib/products';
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
  return { title: p.title, description: p.summary };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = productMap[slug];
  if (!product) notFound();

  const cat = categoryMap[product.category];
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  return (
    <>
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
          <span className="truncate text-app">{product.title}</span>
        </nav>
      </div>

      <article className="container-app py-8">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          {/* visual */}
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-sunken blueprint">
              <div className="absolute inset-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 200 110"
                  className="h-2/5 w-2/5 text-steel/50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M18 88h164" />
                  <path d="M24 88V62c0-3 2-5 5-5h142c3 0 5 2 5 5v26" />
                  <path d="M52 57v31M84 57v31M116 57v31M148 57v31" />
                  <path d="M24 62h152v-9H24z" />
                </svg>
              </div>
              <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                {product.badges.map((b) => (
                  <span
                    key={b}
                    className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-accent-fg uppercase"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {['Общий вид', 'Крепление', 'В кузове'].map((t) => (
                <div
                  key={t}
                  className="grid aspect-[4/3] place-items-center rounded-lg border border-line bg-sunken text-[11px] text-subtle"
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* info */}
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-accent uppercase">
              {product.subcategory}
            </p>
            <h1 className="font-display mt-2 text-2xl leading-tight font-extrabold sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1">
                <Icon.Star className="h-4 w-4 text-accent" />
                <span className="font-semibold">{product.rating}</span>
                <span className="text-muted">({product.reviews} отзывов)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Icon.Check className="h-4 w-4 text-moss" />
                {product.stock > 0
                  ? `В наличии: ${product.stock} шт.`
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
                    {formatPrice(product.price)}
                  </p>
                </div>
                <span className="text-xs text-muted">за {product.unit}</span>
              </div>

              <div className="mt-4 space-y-2">
                <AddToCartButton product={product} />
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
                  Гарантия {product.specs['Гарантия'] ?? '2 года'}
                </li>
                <li className="flex items-center gap-2">
                  <Icon.Wrench className="h-4 w-4 shrink-0 text-steel" />
                  Установка в 32 городах от 12 000 ₽
                </li>
              </ul>
            </div>

            {/* compatibility */}
            <div className="mt-6">
              <p className="section-label">Совместимость</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.compatible.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs text-app"
                  >
                    {c}
                  </span>
                ))}
              </div>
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
              <p>{product.summary}</p>
              <p>
                Оборудование спроектировано под типовые посадочные места
                пикапов и устанавливается без сверления рамы там, где это
                возможно. Крепёж и герметик входят в комплект.
              </p>
              <p>
                Если ваша модификация кузова отличается от стандартной, мы
                изготовим по вашим размерам — срок и стоимость согласуем до
                начала работ.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold">Характеристики</h2>
            <dl className="mt-4 overflow-hidden rounded-card border border-line bg-elevated">
              {Object.entries(product.specs).map(([k, v]) => (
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
