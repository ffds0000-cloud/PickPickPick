import { BusinessPhoneLinks } from '@/components/business-phone-links';
import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { services, cities } from '@/lib/content';
import { formatPrice } from '@/lib/utils';

export const metadata = pageMetadata('/service', {
  title: "Установка оборудования и тюнинг пикапов",
  description: "Установка роллет, кунгов, крышек кузова и другого оборудования. Шумоизоляция, антикоррозийная обработка и оклейка защитной плёнкой.",
});

export default function ServicePage() {
  return (
    <>
      <PremiumHero scene="service">
        <div className="container-app py-12">
          <p className="section-label">Установочный центр</p>
          <h1 className="font-display mt-2 max-w-3xl text-3xl leading-tight font-extrabold sm:text-4xl">
            Что мы можем сделать с вашим автомобилем
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            Набор услуг зависит от города. Выберите город в списке ниже — покажем
            доступные работы и адрес.
          </p>
        </div>
      </PremiumHero>

      <section id="services" className="container-app scroll-mt-24 py-12">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={'/service/' + s.slug}
              className="flex flex-col rounded-card border border-line bg-elevated bg-[linear-gradient(145deg,color-mix(in_srgb,var(--accent)_15%,transparent),transparent_72%)] p-5 shadow-card transition hover:border-accent hover:shadow-lift"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-fg">
                <Icon.Wrench className="size-5" />
              </span>
              <h2 className="font-display mt-3 text-lg leading-snug font-extrabold wrap-anywhere sm:text-xl">
                {s.title}
              </h2>
              <p className="mt-2 hidden flex-1 text-xs leading-relaxed text-muted lg:block">
                {s.description}
              </p>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-line pt-3">
                <span className="text-sm font-semibold">
                  от {formatPrice(s.priceFrom)}
                </span>
                <span className="flex items-center gap-2 text-[11px] text-subtle">
                  {s.duration}
                  <Icon.Arrow className="h-4 w-4 text-accent" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-sunken py-12">
        <div className="container-app">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label">География</p>
              <h2 className="font-display mt-2 text-2xl font-extrabold sm:text-3xl">
                Где мы работаем
              </h2>
            </div>
            <Link href="/contact" className="btn btn-accent">
              Записаться на сервис
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-3"><BusinessPhoneLinks /></div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((c) => (
              <div
                key={c.name + c.address}
                className="rounded-card border border-line bg-elevated p-4"
              >
                <div className="flex items-center gap-2">
                  <Icon.Pin className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-semibold">{c.name}</h3>
                  <span className="ml-auto rounded border border-line px-1.5 py-0.5 text-[10px] text-muted">
                    {c.type === 'office' ? 'Офис' : 'Сервис'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">{c.address}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
