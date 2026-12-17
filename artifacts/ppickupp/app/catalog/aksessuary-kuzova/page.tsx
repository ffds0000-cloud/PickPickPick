import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogBrowser } from '@/components/catalog-browser';
import { PremiumHero } from '@/components/premium-hero';
import { bodyAccessoriesPath, bodyAccessoriesTitle, bodyAccessoryProducts } from '@/lib/body-accessories';
import { catalogPageNumber, catalogPagePath, catalogPageSize } from '@/lib/catalog-meta';
import { resolveCatalogVehicle, type CatalogVehicleQuery } from '@/lib/products';
import { pageMetadata } from '@/lib/seo';

const description = 'Вкладыши, поворотные боксы, панели MOLLE, фаркопы и другие аксессуары для кузова пикапа с подбором по марке и модели.';
type Props = { searchParams: Promise<CatalogVehicleQuery & { page?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const query = await searchParams;
  const filtered = Boolean(query.brand || query.model || query.vehicle);
  const page = filtered ? 1 : catalogPageNumber(query.page);
  return pageMetadata(catalogPagePath(bodyAccessoriesPath, page), {
    title: bodyAccessoriesTitle + ' пикапа' + (page > 1 ? ' — страница ' + page : ''),
    description,
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function BodyAccessoriesPage({ searchParams }: Props) {
  const query = await searchParams;
  const page = query.brand || query.model || query.vehicle ? 1 : catalogPageNumber(query.page);
  if (page > Math.ceil(bodyAccessoryProducts.length / catalogPageSize)) notFound();
  const { brand, vehicle } = resolveCatalogVehicle(query);

  return (
    <>
      <PremiumHero scene="installation">
        <div className="container-app py-10">
          <nav aria-label="Хлебные крошки" className="flex flex-wrap gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-accent">Главная</Link>
            <span aria-hidden="true">/</span>
            <Link href="/catalog" className="hover:text-accent">Каталог</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{bodyAccessoriesTitle}</span>
          </nav>
          <h1 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">{bodyAccessoriesTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>
        </div>
      </PremiumHero>
      <CatalogBrowser
        key={JSON.stringify([brand, vehicle, page])}
        collection={{ path: bodyAccessoriesPath, products: bodyAccessoryProducts }}
        initialBrand={brand}
        initialVehicle={vehicle}
        page={page}
      />
    </>
  );
}
