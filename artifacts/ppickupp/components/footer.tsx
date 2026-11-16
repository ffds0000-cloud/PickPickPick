import Link from 'next/link';
import { Icon } from './icons';
import { categories } from '@/lib/catalog-meta';
import { cityNames } from '@/lib/content';
import pageBackground from './page-background.module.css';

const columns = [
  {
    title: 'Покупателям',
    links: [
      { href: '/catalog', label: 'Каталог оборудования' },
      { href: '/configurator', label: '3D-конфигуратор' },
      { href: '/service', label: 'Установочные центры' },
      { href: '/service#services', label: 'Услуги и запись' },
      { href: '/faq', label: 'Вопросы и ответы' },
      { href: '/delivery', label: 'Доставка и оплата' },
    ],
  },
  {
    title: 'Компания',
    links: [
      { href: '/portfolio', label: 'Портфолио работ' },
      { href: '/about', label: 'О компании' },
      { href: '/reviews', label: 'Отзывы' },
      { href: '/blog', label: 'Блог' },
      { href: '/login', label: 'Личный кабинет' },
      { href: '/wholesale', label: 'Оптовым клиентам' },
    ],
  },
];

export function Footer() {
  return (
    <footer className={pageBackground.footer}>
      {/* CTA strip */}
      <div className="border-b border-line">
        <div className={`container-app grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center ${pageBackground.invite}`}>
          <div>
            <p className="section-label">Подбор за 1 час</p>
            <h2 className="font-display mt-2 text-2xl leading-tight font-extrabold sm:text-3xl">
              Не знаете, что подойдёт вашему пикапу?
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              Пришлите марку, модель и год выпуска — подберём совместимое
              оборудование и рассчитаем стоимость установки.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Link href="/contact" className="btn btn-accent">
              Оставить заявку
            </Link>
            <a href="tel:+79204330111" className="btn btn-outline">
              <Icon.Phone className="h-4 w-4" />
              Позвонить
            </a>
          </div>
        </div>
      </div>

      <div className="container-app grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        {/* brand */}
        <div className="lg:col-span-2">
          <div data-typography="brand" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center chamfer-sm bg-accent text-accent-fg">
              <Icon.Car className="h-5 w-5" />
            </span>
            <span className="font-display text-lg leading-none font-extrabold">
              ТАЙГА
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Оснащение пикапов и внедорожников: роллеты, кунги, крышки кузова,
            дуги и экспедиционное оборудование. Проектируем, производим и
            устанавливаем в 32 городах России.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="tel:+79204330111" className="btn btn-outline !py-2 !text-xs">
              +7 (920) 433-01-11
            </a>
            <a href="mailto:info@tayga-auto.ru" className="btn btn-outline !py-2 !text-xs">
              info@tayga-auto.ru
            </a>
          </div>
        </div>

        {/* catalog */}
        <div>
          <p className="section-label mb-3">Каталог</p>
          <ul className="space-y-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/catalog/${c.slug}`}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <p className="section-label mb-3">{col.title}</p>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* geo strip */}
      <div className="border-t border-line">
        <div className="container-app py-5">
          <p className="section-label mb-3">География работы</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {cityNames.map((c) => (
              <span key={c} className="text-xs text-muted">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-app flex flex-col gap-3 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ТАЙГА. Не является публичной офертой.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-accent">
              Политика обработки данных
            </Link>
            <Link href="/privacy#cookies" className="hover:text-accent">
              Cookie
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
