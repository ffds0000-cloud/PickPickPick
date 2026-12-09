import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './icons';
import { PortfolioCategoryLinks } from '@/components/portfolio-category-links';
import { workPath, type PortfolioWork } from '@/lib/portfolio';

export function PortfolioCard({ work }: { work: PortfolioWork }) {
  const path = workPath(work);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-shadow hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-sunken">
        <Image src={work.images[0]} alt={work.title} fill unoptimized loading={'eager'}
          className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col items-start p-4">
        <h3 className="font-display text-sm font-bold sm:text-base">
          <Link href={path} className="after:absolute after:inset-0 after:z-10 group-hover:text-accent focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent">
            {work.title}
          </Link>
        </h3>
        <p className="mt-2 hidden text-sm leading-relaxed text-muted lg:block">{work.description}</p>
        <div className="mt-auto pt-4">
          <PortfolioCategoryLinks categories={work.categories} catalogLink={work.catalogLink} />
        </div>
        <Link href={path + '#vehicle-picker'} className="btn btn-accent relative z-20 mt-4 w-full justify-center">
          Хочу так же <Icon.Arrow className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
