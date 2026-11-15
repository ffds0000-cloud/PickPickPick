import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './icons';
import { TaigaRidge } from './pickup-art';
import { categories } from '@/lib/catalog-meta';
import { products, productStats } from '@/lib/products';
import { projects, reviews, services } from '@/lib/content';
import { VehicleFinder } from './vehicle-finder';
import { ProductCard } from './product-card';
import { PhotoBackdrop, PhotoStrip } from './photo-backdrop';
import { HeroTruck } from './hero-truck';
import { vehicleImages } from '@/lib/vehicle-images';
import { formatPrice } from '@/lib/utils';

export function HomePage() {
  const featured = products
    .filter((p) => p.badges.includes('Топ'))
    .slice(0, 6);

  const heroSlides = vehicleImages.filter((i) =>
    ['road', 'trail', 'dirt', 'desert'].includes(i.setting),
  );

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b border-line bg-ink-950">
        {heroSlides.length > 0 ? (
          <div className="absolute inset-0">
            <PhotoBackdrop slides={heroSlides} className="h-full" captionTop />
          </div>
        ) : (
          <div className="blueprint absolute inset-0 opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink-950" />

        <div className="container-app relative pt-14 pb-10 lg:pt-20">
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            {/* copy */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink-950/60 px-3 py-1.5 text-xs text-ink-100 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Собственное производство · 32 города
              </div>

              <h1
                id="hero-title"
                className="font-display mt-5 text-[1.85rem] leading-[1.05] font-extrabold text-white min-[400px]:text-4xl sm:text-5xl lg:text-6xl"
              >
                Оснащение
                <br />
                <span className="text-accent">пикапов</span> и внедорожников
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-200">
                Роллеты, кунги, крышки кузова и дуги — от чертежа до установки
                под ключ. Подбираем оборудование под ваш автомобиль, чтобы
                встало с первого раза.
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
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

              {/* stats */}
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-px overflow-hidden rounded-card border border-white/15 bg-white/15">
                {[
                  { v: `${productStats.categories}+`, l: 'категорий' },
                  { v: String(productStats.models), l: 'моделей авто' },
                  { v: '32', l: 'города' },
                ].map((s) => (
                  <div key={s.l} className="bg-ink-950/75 px-4 py-3.5 backdrop-blur-sm">
                    <dt className="font-display text-2xl font-extrabold text-white">
                      {s.v}
                    </dt>
                    <dd className="mt-0.5 text-xs text-ink-300">{s.l}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* вырезка пикапа — без рамки, крыша по уровню заголовка */}
            <div>
              <HeroTruck />
            </div>
          </div>
        </div>
      </section>

      {/* ================= TREAD STRIP ================= */}
      <div className="relative overflow-hidden border-b border-line bg-sunken py-3">
        <div className="tread absolute inset-0 text-[var(--line)] opacity-60" />
        <div className="container-app relative flex flex-wrap items-center justify-center gap-x-8 gap-y-1 text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
          <span>Роллеты</span>
          <span className="text-accent">◆</span>
          <span>Кунги</span>
          <span className="text-accent">◆</span>
          <span>Крышки кузова</span>
          <span className="text-accent">◆</span>
          <span>Дуги</span>
          <span className="text-accent">◆</span>
          <span>Оборудование</span>
          <span className="text-accent">◆</span>
          <span>Установка</span>
        </div>
      </div>

      {/* ================= FINDER ================= */}
      <section id="finder" className="container-app scroll-mt-24 py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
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
                'Сразу видно наличие и срок изготовления',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm">
                  <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-muted">{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <VehicleFinder />
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="border-y border-line bg-sunken py-14">
        <div className="container-app">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label">Каталог</p>
              <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
                Категории оборудования
              </h2>
            </div>
            <Link href="/catalog" className="btn btn-outline">
              Весь каталог
              <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <Link
                key={c.slug}
                href={`/catalog/${c.slug}`}
                className="group relative overflow-hidden rounded-card border border-line bg-elevated p-5 transition-all hover:border-accent hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold tracking-[0.16em] text-subtle uppercase">
                      {String(i + 1).padStart(2, '0')}
                    </p>
                    <h3 className="font-display mt-1.5 text-base font-bold transition-colors group-hover:text-accent">
                      {c.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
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
          <Link href="/catalog" className="btn btn-ghost">
            Все товары
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ================= GALLERY ================= */}
      {vehicleImages.length > 0 && (
        <section className="border-t border-line bg-sunken py-14">
          <div className="container-app">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-label">Галерея</p>
                <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
                  Техника в работе
                </h2>
              </div>
              <Link href="/portfolio" className="btn btn-outline">
                Портфолио
                <Icon.Arrow className="h-4 w-4" />
              </Link>
            </div>

            <PhotoStrip slides={vehicleImages} className="mt-8" />
          </div>
        </section>
      )}

      {/* ================= PROCESS ================= */}
      <section className="relative overflow-hidden border-y border-line bg-ink-950 py-16 text-ink-100">
        <div className="tread absolute inset-0 text-white/[0.04]" />
        <div className="container-app relative">
          <p className="section-label">Как мы работаем</p>
          <h2 className="font-display mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Три этапа от заявки до выезда
          </h2>

          <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 md:grid-cols-3">
            {[
              {
                n: '01',
                t: 'Подбор',
                d: 'Уточняем марку, модель и задачи. Проверяем совместимость по посадочным местам и длине кузова.',
              },
              {
                n: '02',
                t: 'Доставка',
                d: 'Отгружаем со склада или запускаем изготовление. Доставка по РФ, срок зависит от региона.',
              },
              {
                n: '03',
                t: 'Установка',
                d: 'Монтируем в своём центре или у дилера в вашем городе. Сдаём под ключ с документами.',
              },
            ].map((s) => (
              <div key={s.n} className="bg-ink-950 p-7">
                <span className="font-display text-4xl font-extrabold text-amber-accent/30">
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
              Работы наших клиентов
            </h2>
          </div>
          <Link href="/portfolio" className="btn btn-outline">
            {productStats.projects} проектов
            <Icon.Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((p) => (
            <article
              key={p.id}
              className="group relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-elevated"
            >
              {p.image ? (
                <Image
                  src={p.image}
                  alt={`${p.brand} ${p.model} — ${p.title}`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center blueprint">
                  <Icon.Car className="h-16 w-16 text-steel/40 transition-transform duration-300 group-hover:scale-110" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/95 to-transparent p-4">
                <p className="text-[11px] font-bold tracking-wider text-amber-accent uppercase">
                  {p.brand} {p.model}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-white">
                  {p.title}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.equipment.map((e) => (
                    <span
                      key={e}
                      className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] text-ink-200"
                    >
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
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
            <Link href="/service" className="btn btn-outline">
              Все услуги
              <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.slice(0, 4).map((s) => (
              <article
                key={s.slug}
                className="rounded-card border border-line bg-elevated p-5 transition-shadow hover:shadow-lift"
              >
                <Icon.Wrench className="h-6 w-6 text-accent" />
                <h3 className="font-display mt-3 text-sm font-bold">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {s.description}
                </p>
                <p className="mt-3 text-sm font-semibold">
                  от {formatPrice(s.priceFrom)}
                </p>
              </article>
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
              Что говорят владельцы
            </h2>
            <div className="mt-6 flex items-center gap-4 rounded-card border border-line bg-elevated p-5">
              <div className="text-center">
                <p className="font-display text-4xl font-extrabold">4,9</p>
                <div className="mt-1 flex gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon.Star key={i} className="h-3.5 w-3.5" />
                  ))}
                </div>
              </div>
              <div className="border-l border-line pl-4 text-sm">
                <p className="font-semibold">98 отзывов</p>
                <p className="mt-0.5 text-xs text-muted">
                  на картах и в профильных каналах
                </p>
              </div>
            </div>
            <Link href="/reviews" className="btn btn-outline mt-4">
              Все отзывы
            </Link>
          </div>

          <div className="space-y-3">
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
                  <div className="ml-auto flex gap-0.5 text-accent">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Icon.Star key={i} className="h-3.5 w-3.5" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{r.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RIDGE CTA ================= */}
      <section className="relative overflow-hidden border-t border-line bg-ink-950">
        <TaigaRidge className="absolute inset-x-0 bottom-0 w-full text-white/10" />
        <div className="container-app relative py-16 text-center">
          <p className="section-label">Следующий шаг</p>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-3xl leading-tight font-extrabold text-white sm:text-4xl">
            Скажите, какой у вас пикап — покажем, что встанет
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Link href="/contact" className="btn btn-accent !px-6 !py-3">
              Оставить заявку
            </Link>
            <a
              href="tel:+79204330111"
              className="btn btn-outline !border-white/30 !px-6 !py-3 !text-white hover:!border-accent hover:!text-accent"
            >
              <Icon.Phone className="h-4 w-4" />
              +7 (920) 433-01-11
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
