import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ProductGallery } from '@/components/product-gallery';
import { VehicleFinder } from '@/components/vehicle-finder';
import { PortfolioCategoryLinks } from '@/components/portfolio-category-links';
import { portfolioWorks, workPath } from '@/lib/portfolio';
import { breadcrumbSchema, pageMetadata, schemaJson, siteLink } from '@/lib/seo';

export function generateStaticParams() {
  return portfolioWorks.map(({ slug }) => ({ slug }));
}

type WorkPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: WorkPageProps) {
  const { slug } = await params;
  if (slug === 'rolleta-i-duga-changan') permanentRedirect('/portfolio/rolleta-i-duga-toyota-tacoma');
  const work = portfolioWorks.find((item) => item.slug === slug);
  if (!work) notFound();

  return pageMetadata(workPath(work), {
    title: work.title,
    description: work.description,
    openGraph: { images: work.images.slice(0, 1).map(siteLink) },
  });
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  if (slug === 'rolleta-i-duga-changan') permanentRedirect('/portfolio/rolleta-i-duga-toyota-tacoma');
  const work = portfolioWorks.find((item) => item.slug === slug);
  if (!work) notFound();

  const breadcrumbs = breadcrumbSchema([
    { name: 'Главная', path: '/' },
    { name: 'Наши работы', path: '/portfolio' },
    { name: work.title, path: workPath(work) },
  ]);

  return (
    <article className="container-app py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson(breadcrumbs) }} />
      <nav aria-label="Путь к работе" className="mb-5 text-sm text-muted">
        <Link href="/portfolio" className="hover:text-accent">← Наши работы</Link>
      </nav>
      <h1 className="font-display text-2xl font-extrabold sm:text-4xl">{work.title}</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
        <ProductGallery images={work.images} title={work.title} hoverPreview />
        <div className="rounded-card border border-line bg-elevated p-5 shadow-card sm:p-6">
          <h2 className="font-display text-lg font-bold">Подробнее о работе</h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
            <p>{work.description}</p>
            <p>{work.note}</p>
          </div>
          <div className="mt-5">
            <PortfolioCategoryLinks categories={work.categories} catalogLink={work.catalogLink} />
          </div>
          <Link href="#vehicle-picker" className="btn btn-accent mt-6">Хочу так же</Link>
        </div>
      </div>
      <section id="vehicle-picker" className="mt-12 scroll-mt-32" aria-labelledby="vehicle-picker-title">
        <h2 id="vehicle-picker-title" className="mx-auto max-w-3xl font-display text-xl font-bold sm:text-2xl">
          Подобрать оборудование для вашего автомобиля
        </h2>
        <div className="mt-4"><VehicleFinder categorySlugs={work.categories} /></div>
      </section>
    </article>
  );
}
