import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import Link from 'next/link';
import { CatalogBrowser } from '@/components/catalog-browser';
import { VehicleFinder } from '@/components/vehicle-finder';
import { Icon } from '@/components/icons';
import { categories } from '@/lib/catalog-meta';
import { catalogBrandName, catalogBrands, catalogVehicles } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Каталог оборудования',
  description:
    'Роллеты, кунги, крышки кузова, дуги, диски и экспедиционное оборудование для пикапов. Подбор по марке и модели.',
};

export default async function CatalogPage({ searchParams }: {
  searchParams: Promise<{ brand?: string; vehicle?: string }>;
}) {
  const query = await searchParams;
  const vehicleQuery = typeof query.vehicle === 'string' ? query.vehicle.replace(/^RAM /i, 'Dodge ') : undefined;
  const legacyMatches = typeof vehicleQuery === 'string'
    ? catalogVehicles.filter((entry) => entry.label.startsWith(vehicleQuery + ' '))
    : [];
  const vehicle = catalogVehicles.find((entry) => entry.label === vehicleQuery) ??
    (legacyMatches.length === 1 ? legacyMatches[0] : undefined);
  const brand = vehicle?.brand ?? catalogBrands.find((entry) => entry === query.brand || catalogBrandName(entry) === query.brand) ?? '';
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

          <div className="mt-6 flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/catalog/${c.slug}`}
                className="chip"
              >
                {c.title}
              </Link>
            ))}
          </div>
        </div>
      </PremiumHero>

      <CatalogBrowser key={brand + vehicle?.label} initialBrand={brand} initialVehicle={vehicle?.label} />

      <section className="container-app pb-14">
        <div className="mx-auto max-w-3xl">
          <VehicleFinder />
        </div>
      </section>
    </>
  );
}
