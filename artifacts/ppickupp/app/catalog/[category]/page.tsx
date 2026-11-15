import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { categoryHeroScene } from '@/lib/premium-scenes';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogBrowser } from '@/components/catalog-browser';
import { Icon } from '@/components/icons';
import { categories, categoryMap } from '@/lib/catalog-meta';

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = categoryMap[category];
  if (!cat) return { title: 'Категория не найдена' };
  return {
    title: `${cat.title} для пикапов`,
    description: cat.subtitle,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = categoryMap[category];

  if (!cat) notFound();

  return (
    <>
      <PremiumHero scene={categoryHeroScene(cat.slug)}>
        <div className="container-app py-10">
          <nav className="flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-accent">
              Главная
            </Link>
            <Icon.Chevron className="h-3 w-3" />
            <Link href="/catalog" className="hover:text-accent">
              Каталог
            </Link>
            <Icon.Chevron className="h-3 w-3" />
            <span className="text-app">{cat.title}</span>
          </nav>
          <h1 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">
            {cat.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{cat.subtitle}</p>
        </div>
      </PremiumHero>

      <CatalogBrowser lockedCategory={cat.slug} />
    </>
  );
}
