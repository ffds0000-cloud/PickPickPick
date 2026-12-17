import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CatalogSelectionLinks } from '@/components/catalog-selection-links';
import { CatalogBrowser } from '@/components/catalog-browser';
import { VehicleFinder } from '@/components/vehicle-finder';
import { Icon } from '@/components/icons';
import { catalogPageNumber, catalogPagePath, catalogPageSize, categories } from '@/lib/catalog-meta';
import { products, resolveCatalogVehicle, type CatalogVehicleQuery } from '@/lib/products';
import { bodyAccessoriesPath, bodyAccessoriesTitle } from '@/lib/body-accessories';

const categoryPhotos: Record<string, string> = {
  rollety: '/images/catalog-sections/rollety.jpg',
  kungi: '/images/mbm/7817.webp',
  tyuning: '/images/mbm/3699.png',
  kryshki: '/images/catalog-sections/kryshki.webp',
  dugi: '/images/catalog-sections/dugi.webp',
  diski: '/images/catalog-sections/diski.webp',
  vkladysh: '/images/catalog-sections/vkladysh.webp',
  ekspediciya: '/images/catalog-sections/ekspediciya.webp',
  oborudovanie: '/images/catalog-sections/oborudovanie.webp',
};

const catalogMetadata = {
  title: "Оборудование для пикапов — каталог и цены",
  description: "Подберите роллету на кузов пикапа, кунг, секционную крышку, дугу или другое оборудование. В каталоге Pickup King есть фильтр по марке и модели автомобиля.",
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<CatalogVehicleQuery & { page?: string }> }) {
  const { brand, vehicle, model, page: requestedPage } = await searchParams;
  const filtered = Boolean(brand || vehicle || model);
  const page = filtered ? 1 : catalogPageNumber(requestedPage);
  return pageMetadata(catalogPagePath('/catalog', page), {
    ...catalogMetadata,
    ...(page > 1 ? { title: catalogMetadata.title + ' — страница ' + page, description: catalogMetadata.description + ' Страница ' + page + '.' } : {}),
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function CatalogPage({ searchParams }: {
  searchParams: Promise<CatalogVehicleQuery & { page?: string }>;
}) {
  const query = await searchParams;
  const { brand, vehicle } = resolveCatalogVehicle(query);
  const page = query.brand || query.model || query.vehicle ? 1 : catalogPageNumber(query.page);
  if (page > Math.ceil(products.length / catalogPageSize)) notFound();
  return (
    <>
      <PremiumHero scene="installation">
        <div className="container-app py-10">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-accent">
              Главная
            </Link>
            <Icon.Chevron className="h-3 w-3" />
            <span className="text-app">Каталог</span>
          </nav>
          <h1 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">
            Каталог оборудования
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Используйте фильтры или мастер подбора — мы покажем только то, что
            совместимо с вашим пикапом.
          </p>

        </div>
      </PremiumHero>

      <nav className="container-app pt-8" aria-labelledby="catalog-sections">
        <h2 id="catalog-sections" className="font-display text-xl font-extrabold sm:text-2xl">
          Разделы каталога
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={category.slug === 'vkladysh' ? bodyAccessoriesPath : `/catalog/${category.slug}`}
              className="group flex flex-col overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="relative aspect-[2/1] overflow-hidden bg-white">
                <Image
                  src={categoryPhotos[category.slug]}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className={`object-contain p-2 sm:p-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105 ${
                    category.slug === 'tyuning' ? 'translate-y-[11%]' : ''
                  }`}
                />
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-2 py-3 sm:px-5 sm:py-4">
                <span className="font-display min-w-0 text-xs font-bold leading-tight wrap-anywhere sm:text-lg">
                  {category.slug === 'vkladysh' ? bodyAccessoriesTitle : category.title}
                </span>
                <Icon.Arrow className="hidden size-4 shrink-0 text-muted group-hover:text-accent min-[480px]:block" />
              </div>
            </Link>
          ))}
        </div>
      </nav>

      <CatalogBrowser key={JSON.stringify([brand, vehicle, page])} initialBrand={brand} initialVehicle={vehicle} page={page} />
      <CatalogSelectionLinks />

      <section className="container-app pb-14">
        <VehicleFinder />
      </section>
    </>
  );
}
