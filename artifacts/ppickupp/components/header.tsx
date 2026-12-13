'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { PickupKingLogo, PickupKingMark } from './pickup-king-mark';
import { businessPhones } from '@/lib/business-contacts';
import { useTheme } from './theme-provider';
import { useCart } from './cart-provider';
import { useAccount } from './account-provider';
import { categories } from '@/lib/catalog-meta';
import { cn } from '@/lib/utils';
import styles from './header.module.css';

const topLinks = [
  { href: '/service', label: 'Установочный центр' },
  { href: '/portfolio', label: 'Наши работы' },
  { href: '/contact', label: 'Контакты' },
  { href: '/about', label: 'О компании' },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const { count, setOpen } = useCart();
  const { user, ready } = useAccount();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [accOpen, setAccOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setCatOpen(false);
    setAccOpen(false);
  }, [pathname]);

  return (
    <header className={cn('sticky top-0 z-50', styles.header)}>
      {/* --- utility strip --- */}
      <div className={cn('hidden border-b xl:block', styles.utility)}>
        <div className="container-app flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-5 text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon.Pin className="h-3.5 w-3.5" />
              Доставка по РФ · 32 города
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon.Shield className="h-3.5 w-3.5" />
              Гарантия на товары 1 год
            </span>
          </div>
          <span className="text-subtle">Пн–Пт 9:00–18:00</span>
        </div>
      </div>

      {/* --- main bar --- */}
      <div className={cn('container-app flex items-center gap-4', styles.mainBar)}>
        <PickupKingMark />

        <div className={styles.requestsNotice}>
          <span className={styles.requestsLabel}>
            <span className={styles.requestsBadge} aria-hidden="true">24/7</span>
            ПРИЁМ ЗАЯВОК КРУГЛОСУТОЧНО
          </span>
          <div className={styles.requestsPhones}>
            {businessPhones.map(({ name, number, href }) => (
              <a key={href} href={href} className={styles.requestsPhone} aria-label={`Позвонить: ${name}, ${number}`}>
                <span className={styles.phoneName}>
                  <Icon.Phone className="size-3.5 shrink-0" />
                  {name}
                </span>
                <span className={styles.phoneNumber}>{number}</span>
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Основное меню" className={cn('hidden items-center xl:flex', styles.menu)}>
          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              className={cn('btn btn-ghost', styles.menuLink)}
              data-active={catOpen}
              aria-expanded={catOpen}
            >
              Каталог
              <Icon.Chevron
                className={cn(
                  'h-3.5 w-3.5 transition-transform',
                  catOpen && 'rotate-90',
                )}
              />
            </button>
            {catOpen && (
              <div className="absolute top-full left-0 w-[30rem] rounded-card border border-line bg-elevated p-3 shadow-lift">
                <div className="grid grid-cols-2 gap-1">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/catalog/${c.slug}`}
                      className="group rounded-lg px-3 py-2.5 transition-colors hover:bg-sunken"
                    >
                      <span className="block text-sm font-semibold text-app group-hover:text-accent">
                        {c.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-muted">
                        {c.subtitle}
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/catalog"
                  className="mt-2 flex items-center justify-between rounded-lg border border-dashed border-line-strong px-3 py-2.5 text-sm font-semibold text-accent transition-colors hover:border-accent"
                >
                  Весь каталог
                  <Icon.Arrow className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          {topLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'btn btn-ghost',
                styles.menuLink,
                pathname.startsWith(l.href) && 'text-accent',
              )}
              aria-current={pathname.startsWith(l.href) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={cn('ml-auto flex items-center gap-1.5', styles.actions)}>
          <button
            className="btn btn-ghost h-10 w-10 !p-0"
            onClick={toggle}
            aria-label="Переключить тему"
            title="Светлая / тёмная тема"
          >
            {theme === 'dark' ? (
              <Icon.Sun className="h-4.5 w-4.5" />
            ) : (
              <Icon.Moon className="h-4.5 w-4.5" />
            )}
          </button>

          <Link
            href="/catalog"
            className="btn btn-ghost hidden h-10 w-10 !p-0 md:inline-flex"
            aria-label="Поиск"
          >
            <Icon.Search className="h-4.5 w-4.5" />
          </Link>

          <button
            onClick={() => setOpen(true)}
            className="btn btn-outline relative h-10 !px-3"
            aria-label="Корзина"
          >
            <Icon.Cart className="h-4.5 w-4.5" />
            <span className="hidden sm:inline">Корзина</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-fg">
                {count}
              </span>
            )}
          </button>

          <Link href="/contact" className="btn btn-accent hidden xl:inline-flex">
            Заявка
          </Link>

          {/* --- account --- */}
          {ready && user ? (
            <div
              className="relative hidden xl:block"
              onMouseEnter={() => setAccOpen(true)}
              onMouseLeave={() => setAccOpen(false)}
            >
              <Link
                href="/account"
                className="btn btn-ghost h-10 !px-3"
                aria-expanded={accOpen}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-fg">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate xl:inline">
                  {user.name}
                </span>
                <Icon.Chevron
                  className={cn(
                    'h-3.5 w-3.5 transition-transform',
                    accOpen && 'rotate-90',
                  )}
                />
              </Link>
              {accOpen && (
                <div className="absolute top-full right-0 w-56 rounded-card border border-line bg-elevated p-2 shadow-lift">
                  <div className="border-b border-line px-3 pt-2 pb-3">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <div className="pt-1">
                    <Link
                      href="/account"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-app transition-colors hover:bg-sunken"
                    >
                      <Icon.Grid className="h-4 w-4 text-steel" />
                      Мои заявки
                    </Link>
                    <Link
                      href="/account?tab=orders"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-app transition-colors hover:bg-sunken"
                    >
                      <Icon.Cart className="h-4 w-4 text-steel" />
                      Заказы
                    </Link>
                    <Link
                      href="/account?tab=wishlist"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-app transition-colors hover:bg-sunken"
                    >
                      <Icon.Star className="h-4 w-4 text-steel" />
                      Избранное
                    </Link>
                    <Link
                      href="/configurator"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-app transition-colors hover:bg-sunken"
                    >
                      <Icon.Car className="h-4 w-4 text-steel" />
                      3D-конфигуратор
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="btn btn-outline hidden h-10 !px-3 xl:inline-flex"
            >
              Войти
            </Link>
          )}

          <button
            className="btn btn-ghost h-10 w-10 !p-0 xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Меню"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <Icon.Close className="h-5 w-5" />
            ) : (
              <Icon.Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* --- mobile drawer --- */}
      {mobileOpen && (
        <div className={cn('border-t border-line xl:hidden', styles.mobileDrawer)}>
          <div className={cn('container-app max-h-[75dvh] overscroll-contain overflow-y-auto py-3', styles.mobileDrawerScroll)}>
            <p className="section-label mb-2">Каталог</p>
            <div className="relative isolate grid grid-cols-2 gap-x-4 sm:gap-x-8">
              <PickupKingLogo light className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-auto w-24 -translate-x-1/2 -translate-y-1/2 opacity-15 sm:w-32" />
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/catalog/${c.slug}`}
                  className="py-2 pr-1 text-app hover:text-accent"
                >
                  {c.title}
                </Link>
              ))}
            </div>
            <p className="section-label mt-4 mb-2">Разделы</p>
            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8">
              {topLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="py-2 text-app hover:text-accent"
                >
                  {l.label}
                </Link>
              ))}
              <Link href="/contact" className="py-2 text-app hover:text-accent">
                Оставить заявку
              </Link>
              <Link href="/configurator" className="py-2 text-app hover:text-accent">
                3D-конфигуратор
              </Link>
              {user ? (
                <Link href="/account" className="py-2 text-accent">
                  Кабинет · {user.name}
                </Link>
              ) : (
                <Link href="/login" className="py-2 text-accent">
                  Войти / зарегистрироваться
                </Link>
              )}
            </div>
            <button
              onClick={toggle}
              className="btn btn-outline mt-3 w-full !py-2"
            >
              {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
