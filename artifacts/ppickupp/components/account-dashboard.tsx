'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAccount } from './account-provider';
import { useCart } from './cart-provider';
import { Icon } from './icons';
import { productsById } from '@/lib/products';
import { formatPrice } from '@/lib/utils';
import type { Lead, Order } from '@/lib/db';

type Tab = 'leads' | 'orders' | 'wishlist';

const statusLabels: Record<string, string> = {
  new: 'Отправлена',
  'in-progress': 'В работе',
  closed: 'Закрыта',
  pending: 'Ожидает',
  contacted: 'Связались',
  done: 'Выполнен',
};

const statusStyles: Record<string, string> = {
  new: 'bg-accent/15 text-accent',
  'in-progress': 'bg-steel/20 text-steel',
  closed: 'bg-moss/20 text-moss',
  pending: 'bg-accent/15 text-accent',
  contacted: 'bg-steel/20 text-steel',
  done: 'bg-moss/20 text-moss',
};

export function AccountDashboard({
  initialLeads,
  initialOrders,
}: {
  initialLeads: Lead[];
  initialOrders: Order[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { logout, wishlist } = useAccount();
  const { items, count, total, clear } = useCart();

  const [tab, setTab] = useState<Tab>('leads');
  const [leads] = useState(initialLeads);
  const [orders] = useState(initialOrders);

  // поддержка deep-link вида /account?tab=orders
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'orders' || t === 'wishlist' || t === 'leads') setTab(t);
  }, [searchParams]);

  const wished = wishlist.flatMap((id) => productsById[id] ? [productsById[id]] : []);

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'leads', label: 'Мои заявки', count: leads.length },
    { id: 'orders', label: 'Заказы', count: orders.length },
    { id: 'wishlist', label: 'Избранное', count: wished.length },
  ];

  return (
    <div className="space-y-6">
      {/* toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="chip"
              data-active={tab === t.id}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="ml-1 opacity-70">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        <button
          onClick={async () => {
            await logout();
            router.push('/');
            router.refresh();
          }}
          className="btn btn-outline !text-xs"
        >
          Выйти
        </button>
      </div>

      {/* ---------- заявки ---------- */}
      {tab === 'leads' && (
        <section className="space-y-3">
          {leads.length === 0 ? (
            <Empty
              title="Заявок пока нет"
              text="Отправьте заявку с сайта — она появится здесь со статусом."
              cta={{ href: '/contact', label: 'Оставить заявку' }}
            />
          ) : (
            leads.map((l) => (
              <article
                key={l.id}
                className="rounded-card border border-line bg-elevated p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                          statusStyles[l.status] ?? ''
                        }`}
                      >
                        {statusLabels[l.status] ?? l.status}
                      </span>
                      <span className="text-xs text-subtle">
                        {new Date(l.createdAt).toLocaleString('ru-RU')}
                      </span>
                    </div>
                    <h3 className="font-display mt-2 text-sm font-bold">
                      {l.vehicle || (l.items?.length ? 'Заявка на товары' : 'Общий запрос')}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {l.name} · <a href={`tel:${l.phone.replace(/[^+\d]/g, '')}`} className="hover:text-accent">{l.phone}</a>
                      {l.channel && ` · ${l.channel}`}
                    </p>
                    {!!l.items?.length && (
                      <ul className="mt-2 space-y-1 text-sm">
                        {l.items.map((item) => (
                          <li key={item.id}>
                            <Link href={'/product/' + item.slug} className="hover:text-accent">{item.title}</Link>
                            {' × '}{item.qty}
                          </li>
                        ))}
                      </ul>
                    )}
                    {l.message && (
                      <p className="mt-2.5 rounded-lg border border-line bg-sunken px-3 py-2 text-xs leading-relaxed text-muted">
                        {l.message}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-subtle">
                    <code>{l.id}</code>
                  </span>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* ---------- заказы ---------- */}
      {tab === 'orders' && (
        <section className="space-y-3">
          {orders.length === 0 && items.length === 0 ? (
            <Empty
              title="Заказов пока нет"
              text="Соберите корзину и оформите заказ — он сохранится здесь."
              cta={{ href: '/catalog', label: 'В каталог' }}
            />
          ) : (
            <>
              {items.length > 0 && (
                <article className="rounded-card border border-accent/40 bg-accent/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="section-label">Текущая корзина</p>
                      <p className="mt-1.5 text-sm text-muted">
                        {count} {count === 1 ? 'позиция' : 'позиций'} на{' '}
                        <span className="font-semibold text-app">
                          {formatPrice(total)}
                        </span>
                      </p>
                    </div>
                    <OrderButton onDone={clear} />
                  </div>
                </article>
              )}

              {orders.map((o) => (
                <article
                  key={o.id}
                  className="rounded-card border border-line bg-elevated p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                          statusStyles[o.status] ?? ''
                        }`}
                      >
                        {statusLabels[o.status] ?? o.status}
                      </span>
                      <p className="mt-2 text-xs text-subtle">
                        {new Date(o.createdAt).toLocaleString('ru-RU')} ·{' '}
                        <code>{o.id}</code>
                      </p>
                    </div>
                    <span className="font-display text-lg font-extrabold">
                      {formatPrice(o.total)}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1 border-t border-line pt-3">
                    {o.items.map((i) => (
                      <li
                        key={i.id}
                        className="flex justify-between gap-3 text-xs text-muted"
                      >
                        <span>
                          {i.title}
                          {i.qty > 1 && ` × ${i.qty}`}
                        </span>
                        <span className="whitespace-nowrap">
                          {formatPrice(i.price * i.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </>
          )}
        </section>
      )}

      {/* ---------- избранное ---------- */}
      {tab === 'wishlist' && (
        <section>
          {wished.length === 0 ? (
            <Empty
              title="В избранном пусто"
              text="Нажмите на сердечко в карточке товара, чтобы отложить его."
              cta={{ href: '/catalog', label: 'В каталог' }}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wished.map((p) => (
                <article
                  key={p.id}
                  className="rounded-card border border-line bg-elevated p-4"
                >
                  <p className="text-[11px] font-semibold tracking-wider text-accent uppercase">
                    {p.subcategory}
                  </p>
                  <h3 className="mt-1.5 text-sm leading-snug font-semibold">
                    <Link href={`/product/${p.slug}`} className="hover:text-accent">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-3 font-display text-lg font-extrabold">
                    {formatPrice(p.price)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function Empty({
  title,
  text,
  cta,
}: {
  title: string;
  text: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-line-strong py-16 text-center">
      <Icon.Car className="h-10 w-10 text-subtle" />
      <div>
        <p className="font-display text-base font-bold">{title}</p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">{text}</p>
      </div>
      <Link href={cta.href} className="btn btn-accent">
        {cta.label}
      </Link>
    </div>
  );
}

function OrderButton({ onDone }: { onDone: () => void }) {
  const { items, total } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            id: i.id,
            title: i.title,
            price: i.price,
            qty: i.qty,
          })),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Не удалось оформить заказ');
        return;
      }
      onDone();
      window.location.reload();
    } catch {
      setError('Сеть недоступна');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button onClick={submit} disabled={busy} className="btn btn-accent !text-xs">
        {busy ? 'Оформляем…' : 'Оформить заказ'}
      </button>
      {error && <span className="text-[11px] text-rust">{error}</span>}
      <span className="text-[11px] text-subtle">{formatPrice(total)}</span>
    </div>
  );
}
