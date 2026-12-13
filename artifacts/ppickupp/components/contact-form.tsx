'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from './icons';
import { useCart } from './cart-provider';
import { formatPrice } from '@/lib/utils';
import { trackGoal } from '@/lib/metrika';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm({ fromCart = false, initialMessage = '' }: { fromCart?: boolean; initialMessage?: string }) {
  const { items, hydrated, total, setQty } = useCart();
  const hasCartItems = fromCart && items.length > 0;
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [channel, setChannel] = useState<'phone' | 'telegram' | 'max'>('phone');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    vehicle: '',
    message: initialMessage,
    consent: false,
  });

  if (fromCart && !hydrated) {
    return <p role="status" className="text-sm text-muted">Загружаем корзину…</p>;
  }

  if (status === 'sent') {
    return (
      <div className="rounded-card border border-line bg-elevated p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-moss/15 text-moss">
          <Icon.Check className="h-7 w-7" />
        </span>
        <h3 className="font-display mt-4 text-lg font-extrabold">
          Заявка принята
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Отвечаем в будни с 9:00 до 18:00. Вне рабочего времени обработаем заявку, когда освободится менеджер.
        </p>
        {notice && (
          <p className="mx-auto mt-3 max-w-sm rounded-lg border border-line bg-sunken px-3 py-2 text-xs text-muted">
            {notice}
          </p>
        )}
        <button onClick={() => setStatus('idle')} className="btn btn-outline mt-5">
          Отправить ещё одну
        </button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    setNotice('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          vehicle: hasCartItems ? '' : form.vehicle,
          message: form.message,
          channel,
          source: hasCartItems ? 'cart' : 'contact-page',
          ...(hasCartItems ? { items: items.map(({ id, qty }) => ({ id, qty })) } : {}),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        notice?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Не удалось отправить заявку');
        setStatus('error');
        return;
      }

      trackGoal(hasCartItems ? 'cart_request' : 'selection_request');
      setNotice(data.notice ?? '');
      setStatus('sent');
      setForm({ name: '', phone: '', vehicle: '', message: '', consent: false });
    } catch {
      setError('Сеть недоступна. Попробуйте позже или позвоните нам.');
      setStatus('error');
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-card border border-line bg-elevated p-6 shadow-card"
    >
      <h3 className="font-display text-lg font-extrabold">{hasCartItems ? 'Заявка на товары из корзины' : 'Оставить заявку'}</h3>
      <p className="mt-1 text-sm text-muted">
        Ответим по наличию, совместимости и стоимости установки.
      </p>

      {status === 'error' && error && (
        <div className="mt-4 rounded-lg border border-rust/40 bg-rust/10 px-3 py-2.5 text-xs text-rust">
          {error}
        </div>
      )}

      {hasCartItems && (
        <>
          <ul className="mt-5 divide-y divide-[var(--line)] rounded-lg border border-line px-4" aria-label="Позиции из корзины">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1 basis-48">
                  <Link href={'/product/' + item.slug} className="font-medium hover:text-accent">{item.title}</Link>
                  <p className="mt-1 text-xs text-muted">{formatPrice(item.price)} за шт.</p>
                </div>
                <div className="flex shrink-0 items-center rounded-lg border border-line" role="group" aria-label={'Количество: ' + item.title}>
                  <button type="button" className="btn btn-ghost h-9 w-9 !p-0" disabled={status === 'sending'}
                    aria-label="Уменьшить количество" onClick={() => setQty(item.id, item.qty - 1)}>
                    <Icon.Minus className="h-4 w-4" />
                  </button>
                  <output className="min-w-7 text-center font-semibold tabular-nums">{item.qty}</output>
                  <button type="button" className="btn btn-ghost h-9 w-9 !p-0" disabled={status === 'sending'}
                    aria-label="Увеличить количество" onClick={() => setQty(item.id, item.qty + 1)}>
                    <Icon.Plus className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3" aria-live="polite">
            <span className="text-sm font-semibold">Товары на сумму</span>
            <strong className="font-display text-lg font-extrabold text-accent">{formatPrice(total)}</strong>
          </div>
        </>
      )}

      {fromCart && !hasCartItems && (
        <p className="mt-4 text-sm text-muted">
          Корзина пуста. <Link href="/catalog" className="text-accent hover:underline">Перейти в каталог</Link> или оставьте заявку на подбор ниже.
        </p>
      )}

      <div className="mt-5 space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Имя</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="field"
            placeholder="Как к вам обращаться"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Телефон</label>
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="field"
            placeholder="+7 (___) ___-__-__"
          />
        </div>

        {!hasCartItems && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Автомобиль
            </label>
            <input
              value={form.vehicle}
              onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
              className="field"
              placeholder="Например: JAC T9, 2023"
            />
          </div>
        )}

        <div>
          <label htmlFor="request-message" className="mb-1.5 block text-xs font-semibold">
            {hasCartItems ? 'Комментарий к заявке (необязательно)' : 'Что нужно'}
          </label>
          <textarea
            id="request-message"
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="field resize-none"
            placeholder={hasCartItems ? 'Например, нужна установка или доставка' : 'Роллета, кунг, дуга… или просто подбор'}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Как вам удобнее ответить
          </label>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ['phone', 'Телефон'],
                ['telegram', 'Telegram'],
                ['max', 'MAX'],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => setChannel(v)}
                className="chip justify-center"
                data-active={channel === v}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 pt-1">
          <input
            type="checkbox"
            required
            checked={form.consent}
            onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="text-xs leading-relaxed text-muted">
            Согласен с политикой обработки данных
          </span>
        </label>

        <button
          type="submit"
          disabled={status === 'sending'}
          className="btn btn-accent w-full !py-3 disabled:opacity-60"
        >
          {status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}
        </button>

        <p className="text-center text-[11px] text-subtle">
          Отвечаем Пн–Пт с 9:00 до 18:00. В остальное время — по мере возможности.
        </p>
      </div>
    </form>
  );
}
