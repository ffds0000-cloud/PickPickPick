'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './icons';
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
      <div className={cn('hidden border-b lg:block', styles.utility)}>
        <div className="container-app flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-5 text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon.Pin className="h-3.5 w-3.5" />
              Доставка по РФ · 32 города
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon.Shield className="h-3.5 w-3.5" />
              Гарантия до 3 лет
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+79204330111"
              className="inline-flex items-center gap-1.5 font-medium text-app transition-colors hover:text-accent"
            >
              <Icon.Phone className="h-3.5 w-3.5" />
              +7 (920) 433-01-11
            </a>
            <span className="text-subtle">Пн–Пт 9:00–17:00</span>
          </div>
        </div>
      </div>

      {/* --- main bar --- */}
      <div className={cn('container-app flex items-center gap-4', styles.mainBar)}>
        <Link href="/" data-typography="brand" className={cn('group flex items-center gap-2.5', styles.brand)}>
          <span className={cn('relative grid place-items-center chamfer-sm', styles.brandMark)}>
            <Icon.Car className="h-5 w-5" />
          </span>
          <span className="flex flex-col font-display leading-none">
            <span className={cn('font-extrabold', styles.brandWord)}>ТАЙГА</span>
            <span className={cn('mt-1 font-sans text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap', styles.brandCaption)}>
              ВНЕДОРОЖНОЕ ОСНАЩЕНИЕ
            </span>
          </span>
        </Link>

        <div className={styles.requestsNotice}>
          <span className={styles.requestsLabel}>
            ПРИЕМ ЗАЯВОК КРУГЛОСУТОЧНО
          </span>
          <a href="tel:+79778112450" className={styles.requestsPhone}>
            +79778112450
          </a>
        </div>

        <nav aria-label="Основное меню" className={cn('hidden items-center lg:flex', styles.menu)}>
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
            className="btn btn-ghost hidden h-10 w-10 !p-0 md:inline-flex"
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

          <Link href="/contact" className="btn btn-accent hidden lg:inline-flex">
            Заявка
          </Link>

          {/* --- account --- */}
          {ready && user ? (
            <div
              className="relative hidden lg:block"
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
              className="btn btn-outline hidden h-10 !px-3 lg:inline-flex"
            >
              Войти
            </Link>
          )}

          <button
            className="btn btn-ghost h-10 w-10 !p-0 lg:hidden"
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
        <div className={cn('border-t border-line lg:hidden', styles.mobileDrawer)}>
          <div className="container-app max-h-[70vh] overflow-y-auto py-4">
            <p className="section-label mb-2">Каталог</p>
            <div className="grid gap-1 min-[420px]:grid-cols-2">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/catalog/${c.slug}`}
                  className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-app"
                >
                  {c.title}
                </Link>
              ))}
            </div>
            <p className="section-label mt-5 mb-2">Разделы</p>
            <div className="flex flex-col">
              {topLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="border-b border-line py-2.5 text-sm text-app last:border-0"
                >
                  {l.label}
                </Link>
              ))}
              <Link href="/contact" className="py-2.5 text-sm text-app">
                Оставить заявку
              </Link>
              <Link href="/configurator" className="py-2.5 text-sm text-app">
                3D-конфигуратор
              </Link>
              {user ? (
                <Link href="/account" className="py-2.5 text-sm text-accent">
                  Кабинет · {user.name}
                </Link>
              ) : (
                <Link href="/login" className="py-2.5 text-sm text-accent">
                  Войти / зарегистрироваться
                </Link>
              )}
            </div>
            <button
              onClick={toggle}
              className="btn btn-outline mt-4 w-full"
            >
              {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
