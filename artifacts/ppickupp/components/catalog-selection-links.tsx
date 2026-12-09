import Link from 'next/link';
import { Icon } from './icons';
import { catalogSelections, selectionPath } from '@/lib/catalog-selections';

export function CatalogSelectionLinks({ category }: { category?: string }) {
  const links = category ? catalogSelections.filter((entry) => entry.category === category) : catalogSelections;
  if (!links.length) return null;

  return (
    <nav className="container-app py-8" aria-labelledby="model-selections">
      <h2 id="model-selections" className="font-display text-xl font-extrabold">Подборки по моделям пикапов</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((entry) => (
          <li key={entry.slug}>
            <Link href={selectionPath(entry.slug)}
              className="flex h-full items-center justify-between gap-3 rounded-lg border border-line bg-elevated px-4 py-3 text-sm font-semibold hover:border-accent hover:text-accent">
              {entry.title}<Icon.Chevron className="h-4 w-4 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
