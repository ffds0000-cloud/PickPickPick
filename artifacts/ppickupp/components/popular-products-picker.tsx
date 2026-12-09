'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import { Icon } from './icons';
import { ProductCard } from './product-card';

type ModelGroup = {
  title: string;
  versions: {
    vehicle: string;
    years: string;
    categories: { slug: string; title: string; product?: Product }[];
  }[];
};

export function PopularProductsPicker({ groups }: { groups: ModelGroup[] }) {
  const [modelIndex, setModelIndex] = useState(0);
  const [versionIndex, setVersionIndex] = useState(0);
  const model = groups[modelIndex];
  const { vehicle, categories } = model.versions[versionIndex];
  const query = new URLSearchParams({ vehicle }).toString();

  return (
    <div className="mt-8">
      <div role="group" aria-label="Модель пикапа" className="flex flex-wrap gap-2">
        {groups.map((group, index) => (
          <button
            key={group.title}
            type="button"
            aria-pressed={modelIndex === index}
            className={modelIndex === index ? 'btn btn-accent' : 'btn btn-outline'}
            onClick={() => {
              setModelIndex(index);
              setVersionIndex(0);
            }}
          >
            {group.title}
          </button>
        ))}
      </div>

      {model.versions.length > 1 && (
        <div role="group" aria-label="Годы выпуска" className="mt-3 flex flex-wrap gap-2">
          {model.versions.map(({ years }, index) => (
            <button
              key={years}
              type="button"
              aria-pressed={versionIndex === index}
              className={'btn btn-outline !px-3 !py-1.5 !text-sm ' + (versionIndex === index ? '!border-accent !text-accent' : '')}
              onClick={() => setVersionIndex(index)}
            >
              {years}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ slug, title, product }) => (
          <div key={slug} className="flex min-w-0 flex-col gap-3">
            <Link
              href={'/catalog/' + slug + '?' + query}
              className="flex items-center justify-between gap-2 rounded-card border border-line bg-elevated px-4 py-3 font-semibold transition-colors hover:border-accent hover:text-accent"
            >
              {title}
              <Icon.Arrow className="h-4 w-4 shrink-0" />
            </Link>
            {product && <ProductCard key={vehicle + product.id} product={product} vehicle={vehicle} />}
          </div>
        ))}
      </div>
    </div>
  );
}
