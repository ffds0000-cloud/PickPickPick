import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { services } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { formatPrice } from '@/lib/utils';
import { Icon } from '@/components/icons';

type Props = { params: Promise<{ slug: string }> };

const tuningPhotos = [
  { src: '/images/portfolio/works/rolleta-i-duga-jac-t9-1.webp', alt: 'Роллета и дуга на JAC T9' },
  { src: '/images/portfolio/works/kung-jac-t9-1.webp', alt: 'Кунг на JAC T9' },
  { src: '/images/portfolio/works/kryshka-i-duga-sollers-1.webp', alt: 'Крышка кузова и дуга на Sollers ST6' },
];

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();

  return pageMetadata('/service/' + slug, {
    title: service.title + ' для пикапов',
    description: service.description,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();

  const isTuning = slug === 'doosnashchenie';
  const photos = isTuning ? tuningPhotos : [{
    src: '/images/services/' + slug + '.jpg',
    alt: service.title + ' автомобиля',
  }];

  return (
    <section className="container-app py-10 sm:py-14">
      <Link href="/service#services" className="btn btn-accent">
        <Icon.Arrow className="h-4 w-4 rotate-180" />
        Все услуги
      </Link>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
        <div>
          <p className="section-label">Установочный центр</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">{service.title}</h1>
          <p className="mt-4 leading-relaxed text-muted">{service.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-4">
            <span className="text-xl font-bold">от {formatPrice(service.priceFrom)}</span>
            <span className="text-sm text-muted">Срок работ · {service.duration}</span>
          </div>
          <Link href="/contact" className="btn btn-accent mt-6">
            Записаться на услугу
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div>
          <h2 className="font-display mb-3 text-xl font-bold">{isTuning ? 'Примеры установки' : 'Как выглядит услуга'}</h2>
          <div className={isTuning ? 'grid gap-3 sm:grid-cols-2' : undefined}>
            {photos.map(({ src, alt }, index) => (
              <figure key={src} className={isTuning && index === 0 ? 'sm:col-span-2' : undefined}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-sunken">
                  <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-contain" />
                </div>
                {isTuning && <figcaption className="mt-2 text-sm text-muted">{alt}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
