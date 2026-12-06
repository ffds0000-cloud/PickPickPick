'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { catalogBrandName, catalogBrands, catalogVehicles, products } from '@/lib/products';
import { applyFilters } from '@/lib/filters';
import { ProductCard } from './product-card';
import { Icon } from './icons';
import { cn, plural } from '@/lib/utils';

type Step = 1 | 2 | 3;

export function VehicleFinder({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState<Step>(1);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');

  const brandList = catalogBrands;
  const models = useMemo(
    () => catalogVehicles.filter((v) => v.brand === brand),
    [brand],
  );

  const modelName = models.find((entry) => entry.label === model)?.name;

  const matches = useMemo(
    () => brand ? applyFilters(products, { brand, vehicle: model || undefined }) : [],
    [brand, model],
  );

  const reset = () => {
    setStep(1);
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

  return (
    <div className="rounded-card border border-line bg-elevated shadow-card">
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
            <div className="mt-4 flex flex-wrap gap-1.5">
              {brandList.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    setBrand(b);
                    setModel('');
                    setStep(2);
                  }}
                  className="chip"
                  data-active={brand === b}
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
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {models.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setModel(m.label);
                    setStep(3);
                  }}
                  className="flex items-center justify-between rounded-lg border border-line px-3.5 py-3 text-left transition-colors hover:border-accent"
                >
                  <span className="text-sm font-medium text-app">{m.name}</span>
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
                  Найдено {matches.length} {plural(matches.length, ['товар', 'товара', 'товаров'])}
                </p>
              </div>
              <button onClick={reset} className="btn btn-outline !text-xs">
                Сменить авто
              </button>
            </div>

            {matches.length > 0 && (
              <>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {matches.slice(0, 6).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                {matches.length > 6 && (
                  <Link href={catalogHref} className="btn btn-outline mt-4">
                    Все товары для {modelName}
                  </Link>
                )}
              </>
            )}

            {matches.length === 0 && (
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
}
