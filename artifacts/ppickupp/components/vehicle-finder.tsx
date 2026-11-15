'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { vehicles, vehicleLookup } from '@/lib/catalog-meta';
import { products } from '@/lib/products';
import { recommend } from '@/lib/filters';
import { ProductCard } from './product-card';
import { Icon } from './icons';
import { cn, plural } from '@/lib/utils';

type Step = 1 | 2 | 3;

export function VehicleFinder({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState<Step>(1);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');

  const brandList = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort(),
    [],
  );
  const models = useMemo(
    () => vehicleLookup.filter((v) => v.brand === brand),
    [brand],
  );

  const { exact, byBrand } = useMemo(
    () => (brand ? recommend(products, brand, model) : { exact: [], byBrand: [], others: [] }),
    [brand, model],
  );

  const reset = () => {
    setStep(1);
    setBrand('');
    setModel('');
  };

  const total = exact.length + byBrand.length;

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
                {b}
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
                {m.model}
              </option>
            ))}
          </select>
        </div>
        {brand && (
          <Link
            href={`/catalog?vehicle=${encodeURIComponent(
              model || `${brand} ${models[0]?.model ?? ''}`.trim(),
            )}`}
            className="btn btn-accent mt-3 w-full"
          >
            Показать {total} совместимых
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
                    setStep(2);
                  }}
                  className="chip"
                  data-active={brand === b}
                >
                  {b}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h3 className="font-display text-lg font-extrabold">
              Модель {brand}
            </h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {models.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setModel(m.model);
                    setStep(3);
                  }}
                  className="flex items-center justify-between rounded-lg border border-line px-3.5 py-3 text-left transition-colors hover:border-accent"
                >
                  <span className="text-sm font-medium text-app">{m.model}</span>
                  <span className="text-xs text-subtle">{m.years}</span>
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
                  {brand} {model}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {exact.length > 0
                    ? `Точное совпадение: ${exact.length} ${plural(exact.length, ['позиция', 'позиции', 'позиций'])}`
                    : 'Точных позиций нет — показываем совместимые по марке.'}
                </p>
              </div>
              <button onClick={reset} className="btn btn-outline !text-xs">
                Сменить авто
              </button>
            </div>

            {exact.length > 0 && (
              <>
                <p className="section-label mt-5 mb-2">Подходит напрямую</p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {exact.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </>
            )}

            {byBrand.length > 0 && (
              <>
                <p className="section-label mt-6 mb-2">
                  Совместимо по платформе {brand}
                </p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {byBrand.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </>
            )}

            {exact.length === 0 && byBrand.length === 0 && (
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
