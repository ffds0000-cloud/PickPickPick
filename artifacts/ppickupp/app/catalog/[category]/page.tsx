import type { Metadata } from 'next';
import { articles, articlePath } from '@/lib/articles';
import { PremiumHero } from '@/components/premium-hero';
import { categoryHeroScene } from '@/lib/premium-scenes';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogSelectionLinks } from '@/components/catalog-selection-links';
import { CatalogBrowser } from '@/components/catalog-browser';
import { Icon } from '@/components/icons';
import { breadcrumbSchema, pageMetadata, schemaJson } from '@/lib/seo';
import { catalogPageNumber, catalogPagePath, catalogPageSize, categories, categoryMap } from '@/lib/catalog-meta';

import { getCatalogCategoryProducts, resolveCatalogVehicle, type CatalogVehicleQuery } from '@/lib/products';
import { bodyAccessoriesPath, bodyAccessoriesTitle } from '@/lib/body-accessories';

const categorySeo: Record<string, [string, string]> = {
  "rollety": [
    "Роллеты на кузов пикапа — электрические и механические",
    "Подберите роллету на кузов пикапа по марке и модели. Сравните электрический и ручной привод, проверьте длину кузова и цену комплекта."
  ],
  "kryshki": [
    "Секционные крышки кузова пикапа",
    "Крышки для кузова пикапа на 3, 4 и 5 секций. Выберите модель автомобиля и сравните материалы, конструкцию и цены."
  ],
  "kungi": [
    "Кунги для пикапов — экспедиционные и туристические",
    "Подберите кунг для кузова пикапа по марке и модели. Сравните варианты остекления, доступ к грузу и характеристики моделей."
  ],
  "dugi": [
    "Дуги и каркасы в кузов пикапа",
    "Защитные и экспедиционные дуги в кузов пикапа. Сравните варианты крепления и подберите каркас с учётом установленной роллеты или крышки."
  ],
  "diski": [
    "Колёсные диски для пикапов",
    "Колёсные диски для пикапов с подбором по диаметру, вылету, ширине и разболтовке. Сравните характеристики и цены."
  ],
  "vkladysh": [
    "Вкладыши в кузов пикапа",
    "Подберите защитный вкладыш в кузов пикапа по марке и модели. Вкладыши для Great Wall Poer, JAC T6, T8, T9, Sollers ST9, Changan Hunter Plus и Dodge RAM 1500."
  ],
  "tyuning": [
    "Внешний тюнинг пикапов — бамперы и обвесы",
    "Силовые бамперы, обвесы и детали внешнего тюнинга пикапов. Проверьте применяемость по модели автомобиля и характеристики по карточке."
  ],
  "ekspediciya": [
    "Туризм и экспедиции — оборудование для пикапов",
    "Автомобильные палатки, маркизы, рейлинги на крышу и панели MOLLE. Подберите туристическое и экспедиционное оснащение по модели пикапа."
  ],
  "oborudovanie": [
    "Оборудование для пикапов — лебёдки и аксессуары",
    "Лебёдки, фаркопы, ящики и другое оборудование для пикапов. Сравните размеры, способы крепления и комплектации перед заказом."
  ]
};

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<CatalogVehicleQuery & { subcategory?: string; page?: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = categoryMap[category];
  if (!cat) return { title: 'Категория не найдена' };
  const [title, description] = categorySeo[cat.slug] ?? [cat.title, cat.subtitle];
  const { brand, vehicle, model, subcategory, page: requestedPage } = await searchParams;
  const filtered = Boolean(brand || vehicle || model || subcategory);
  const page = filtered ? 1 : catalogPageNumber(requestedPage);
  return pageMetadata(catalogPagePath('/catalog/' + cat.slug, page), {
    title: page > 1 ? title + ' — страница ' + page : title,
    description: page > 1 ? description + ' Страница ' + page + '.' : description,
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<CatalogVehicleQuery & { subcategory?: string; page?: string }>;
}) {
  const { category } = await params;
  const cat = categoryMap[category];

  if (!cat) notFound();
  const query = await searchParams;
  const { brand, vehicle } = resolveCatalogVehicle(query);
  const subcategory = typeof query.subcategory === 'string' ? query.subcategory : undefined;
  const page = query.brand || query.model || query.vehicle || subcategory ? 1 : catalogPageNumber(query.page);
  if (page > Math.ceil(getCatalogCategoryProducts(cat.slug).length / catalogPageSize)) notFound();
  const guide = articles.find((article) => article.catalog.href === '/catalog/' + cat.slug);
  const breadcrumbs = breadcrumbSchema([
    { name: 'Главная', path: '/' },
    { name: 'Каталог', path: '/catalog' },
    { name: cat.title, path: '/catalog/' + cat.slug },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson(breadcrumbs) }} />
      <PremiumHero scene={categoryHeroScene(cat.slug)}>
        <div className="container-app py-10">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-accent">
              Главная
            </Link>
            <Icon.Chevron className="h-3 w-3" />
            <Link href="/catalog" className="hover:text-accent">
              Каталог
            </Link>
            <Icon.Chevron className="h-3 w-3" />
            {cat.slug === 'vkladysh' && (
              <>
                <Link href={bodyAccessoriesPath} className="hover:text-accent">{bodyAccessoriesTitle}</Link>
                <Icon.Chevron className="h-3 w-3" />
              </>
            )}
            <span className="text-app">{cat.title}</span>
          </nav>
          <h1 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">
            {categorySeo[cat.slug]?.[0] ?? cat.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{cat.subtitle}</p>
        </div>
      </PremiumHero>

      <CatalogBrowser key={JSON.stringify([brand, vehicle, subcategory, page])} lockedCategory={cat.slug} requestedSubcategory={subcategory} initialBrand={brand} initialVehicle={vehicle} page={page} />
      <CatalogSelectionLinks category={cat.slug} />
      {guide && (
        <aside className="container-app pb-8" aria-label="Гид по выбору">
          <Link href={articlePath(guide)} className="btn btn-outline">
            {guide.title}
            <Icon.Arrow className="size-4 shrink-0" />
          </Link>
        </aside>
      )}
    </>
  );
}
