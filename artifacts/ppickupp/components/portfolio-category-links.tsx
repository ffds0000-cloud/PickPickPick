import Link from 'next/link';
import { Icon } from './icons';
import { categoryMap } from '@/lib/catalog-meta';

export function PortfolioCategoryLinks({ categories, catalogLink }: { categories: string[]; catalogLink?: { title: string; href: string } }) {
  const links = catalogLink ? [catalogLink] : categories.map((slug) => ({
    href: '/catalog/' + slug,
    title: categoryMap[slug].title,
  }));

  return (
    <nav aria-label="Разделы каталога">
      <p className="mb-2 text-xs font-semibold text-muted">Разделы каталога</p>
      <div className="flex flex-wrap gap-2">
        {links.map(({ href, title }) => (
          <Link key={href} href={href}
            className="btn btn-outline relative z-20 min-h-10 justify-between gap-2 !px-3 !py-2 text-sm font-semibold">
            {title}
            <Icon.Chevron className="h-4 w-4 shrink-0" />
          </Link>
        ))}
      </div>
    </nav>
  );
}
