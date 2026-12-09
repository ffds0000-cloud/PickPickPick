'use client';

import { useState } from 'react';
import { PortfolioCard } from './portfolio-card';
import { portfolioWorks } from '@/lib/portfolio';

const brands = [...new Set(portfolioWorks.map((work) => work.brand).filter(Boolean))].sort();

export function PortfolioGrid() {
  const [brand, setBrand] = useState('');
  const works = brand ? portfolioWorks.filter((work) => work.brand === brand) : portfolioWorks;

  return (
    <>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Марка автомобиля">
        {['', ...brands].map((option) => (
          <button key={option} type="button" className="chip" data-active={option === brand}
            aria-pressed={option === brand} onClick={() => setBrand(option)}>
            {option || 'Все марки'}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((work) => <PortfolioCard key={work.slug} work={work} />)}
      </div>
    </>
  );
}
