'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { projects, projectBrands } from '@/lib/content';

export function PortfolioGrid() {
  const [brand, setBrand] = useState('');

  const list = useMemo(
    () => (brand ? projects.filter((p) => p.brand === brand) : projects),
    [brand],
  );

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <button
          className="chip"
          data-active={brand === ''}
          onClick={() => setBrand('')}
        >
          Все марки
        </button>
        {projectBrands.map((b) => (
          <button
            key={b}
            className="chip"
            data-active={brand === b}
            onClick={() => setBrand(b)}
          >
            {b}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted">
        Показано{' '}
        <span className="font-display font-extrabold text-app">
          {list.length}
        </span>{' '}
        проектов
        {brand && (
          <>
            {' '}
            по марке <span className="font-semibold text-app">{brand}</span>
          </>
        )}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article
            key={p.id}
            className="group overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
          >
            <div className="relative aspect-[4/3] border-b border-line bg-sunken">
              {p.image ? (
                <Image
                  src={p.image}
                  alt={`${p.brand} ${p.model} — ${p.title}`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center blueprint">
                  <Icon.Car className="h-16 w-16 text-steel/40 transition-transform duration-300 group-hover:scale-110" />
                </div>
              )}
              <span className="absolute top-3 left-3 rounded-md bg-ink-950/80 px-2 py-0.5 text-[11px] font-semibold text-ink-100 backdrop-blur">
                {p.year}
              </span>
              {p.imageCredit && (
                <span className="absolute right-3 bottom-2 max-w-[70%] rounded bg-ink-950/85 px-2 py-1 text-right text-[11px] leading-relaxed text-white backdrop-blur-sm">
                  {p.imageCredit} · {p.imageLicense}
                </span>
              )}
            </div>
            <div className="p-4">
              <p className="text-[11px] font-bold tracking-wider text-accent uppercase">
                {p.brand} {p.model}
              </p>
              <h2 className="mt-1.5 text-sm font-semibold">{p.title}</h2>
              <div className="mt-3 flex flex-wrap gap-1">
                {p.equipment.map((e) => (
                  <span
                    key={e}
                    className="rounded border border-line px-1.5 py-0.5 text-[10px] text-muted"
                  >
                    {e}
                  </span>
                ))}
              </div>
              <Link href="/contact" className="btn btn-ghost mt-3 !px-0 !text-xs">
                Хочу так же
                <Icon.Arrow className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
