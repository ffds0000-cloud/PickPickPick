'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { catalogPagePath, catalogPageSize } from '@/lib/catalog-meta';
import { catalogBrandName, catalogBrands, catalogPriceMax, catalogVehicles, getCatalogCategoryProducts, products } from '@/lib/products';
import { applyFilters, countActiveFilters } from '@/lib/filters';
import type { SortKey } from '@/lib/filters';
import { ProductCard } from './product-card';
import { Icon } from './icons';
import { cn, plural } from '@/lib/utils';
import type { Product } from '@/lib/types';

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
];
const priceFirstCategories = new Set(['kryshki', 'kungi', 'dugi']);

export function CatalogBrowser({
  lockedCategory,
  requestedSubcategory,
  page = 1,
  initialBrand = '',
  initialVehicle = '',
  collection,
}: {
  lockedCategory?: string;
  requestedSubcategory?: string;
  page?: number;
  initialBrand?: string;
  initialVehicle?: string;
  collection?: { path: string; products: Product[] };
}) {
  const [brand, setBrand] = useState(initialBrand);
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [maxPrice, setMaxPrice] = useState(catalogPriceMax);
  const [minPrice, setMinPrice] = useState(0);
  const [sort, setSort] = useState<SortKey>(
    lockedCategory && priceFirstCategories.has(lockedCategory) ? 'price-asc' : 'default',
  );
  const [panelOpen, setPanelOpen] = useState(false);

  const [visible, setVisible] = useState(catalogPageSize);
  const categoryProducts = collection?.products ?? (lockedCategory
    ? getCatalogCategoryProducts(lockedCategory)
    : products);
  const subcategory = categoryProducts.find((product) => product.subcategory === requestedSubcategory)?.subcategory;
  const modelsForBrand = catalogVehicles.filter((vehicle) => vehicle.brand === brand);

  const filtered = useMemo(
    () => {
      const defaultRollerOrder = lockedCategory === 'rollety' && sort === 'default';
      const matches = applyFilters(subcategory ? categoryProducts.filter((product) => product.subcategory === subcategory) : categoryProducts, {
        brand: brand || undefined,
        vehicle: vehicle || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice >= catalogPriceMax ? undefined : maxPrice,
        sort: defaultRollerOrder ? 'price-asc' : sort,
      });
      if (!defaultRollerOrder) return matches;

      const deferred = matches.filter((product) => !product.priceOnRequest && product.price === 58_000);
      const ordered = matches.filter((product) => !deferred.includes(product));
      const insertAt = ordered.findLastIndex((product) => !product.priceOnRequest && product.price <= 60_000) + 1;
      ordered.splice(insertAt, 0, ...deferred);
      return ordered;
    },
    [categoryProducts, subcategory, brand, vehicle, minPrice, maxPrice, sort, lockedCategory],
  );

  useEffect(() => setVisible(catalogPageSize), [filtered]);

  const active = countActiveFilters({
    brand: brand || undefined,
    vehicle: vehicle || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice >= catalogPriceMax ? undefined : maxPrice,
  });

  const canPaginate = !subcategory && active === 0;
  const currentPage = canPaginate ? page : 1;
  const offset = (currentPage - 1) * catalogPageSize;
  const pageCount = Math.ceil(filtered.length / catalogPageSize);
  const paginationPath = collection?.path ?? (lockedCategory ? '/catalog/' + lockedCategory : '/catalog');

  const reset = () => {
    setBrand('');
    setVehicle('');
    setMinPrice(0);
    setMaxPrice(catalogPriceMax);
  };

  return (
    <div className="container-app py-8">
      {subcategory && <h2 className="font-display mb-4 text-xl font-bold">{subcategory}</h2>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Найдено{' '}
          <span className="font-display font-extrabold text-app">
            {filtered.length}
          </span>{' '}
          {plural(filtered.length, ['товар', 'товара', 'товаров'])}
        </p>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            onClick={() => setPanelOpen((v) => !v)}
            className="btn btn-outline lg:hidden"
          >
            <Icon.Filter className="h-4 w-4" />
            Фильтры
            {active > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-fg">
                {active}
              </span>
            )}
          </button>

          <label className="flex items-center gap-2 text-xs text-muted">
            <span className="hidden sm:inline">Сортировка</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="field !w-auto !py-2 !text-xs"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[17rem_1fr]">
        {/* ---- filters ---- */}
        <aside
          className={cn(
            'lg:block',
            panelOpen ? 'block' : 'hidden',
          )}
        >
          <div className="sticky top-24 space-y-5 rounded-card border border-line bg-elevated p-4 shadow-card">
            <div className="flex items-center justify-between">
              <p className="section-label">Фильтры</p>
              {active > 0 && (
                <button
                  onClick={reset}
                  className="text-xs text-accent hover:underline"
                >
                  Сбросить
                </button>
              )}
            </div>

            {/* brand */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-app">
                Марка
              </label>
              <select
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value);
                  setVehicle('');
                }}
                className="field"
              >
                <option value="">Выберите марку</option>
                {catalogBrands.map((b) => (
                  <option key={b} value={b}>
                    {catalogBrandName(b)}
                  </option>
                ))}
              </select>
            </div>

            {/* model */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-app">
                Модель
              </label>
              <select
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                disabled={!brand}
                className="field disabled:opacity-50"
              >
                <option value="">
                  {brand ? 'Выберите модель' : 'Сначала марку'}
                </option>
                {modelsForBrand.map((m) => (
                  <option key={m.label} value={m.label}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* price */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-app">
                Цена, ₽
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={minPrice || ''}
                  min={0}
                  max={catalogPriceMax}
                  placeholder="от"
                  onChange={(e) =>
                    setMinPrice(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="field !px-2.5"
                />
                <span className="text-subtle">—</span>
                <input
                  type="number"
                  value={maxPrice >= catalogPriceMax ? '' : maxPrice}
                  min={0}
                  max={catalogPriceMax}
                  placeholder="до"
                  onChange={(e) =>
                    setMaxPrice(
                      Math.min(catalogPriceMax, Number(e.target.value) || 0),
                    )
                  }
                  className="field !px-2.5"
                />
              </div>
              <input
                type="range"
                min={0}
                max={catalogPriceMax}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent)]"
                aria-label="Максимальная цена"
              />
            </div>

          </div>
        </aside>

        {/* ---- grid ---- */}
        <div>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-line-strong py-20 text-center">
              <Icon.Filter className="h-10 w-10 text-subtle" />
              <p className="text-sm text-muted">
                По выбранным параметрам ничего не нашлось. Попробуйте изменить
                фильтры или сбросить их.
              </p>
              <button onClick={reset} className="btn btn-accent">
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.slice(offset, offset + visible).map((p) => (
                  <ProductCard key={p.id} product={p} vehicle={vehicle} />
                ))}
              </div>
              {offset + visible < filtered.length && (
                <button className="btn btn-outline mx-auto mt-6 flex" onClick={() => setVisible((n) => n + catalogPageSize)}>
                  Показать ещё
                </button>
              )}
              {canPaginate && pageCount > 1 && (
                <nav aria-label="Страницы каталога" className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {currentPage > 1 && (
                    <Link href={catalogPagePath(paginationPath, currentPage - 1)} className="btn btn-outline" rel="prev">
                      Назад
                    </Link>
                  )}
                  <span className="text-sm text-muted">Страница {currentPage} из {pageCount}</span>
                  {currentPage < pageCount && (
                    <Link href={catalogPagePath(paginationPath, currentPage + 1)} className="btn btn-outline" rel="next">
                      Следующая страница
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
