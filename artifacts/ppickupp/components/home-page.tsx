import { ArticleCard } from './article-card';
import { articles } from '@/lib/articles';
import { BusinessMessengerLinks } from './business-messenger-links';
import { BusinessPhoneLinks } from './business-phone-links';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './icons';
import { TaigaRidge } from './pickup-art';
import { categories } from '@/lib/catalog-meta';
import { productStats } from '@/lib/products';
import { reviews, services } from '@/lib/content';
import { portfolioWorks } from '@/lib/portfolio';
import { PortfolioCard } from './portfolio-card';
import { VehicleFinder } from './vehicle-finder';
import { PopularProducts } from './popular-products';
import { CertificateGrid } from './certificate-grid';
import { PremiumBackdrop } from './premium-hero';
import { formatPrice } from '@/lib/utils';
import styles from './home-page.module.css';

function SectionMark({ className = '' }: { className?: string }) {
  return (
    <Image
      src="/images/pickup-king-logo-dark.webp"
      alt=""
      width={330}
      height={329}
      unoptimized
      className={`pointer-events-none h-auto w-14 shrink-0 drop-shadow-md sm:w-20 ${className}`}
    />
  );
}

export function HomePage() {
  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b border-line bg-ink-950">
        <PremiumBackdrop scene="front" home />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink-950" />

        <div className="container-app relative pt-14 pb-10 lg:pt-20">
          <Image
            src="/images/pickup-king-logo-dark.webp"
            alt=""
            width={330}
            height={329}
            unoptimized
            className="pointer-events-none absolute top-[46%] right-8 z-10 hidden h-auto w-[clamp(14rem,18vw,17rem)] -translate-y-1/2 drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] xl:block"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink-950/60 px-3 py-1.5 text-xs text-ink-100 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Большой ассортимент · Товары на складе
            </div>

            <h1
              id="hero-title"
              className="font-display mt-5 text-[1.85rem] leading-[1.05] font-extrabold text-white min-[400px]:text-4xl sm:text-5xl lg:text-6xl"
            >
              Тюнинг и оснащение
              <br />
              <span className="text-accent">пикапов</span>
            </h1>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-200 lg:mt-5">
              Роллеты, кунги, крышки кузова и дуги. Подберём оборудование под ваш пикап, доставим и установим.
            </p>

            <div className="hero-cta-actions mt-5 flex flex-wrap gap-2 lg:mt-7 lg:gap-4">
              <Link href="/catalog" className="btn btn-accent !px-6 !py-3">
                Открыть каталог
                <Icon.Arrow className="h-4 w-4" />
              </Link>
              <a
                href="#finder"
                className="btn btn-outline !border-white/35 !px-6 !py-3 !text-white hover:!border-accent hover:!text-accent"
              >
                Подобрать по авто
              </a>
            </div>
          </div>

          <div className="relative z-10 mt-6 grid max-w-4xl grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:mt-10">
            <div className="grid min-w-0 gap-px overflow-hidden rounded-card border border-white/15 bg-white/15 min-[540px]:grid-cols-[minmax(0,1fr)_auto]">
              <dl className="grid min-w-0 grid-cols-3 gap-px">
                {[
                  { v: `${productStats.categories}+`, l: 'категорий' },
                  { v: String(productStats.models), l: 'моделей авто' },
                  { v: '32', l: 'города' },
                ].map((s) => (
                  <div key={s.l} className="bg-ink-950/75 px-3 py-3.5 backdrop-blur-sm sm:px-4">
                    <dt className="font-display text-2xl font-extrabold text-white">
                      {s.v}
                    </dt>
                    <dd className="mt-0.5 text-[0.875rem] leading-tight text-ink-300">{s.l}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#messengers"
                className="btn !justify-between !rounded-none !px-3 !py-3.5 !text-white bg-ink-950/75 hover:bg-ink-800 focus-visible:-outline-offset-2 sm:!px-4"
              >
                Написать нам
                <Icon.Arrow className="size-4 shrink-0 rotate-90" />
              </a>
            </div>
            <Link
              href="/configurator"
              className="btn btn-accent !justify-between !gap-2 !px-3 !py-3.5 !text-left sm:!px-4"
            >
              <span>
                <span className="font-display block text-base leading-tight font-extrabold">3D-конфигуратор</span>
                <span className="mt-0.5 block text-xs text-white">Примерьте оборудование на пикап</span>
              </span>
              <Icon.Arrow className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.categoryStrip}>
        <ul className="container-app grid grid-cols-2 gap-2 py-3 min-[480px]:grid-cols-3 lg:grid-cols-6 lg:gap-3">
          {['Роллеты', 'Кунги', 'Крышки кузова', 'Дуги', 'Оборудование', 'Установка'].map((label) => (
            <li key={label} className="font-display grid min-h-10 place-items-center border-b border-[color:var(--strip-line)] px-1.5 py-2 text-center text-xs leading-snug font-bold tracking-wide uppercase lg:border-b-0 lg:border-r lg:last:border-r-0 sm:text-sm">
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* ================= FINDER ================= */}
      <section id="finder" className="container-app scroll-mt-24 py-14">
        <VehicleFinder intro={
          <div>
            <p className="section-label">Мастер подбора</p>
            <h2 className="font-display mt-2 text-3xl leading-tight font-extrabold sm:text-4xl">
              Три шага — и понятно, что подойдёт
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Алгоритм учитывает платформу, длину кузова и тип монтажа. Мы
              предупреждаем, если позиция подходит только с доработкой.
            </p>
            <ul className="mt-6 space-y-2.5">
              {[
                'Только совместимые по модели позиции',
                'Отдельно показываем универсальные решения',
                'Сразу видны цены и условия заказа',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm">
                  <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-muted">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        } />
      </section>

      <section id="messengers" aria-labelledby="messenger-title" className={`${styles.darkSection} scroll-mt-24 border-y border-line py-10 sm:py-14`}>
        <div className="container-app">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="messenger-title" className="font-display text-3xl leading-tight font-extrabold sm:text-4xl">
                Напишите нам <span className="text-[#efcee3]">напрямую</span>
              </h2>
              <p className="mt-3 text-sm text-ink-300">Подскажем, что подойдёт вашему пикапу, и уточним цену и наличие.</p>
            </div>
            <SectionMark />
          </div>
          <BusinessMessengerLinks className="mt-6 grid gap-3 md:grid-cols-2" accent dark />
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="border-y border-line bg-sunken py-14">
        <div className="container-app">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label">
                Каталог <Icon.Grid aria-hidden="true" className="ml-1 inline-block size-4 align-middle" />
              </p>
              <h2 className="font-display mt-2 text-[2rem] leading-tight font-extrabold sm:text-[2.5rem]">
                Категории оборудования
              </h2>
            </div>
            <Link href="/catalog" className="btn btn-accent">
              Весь каталог
              <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/catalog/${c.slug}`}
                className="group relative overflow-hidden rounded-card border border-line bg-elevated p-5 transition-all hover:border-accent hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl leading-snug font-bold transition-colors group-hover:text-accent sm:text-[1.375rem]">
                      {c.title}
                    </h3>
                    <p className="mt-1.5 hidden text-xs leading-relaxed text-muted lg:block">
                      {c.subtitle}
                    </p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center chamfer-sm border border-line text-steel transition-colors group-hover:border-accent group-hover:text-accent">
                    <Icon.Arrow className="h-4 w-4 -rotate-45" />
                  </span>
                </div>
                <div className="hazard absolute bottom-0 left-0 h-1 w-0 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED ================= */}
      <section className="container-app py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-label">Выбор покупателей</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
              Популярные позиции
            </h2>
          </div>
          <Link href="/catalog" className="btn btn-accent">
            Все товары
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>

        <PopularProducts />
      </section>

      <section id="certificates" aria-labelledby="certificates-title" className="scroll-mt-24 border-t border-line bg-sunken py-14">
        <div className="container-app">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="certificates-title" className="font-display text-3xl font-extrabold sm:text-4xl">Наши сертификаты</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Сертификаты производителей подтверждают соответствие указанных в них кунгов, крышек кузова и аксессуаров техническим требованиям.
            </p>
          </div>
          <CertificateGrid />
          <div className="mt-7 text-center">
            <Link href="/certificates" className="btn btn-accent">
              О сертификации и документах <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= PROCESS ================= */}
      <section className={`${styles.darkSection} border-y border-line py-16`}>
        <div className="container-app relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="section-label !text-[#efcee3]">Как мы работаем</p>
              <h2 className="font-display mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
                Три этапа от заявки до установленного оснащения на <span className="text-[#efcee3]">пикап</span>
              </h2>
            </div>
            <SectionMark />
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 md:grid-cols-3">
            {[
              {
                n: '01',
                t: 'Подбор',
                d: 'Подбираем оборудование по модели пикапа, длине кузова и креплениям.',
              },
              {
                n: '02',
                t: 'Доставка',
                d: 'Отгружаем со склада или уточняем срок поставки. Доставляем по России.',
              },
              {
                n: '03',
                t: 'Установка',
                d: 'Монтируем в своём центре или у дилера в вашем городе. Сдаём под ключ с документами.',
              },
            ].map((s) => (
              <div key={s.n} className="bg-ink-950 p-7">
                <span className="font-display text-4xl font-extrabold text-plum-accent/30">
                  {s.n}
                </span>
                <h3 className="font-display mt-3 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">
                  {s.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PROJECTS ================= */}
      <section className="container-app py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-label">Портфолио</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
              Наши работы
            </h2>
          </div>
          <Link href="/portfolio" className="btn btn-accent">
            Все работы
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portfolioWorks.slice(0, 6).map((work) => <PortfolioCard key={work.slug} work={work} />)}
        </div>
      </section>

      <section id="articles" aria-labelledby="home-articles-title" className={`${styles.darkSection} scroll-mt-24 border-y border-line py-10 sm:py-14`}>
        <div className="container-app">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3">
              <h2 id="home-articles-title" className="font-display text-3xl font-extrabold sm:text-4xl">
                Статьи о тюнинге пикапов
              </h2>
              <Link href="/blog" className="btn btn-outline !border-white/30 !text-white hover:!border-[#efcee3]">
                Все статьи <Icon.Arrow className="size-4" />
              </Link>
            </div>
            <SectionMark />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {articles.map((article) => <ArticleCard key={article.slug} article={article} compact dark />)}
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="border-y border-line bg-sunken py-14">
        <div className="container-app">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label">Установочный центр</p>
              <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
                Не только продажа
              </h2>
            </div>
            <Link href="/service" className="btn btn-accent">
              Все услуги
              <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.slice(0, 4).map((s) => (
              <Link
                key={s.slug}
                href={'/service/' + s.slug}
                className="group flex flex-col rounded-card border border-line bg-elevated p-5 transition hover:border-accent hover:shadow-lift"
              >
                <Icon.Wrench className="h-6 w-6 text-accent" />
                <h3 className="font-display mt-3 text-sm font-bold">{s.title}</h3>
                <p className="mt-1.5 hidden text-xs leading-relaxed text-muted lg:block">
                  {s.description}
                </p>
                <p className="mt-auto flex items-center justify-between gap-2 pt-3 text-sm font-semibold">
                  от {formatPrice(s.priceFrom)}
                  <Icon.Arrow className="h-4 w-4 text-accent" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= REVIEWS ================= */}
      <section className="container-app py-14">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="section-label">Отзывы</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
              Отзывы глазами владельцев
            </h2>
            <p className="mt-3 text-sm text-muted">
              Отзывы о компании «Пикап Кинг» помогут узнать, как владельцы выбирают оборудование для тюнинга пикапов: роллеты, кунги, крышки кузова и аксессуары.
            </p>
            <button type="button" disabled className="btn btn-outline mt-4">
              Все отзывы на Яндекс Картах
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-muted">Опыт клиентов · Яндекс Карты</p>
            {reviews.slice(0, 3).map((r) => (
              <article
                key={r.name}
                className="rounded-card border border-line bg-elevated p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sunken text-xs font-bold text-muted">
                    {r.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{r.name}</p>
                    <p className="text-xs text-subtle">{r.date}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{r.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RIDGE CTA ================= */}
      <section className={`${styles.darkSection} border-t border-line`}>
        <TaigaRidge className="absolute inset-x-0 bottom-0 w-full text-white/10" />
        <div className="container-app relative py-16 text-center">
          <SectionMark className="ml-auto mb-4 lg:absolute lg:right-8 lg:top-16" />
          <p className="section-label !text-[#efcee3]">Следующий шаг</p>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-3xl leading-tight font-extrabold text-white sm:text-4xl">
            Скажите, какой у вас пикап — покажем, что встанет
          </h2>
          <div className="mt-7 grid justify-items-center gap-5">
            <Link href="/contact" className="btn btn-accent !px-6 !py-3">
              Оставить заявку
            </Link>
            <div className="flex flex-wrap justify-center gap-3">
              <BusinessPhoneLinks className="!text-white" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
