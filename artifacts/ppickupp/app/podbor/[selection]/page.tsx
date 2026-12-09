import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/product-card';
import { categoryMap } from '@/lib/catalog-meta';
import { catalogSelections, selectionCategories, selectionFilters, selectionPath } from '@/lib/catalog-selections';
import { breadcrumbSchema, pageMetadata, schemaJson, siteLink } from '@/lib/seo';
import { plural } from '@/lib/utils';

type PageProps = { params: Promise<{ selection: string }> };

async function getSelection(params: PageProps['params']) {
  const { selection: slug } = await params;
  const selection = catalogSelections.find((entry) => entry.slug === slug);
  if (!selection) notFound();
  return selection;
}

export function generateStaticParams() {
  return catalogSelections.map(({ slug }) => ({ selection: slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const selection = await getSelection(params);
  return pageMetadata(selectionPath(selection.slug), { title: selection.title, description: selection.description });
}

export default async function SelectionPage({ params }: PageProps) {
  const selection = await getSelection(params);
  const category = selection.category ? categoryMap[selection.category] : undefined;
  const shown = selection.items.slice(0, 24);
  const related = catalogSelections.filter((entry) => entry.slug !== selection.slug &&
    entry.vehicles.some((vehicle) => selection.vehicles.includes(vehicle)));
  const filters = selectionFilters(selection);
  const breadcrumbs = breadcrumbSchema([
    { name: 'Главная', path: '/' },
    { name: 'Каталог', path: '/catalog' },
    ...(category ? [{ name: category.title, path: '/catalog/' + category.slug }] : []),
    { name: selection.title, path: selectionPath(selection.slug) },
  ]);
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: shown.map((product, index) => ({
      '@type': 'ListItem', position: index + 1, url: siteLink('/product/' + product.slug),
    })),
  };

  return (
    <div className="container-app py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson([breadcrumbs, itemList]) }} />
      <nav aria-label="Навигация по каталогу" className="flex flex-wrap gap-3 text-sm text-muted">
        <Link href="/catalog" className="hover:text-accent">← Каталог</Link>
        {category && <Link href={'/catalog/' + category.slug} className="hover:text-accent">{category.title}</Link>}
      </nav>
      <h1 className="font-display mt-4 text-2xl font-extrabold sm:text-4xl">{selection.title}</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{selection.description}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link className="btn btn-outline" key={filter.href} href={filter.href}>{filter.name} — все товары</Link>
        ))}
      </div>
      {!category && selection.vehicles.length === 1 && (
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Разделы каталога для выбранных моделей">
          {selectionCategories(selection).map((entry) => (
            <Link key={entry.slug} href={'/catalog/' + entry.slug + '?' + new URLSearchParams({ vehicle: selection.vehicles[0] })} className="chip">
              {entry.title}
            </Link>
          ))}
        </nav>
      )}
      <p className="mt-8 text-sm text-muted">
        {selection.items.length} {plural(selection.items.length, ['товар', 'товара', 'товаров'])}
        {shown.length < selection.items.length && ' · показаны первые ' + shown.length}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} vehicle={selection.vehicles.length === 1 ? selection.vehicles[0] : undefined} />
        ))}
      </div>
      {related.length > 0 && (
        <nav className="mt-10" aria-label="Другие подборки для этих моделей">
          <h2 className="font-display text-xl font-bold">Ещё для этих моделей</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((entry) => <Link key={entry.slug} href={selectionPath(entry.slug)} className="btn btn-outline">{entry.title}</Link>)}
          </div>
        </nav>
      )}
    </div>
  );
}
