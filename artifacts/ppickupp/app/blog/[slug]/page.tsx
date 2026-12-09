import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { articles, articlePath } from '@/lib/articles';
import { breadcrumbSchema, pageMetadata, schemaJson, siteLink } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return pageMetadata(articlePath(article), {
    title: article.title,
    description: article.description,
    openGraph: { type: 'article', images: [{ url: siteLink(article.image), alt: article.imageAlt }] },
  });
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  const path = articlePath(article);
  const schema = [
    breadcrumbSchema([
      { name: 'Главная', path: '/' },
      { name: 'Статьи', path: '/blog' },
      { name: article.title, path },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      image: siteLink(article.image),
      mainEntityOfPage: siteLink(path),
      author: { '@type': 'Organization', name: 'Pickup King', url: siteLink('/about') },
      inLanguage: 'ru',
    },
  ];

  return (
    <article className="container-app max-w-4xl py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson(schema) }} />
      <nav aria-label="Навигация по статьям" className="text-sm text-muted">
        <Link href="/blog" className="hover:text-accent">← Все статьи</Link>
      </nav>
      <h1 className="font-display mt-5 text-2xl leading-tight font-extrabold sm:text-4xl">{article.title}</h1>
      <p className="mt-4 text-sm text-muted">{article.description}</p>

      <div className="relative mt-6 aspect-[2/1] overflow-hidden rounded-card border border-line bg-white">
        <Image src={article.image} alt={article.imageAlt} fill priority sizes="(min-width: 900px) 850px, 100vw" className="object-contain p-3 sm:p-5" />
      </div>

      <div className="mt-7 space-y-7">
        {article.sections.map(({ title, paragraphs }) => (
          <section key={title}>
            <h2 className="font-display text-lg font-bold sm:text-xl">{title}</h2>
            <div className="mt-3 space-y-3 text-sm text-muted">
              {paragraphs.map((paragraph) => (
                <p key={typeof paragraph === 'string' ? paragraph : paragraph[1].href}>
                  {typeof paragraph === 'string' ? paragraph : (
                    <>
                      {paragraph[0]}
                      <Link href={paragraph[1].href} className="font-semibold text-accent underline underline-offset-3 hover:text-app">
                        {paragraph[1].label}
                      </Link>
                      {paragraph[2]}
                    </>
                  )}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8">
        <Link href={article.catalog.href} className="btn btn-accent">
          {article.catalog.label} <Icon.Arrow className="size-4" />
        </Link>
      </div>

      <details className="mt-8 rounded-card border border-line bg-sunken p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Источники</summary>
        <ul className="mt-3 space-y-2 text-muted">
          {article.sources.map(({ label, href }) => (
            <li key={href}><a className="text-accent underline underline-offset-3" href={href}>{label}</a></li>
          ))}
        </ul>
      </details>

      <nav aria-label="Другие статьи" className="mt-8 border-t border-line pt-5">
        <h2 className="font-display text-lg font-bold">Другие статьи</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {articles.filter((item) => item.slug !== slug).map((item) => (
            <li key={item.slug}>
              <Link className="rounded-lg border border-line bg-elevated p-3 text-sm hover:text-accent block" href={articlePath(item)}>{item.title}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
