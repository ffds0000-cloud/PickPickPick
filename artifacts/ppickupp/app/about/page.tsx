import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { PremiumHero } from '@/components/premium-hero';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/about', {
  title: 'О компании Pickup King — поставщик оборудования для пикапов',
  description: 'Pickup King поставляет оборудование для тюнинга пикапов: роллеты, кунги, крышки кузова и дуги. Собственный склад, специалисты по подбору и установка в разных городах.',
});

export default function AboutPage() {
  return (
    <>
      <PremiumHero scene="fleet">
        <div className="container-app py-12">
          <p className="section-label">О компании</p>
          <h1 className="font-display mt-2 max-w-3xl text-3xl leading-tight font-extrabold sm:text-4xl">
            Оборудование для пикапов со склада и с установкой
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-5 py-7 sm:gap-8 sm:py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:py-14">
        <div className="space-y-5 sm:space-y-7">
          <section aria-labelledby="about-history">
            <h2 id="about-history" className="font-display inline-block rounded-lg border-l-2 border-accent bg-[color-mix(in_srgb,var(--accent-text)_12%,var(--bg-elevated))] px-3 py-1.5 text-xl font-bold text-accent">Как мы начинали</h2>
            <p className="mt-2 text-sm text-muted sm:mt-3">
              Pickup King начинался с небольшого склада. Мы держали оборудование для нескольких моделей
              пикапов и подбирали его под конкретный автомобиль. Пикапов на дорогах становилось больше,
              появлялись новые марки и модели, и вместе с ними рос наш ассортимент.
            </p>
          </section>

          <section aria-labelledby="about-today">
            <h2 id="about-today" className="font-display inline-block rounded-lg border-l-2 border-accent bg-[color-mix(in_srgb,var(--accent-text)_12%,var(--bg-elevated))] px-3 py-1.5 text-xl font-bold text-accent">Pickup King сегодня</h2>
            <p className="mt-2 text-sm text-muted sm:mt-3">
              Сегодня Pickup King — крупный поставщик оборудования для тюнинга пикапов. На собственном складе
              держим широкий ассортимент роллет, кунгов, секционных крышек кузова, дуг и аксессуаров.
              Наши специалисты подбирают оборудование по марке, модели и поколению пикапа,
              а установочные центры в разных городах помогают с монтажом.
            </p>
          </section>

          <section aria-labelledby="about-principle">
            <h2 id="about-principle" className="font-display inline-block rounded-lg border-l-2 border-plum-accent bg-[#f0e2eb] px-3 py-1.5 text-xl font-bold text-black">Наш принцип</h2>
            <ul className="mt-3 space-y-2.5">
              {[
                'Проверяем совместимость по поколению пикапа, длине кузова и точкам крепления.',
                'Заранее уточняем наличие, условия доставки и особенности монтажа.',
                'Даём гарантию на товары 1 год.',
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5 text-sm text-muted">
                  <Icon.Check className="mt-1 h-4 w-4 shrink-0 text-accent" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex min-w-0 flex-col items-center justify-center lg:-translate-y-5">
          <Image
            src="/images/about/ram-1500-rambar-rolleta-full.png"
            alt="RAM 1500 TRX с дугой RamBar и закрытой механической роллетой на кузове"
            width={1536}
            height={1024}
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="h-auto w-full max-w-2xl"
          />
          <Link href="/contact" className="btn btn-accent mt-3">
            Обсудить задачу
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
