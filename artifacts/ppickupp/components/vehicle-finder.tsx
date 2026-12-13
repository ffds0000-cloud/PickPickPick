'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { catalogBrandName, catalogBrands, catalogVehicles, products } from '@/lib/products';
import { categories, categoryMap } from '@/lib/catalog-meta';
import { applyFilters } from '@/lib/filters';
import { ProductCard } from './product-card';
import { Icon } from './icons';
import { cn, plural } from '@/lib/utils';
import styles from './vehicle-finder.module.css';

type Step = 1 | 2 | 3;
const RESULT_PREVIEW_LIMIT = 12;
const VEHICLE_TILE_CLASS = cn('btn btn-accent min-h-12 min-w-0 !whitespace-normal !px-2.5 !py-2 text-center !text-sm !leading-tight wrap-anywhere sm:!px-3 sm:!text-base', styles.animatedControl);
const FINDER_ACTION_CLASS = cn('btn btn-accent min-h-11 w-full min-w-0 !px-2 !py-1 !text-sm', styles.animatedControl);

export function VehicleFinder({ compact = false, categorySlugs, intro }: {
  compact?: boolean;
  categorySlugs?: string[];
  intro?: ReactNode;
}) {
  const [step, setStep] = useState<Step>(1);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState('');

  const brandList = catalogBrands;
  const models = useMemo(
    () => catalogVehicles.filter((v) => v.brand === brand),
    [brand],
  );

  const modelName = models.find((entry) => entry.label === model)?.name;

  const matches = useMemo(() => {
    if (!brand) return [];
    const candidates = categorySlugs ? products.filter((p) => categorySlugs.includes(p.category)) : products;
    return applyFilters(candidates, { brand, vehicle: model || undefined });
  }, [brand, model, categorySlugs]);

  const availableCategories = categories.filter(({ slug }) => matches.some((product) => product.category === slug));
  const results = category ? matches.filter((product) => product.category === category) : matches;

  const reset = () => {
    setStep(1);
    setCategory('');
    setBrand('');
    setModel('');
  };

  const catalogHref = model ? `/catalog?vehicle=${encodeURIComponent(model)}` : `/catalog?brand=${encodeURIComponent(brand)}`;

  if (compact) {
    return (
      <div className="rounded-card border border-line bg-elevated p-4 shadow-card">
        <p className="section-label">Подбор по автомобилю</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setModel('');
            }}
            className="field"
          >
            <option value="">Марка</option>
            {brandList.map((b) => (
              <option key={b} value={b}>
                {catalogBrandName(b)}
              </option>
            ))}
          </select>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={!brand}
            className="field disabled:opacity-50"
          >
            <option value="">Модель</option>
            {models.map((m) => (
              <option key={m.label} value={m.label}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        {brand && (
          <Link
            href={catalogHref}
            className="btn btn-accent mt-3 w-full"
          >
            Показать товары ({matches.length})
          </Link>
        )}
      </div>
    );
  }

  const showIntro = Boolean(intro) && step !== 3;
  const panel = (
    <div className="min-w-0 rounded-card border border-line bg-elevated shadow-card">
      {/* stepper */}
      <div className="flex items-center gap-1 border-b border-line px-5 py-4">
        {(['Марка', 'Модель', 'Подбор'] as const).map((label, i) => {
          const n = (i + 1) as Step;
          const done = step > n;
          const active = step === n;
          return (
            <div key={label} className="flex flex-1 items-center gap-2">
              <button
                onClick={() => n < step && setStep(n)}
                className={cn(
                  'grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors',
                  done && 'bg-moss text-white',
                  active && 'bg-accent text-accent-fg',
                  !done && !active && 'bg-sunken text-subtle',
                )}
                aria-label={`Шаг ${n}: ${label}`}
              >
                {done ? <Icon.Check className="h-3.5 w-3.5" /> : n}
              </button>
              <span
                className={cn(
                  'hidden text-xs font-semibold sm:block',
                  active ? 'text-app' : 'text-subtle',
                )}
              >
                {label}
              </span>
              {i < 2 && <span className="ml-auto h-px flex-1 bg-line" />}
            </div>
          );
        })}
      </div>

      <div className="p-5">
        {step === 1 && (
          <>
            <h3 className="font-display text-lg font-extrabold">
              Выберите марку
            </h3>
            <p className="mt-1 text-sm text-muted">
              Покажем оборудование, которое точно подходит под ваш кузов.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {brandList.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    setBrand(b);
                    setModel('');
                    setStep(2);
                  }}
                  className={VEHICLE_TILE_CLASS}
                >
                  {catalogBrandName(b)}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h3 className="font-display text-lg font-extrabold">
              Модель {catalogBrandName(brand)}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {models.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setCategory('');
                    setModel(m.label);
                    setStep(3);
                  }}
                  className={VEHICLE_TILE_CLASS}
                >
                  <span className="min-w-0">{m.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(1)}
              className="btn btn-ghost mt-4 !text-xs"
            >
              ← Назад к маркам
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold">
                  {modelName}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Найдено {results.length} {plural(results.length, ['товар', 'товара', 'товаров'])}
                </p>
              </div>
              <div className="grid w-full max-w-80 grid-cols-2 gap-3">
                {availableCategories.length > 0 && (
                  <select
                    aria-label="Раздел каталога"
                    className={cn(FINDER_ACTION_CLASS, 'truncate')}
                    value={category}
                    title={availableCategories.find(({ slug }) => slug === category)?.title ?? 'Все разделы'}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option className="bg-elevated text-app" value="">Все разделы</option>
                    {availableCategories.map(({ slug, title }) => (
                      <option className="bg-elevated text-app" key={slug} value={slug}>{title}</option>
                    ))}
                  </select>
                )}
                <button onClick={reset} className={FINDER_ACTION_CLASS}>
                  Сменить авто
                </button>
              </div>
            </div>

            {results.length > 0 && (
              <>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {results.slice(0, RESULT_PREVIEW_LIMIT).map((p) => (
                    <ProductCard key={p.id} product={p} vehicle={model} />
                  ))}
                </div>
                {category ? (
                  <Link href={'/catalog/' + category + '?' + new URLSearchParams({ vehicle: model })}
                    className="btn btn-outline mt-4">
                    Смотреть весь раздел
                  </Link>
                ) : categorySlugs ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {categorySlugs.filter((slug) => matches.some((product) => product.category === slug)).map((slug) => (
                      <Link key={slug} href={'/catalog/' + slug + '?' + new URLSearchParams({ vehicle: model })} className="btn btn-outline">
                        {categoryMap[slug].title}
                      </Link>
                    ))}
                  </div>
                ) : matches.length > RESULT_PREVIEW_LIMIT && (
                  <Link href={catalogHref} className="btn btn-outline mt-4">
                    Все товары для {modelName}
                  </Link>
                )}
              </>
            )}

            {results.length === 0 && (
              <div className="mt-6 rounded-card border border-dashed border-line-strong py-14 text-center">
                <p className="text-sm text-muted">
                  По этой модели пока нет оборудования в каталоге. Оставьте
                  заявку — изготовим под заказ.
                </p>
                <Link href="/contact" className="btn btn-accent mt-4">
                  Запросить изготовление
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className={cn(
      showIntro && 'grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center',
      !showIntro && step !== 3 && 'mx-auto max-w-3xl',
    )}>
      {showIntro && intro}
      {panel}
    </div>
  );
}
