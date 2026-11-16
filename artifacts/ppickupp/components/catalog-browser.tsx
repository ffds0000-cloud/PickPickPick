'use client';

import { useMemo, useState } from 'react';
import { products } from '@/lib/products';
import { brands, vehicleLookup } from '@/lib/catalog-meta';
import { applyFilters, priceBounds, countActiveFilters } from '@/lib/filters';
import type { SortKey } from '@/lib/filters';
import { ProductCard } from './product-card';
import { Icon } from './icons';
import { cn, plural } from '@/lib/utils';

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating', label: 'По рейтингу' },
];

export function CatalogBrowser({
  lockedCategory,
  showCategoryFilter = false,
}: {
  lockedCategory?: string;
  showCategoryFilter?: boolean;
}) {
  const [brand, setBrand] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [maxPrice, setMaxPrice] = useState(priceBounds.max);
  const [minPrice, setMinPrice] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<SortKey>('default');
  const [panelOpen, setPanelOpen] = useState(false);

  const modelsForBrand = useMemo(() => {
    if (!brand) return [];
    return vehicleLookup.filter((v) => v.brand === brand);
  }, [brand]);

  const filtered = useMemo(
    () =>
      applyFilters(products, {
        category: lockedCategory,
        brand: brand || undefined,
        vehicle: vehicle || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice >= priceBounds.max ? undefined : maxPrice,
        inStock: inStock || undefined,
        sort,
      }),
    [lockedCategory, brand, vehicle, minPrice, maxPrice, inStock, sort],
  );

  const active = countActiveFilters({
    brand: brand || undefined,
    vehicle: vehicle || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice >= priceBounds.max ? undefined : maxPrice,
    inStock: inStock || undefined,
  });

  const reset = () => {
    setBrand('');
    setVehicle('');
    setMinPrice(0);
    setMaxPrice(priceBounds.max);
    setInStock(false);
  };

  return (
    <div className="container-app py-8">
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
                <option value="">Все марки</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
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
                  {brand ? 'Сначала марка' : 'Сначала марка'}
                </option>
                {modelsForBrand.map((m) => (
                  <option key={m.label} value={m.label}>
                    {m.model}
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
                  max={priceBounds.max}
                  placeholder="от"
                  onChange={(e) =>
                    setMinPrice(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="field !px-2.5"
                />
                <span className="text-subtle">—</span>
                <input
                  type="number"
                  value={maxPrice >= priceBounds.max ? '' : maxPrice}
                  min={0}
                  max={priceBounds.max}
                  placeholder="до"
                  onChange={(e) =>
                    setMaxPrice(
                      Math.min(priceBounds.max, Number(e.target.value) || 0),
                    )
                  }
                  className="field !px-2.5"
                />
              </div>
              <input
                type="range"
                min={0}
                max={priceBounds.max}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent)]"
                aria-label="Максимальная цена"
              />
            </div>

            {/* stock */}
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span className="text-sm text-app">Только в наличии</span>
            </label>

            {showCategoryFilter && (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-app">Категории</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="chip" data-active="true">
                    Все
                  </span>
                </div>
              </div>
            )}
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
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
