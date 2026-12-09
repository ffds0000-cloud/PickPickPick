'use client';

import Link from 'next/link';
import { useCart } from './cart-provider';
import { Icon } from './icons';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const { open, setOpen, items, total, count, setQty, remove, clear } = useCart();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
        aria-label="Закрыть корзину"
      />
      <aside className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col border-l border-line bg-elevated shadow-lift">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <div className="flex items-center gap-2">
            <Icon.Cart className="h-5 w-5 text-accent" />
            <h2 className="font-display text-base font-bold">
              Корзина
              {count > 0 && (
                <span className="ml-2 text-sm font-normal text-muted">
                  {count}
                </span>
              )}
            </h2>
          </div>
          <button
            className="btn btn-ghost h-9 w-9 !p-0"
            onClick={() => setOpen(false)}
            aria-label="Закрыть"
          >
            <Icon.Close className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <Icon.Cart className="h-12 w-12 text-subtle" />
            <p className="text-sm text-muted">
              Корзина пуста. Загляните в каталог — там есть всё для вашего
              пикапа.
            </p>
            <Link
              href="/catalog"
              onClick={() => setOpen(false)}
              className="btn btn-accent"
            >
              В каталог
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <ul className="divide-y divide-[var(--line)]">
                {items.map((i) => (
                  <li key={i.id} className="flex gap-3 py-4">
                    <div className="grid h-16 w-16 shrink-0 place-items-center chamfer-sm border border-line bg-sunken">
                      <Icon.Car className="h-7 w-7 text-subtle" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${i.slug}`}
                        onClick={() => setOpen(false)}
                        className="text-sm leading-snug font-medium text-app hover:text-accent"
                      >
                        {i.title}
                      </Link>
                      <p className="mt-1 text-sm font-semibold">
                        {formatPrice(i.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex items-center rounded-lg border border-line">
                          <button
                            className="grid h-7 w-7 place-items-center text-muted hover:text-accent"
                            onClick={() => setQty(i.id, i.qty - 1)}
                            aria-label="Уменьшить"
                          >
                            <Icon.Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm">{i.qty}</span>
                          <button
                            className="grid h-7 w-7 place-items-center text-muted hover:text-accent"
                            onClick={() => setQty(i.id, i.qty + 1)}
                            aria-label="Увеличить"
                          >
                            <Icon.Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => remove(i.id)}
                          className="text-muted transition-colors hover:text-rust"
                          aria-label="Удалить"
                        >
                          <Icon.Trash className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="shrink-0 border-t border-line px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Итого</span>
                <span className="font-display text-xl font-extrabold">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-subtle">
                Доставка рассчитывается менеджером. Установка — от 12 000 ₽.
              </p>
              <Link
                href="/contact?from=cart#request"
                onClick={() => setOpen(false)}
                className="btn btn-accent mt-3 w-full"
              >
                Оформить заявку
              </Link>
              <button
                onClick={clear}
                className="btn btn-ghost mt-1 w-full !text-xs"
              >
                Очистить корзину
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
