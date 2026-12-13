import { businessEmail } from '@/lib/business-contacts';
import { BusinessPhoneLinks } from '@/components/business-phone-links';
import Link from 'next/link';
import { PickupKingLogo, PickupKingMark } from './pickup-king-mark';
import { Icon } from './icons';
import { categories } from '@/lib/catalog-meta';
import { cityNames } from '@/lib/content';
import pageBackground from './page-background.module.css';

const columns = [
  {
    title: 'Каталог',
    icon: Icon.Grid,
    links: categories.map(({ slug, title }) => ({ href: '/catalog/' + slug, label: title })),
  },
  {
    title: 'Покупателям',
    icon: Icon.Cart,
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
    icon: Icon.Shield,
    links: [
      { href: '/portfolio', label: 'Портфолио работ' },
      { href: '/about', label: 'О компании' },
      { href: '/certificates', label: 'Сертификаты' },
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
        <div className={`container-app grid grid-cols-[minmax(0,1fr)_auto] items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-6 ${pageBackground.invite}`}>
          <div>
            <p className="section-label">Быстрое оснащение</p>
            <h2 className="font-display mt-2 text-base leading-tight font-extrabold wrap-anywhere min-[390px]:text-xl sm:text-3xl">
              Подберём оборудование для вашего пикапа
            </h2>
          </div>
          <PickupKingLogo className="col-start-2 h-auto w-14 justify-self-end sm:w-20 lg:col-start-3 lg:row-start-1 lg:w-24" />
          <div className="col-span-2 grid justify-items-start gap-5 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:justify-items-end">
            <Link href="/contact" className="btn btn-accent">
              Оставить заявку
            </Link>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <BusinessPhoneLinks />
            </div>
          </div>
        </div>
      </div>

      <div className="container-app grid gap-7 py-9 xl:grid-cols-[minmax(max-content,1fr)_minmax(0,2.7fr)] lg:gap-9 lg:py-12">
        {/* brand */}
        <div>
          <PickupKingMark light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Оснащение пикапов и внедорожников: роллеты, кунги, крышки кузова,
            дуги и экспедиционное оборудование. Подбираем, доставляем и
            устанавливаем в 32 городах России.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={'mailto:' + businessEmail} className="btn btn-outline !py-2 !text-xs">
              {businessEmail}
            </a>
          </div>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-3">
          {columns.map(({ title, links, icon: GroupIcon }) => (
            <nav key={title} aria-label={title} className="min-w-0 overflow-hidden rounded-card border border-line bg-elevated shadow-card">
              <h3 className="font-display flex items-center gap-2.5 border-b border-line bg-sunken px-4 py-3 text-sm font-bold text-accent">
                <GroupIcon className="size-4 shrink-0" />
                {title}
              </h3>
              <ul className="grid gap-x-3 px-2 py-2 min-[420px]:grid-cols-2 md:grid-cols-1">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-muted transition-colors hover:bg-sunken hover:text-accent focus-visible:bg-sunken focus-visible:text-accent"
                    >
                      <span>{label}</span>
                      <Icon.Chevron className="size-3 shrink-0 text-accent" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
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
          <p>© {new Date().getFullYear()} Pickup King. Не является публичной офертой.</p>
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
