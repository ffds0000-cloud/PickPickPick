'use client';

import { useState } from 'react';
import { Icon } from './icons';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [channel, setChannel] = useState<'phone' | 'telegram' | 'max'>('phone');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    vehicle: '',
    message: '',
    consent: false,
  });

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
          Свяжемся в рабочее время — Пн–Пт 9:00–17:00. Если вопрос срочный,
          позвоните по номеру в шапке.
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
          vehicle: form.vehicle,
          message: form.message,
          channel,
          source: 'contact-page',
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
      <h3 className="font-display text-lg font-extrabold">Оставить заявку</h3>
      <p className="mt-1 text-sm text-muted">
        Ответим по наличию, совместимости и стоимости установки.
      </p>

      {status === 'error' && error && (
        <div className="mt-4 rounded-lg border border-rust/40 bg-rust/10 px-3 py-2.5 text-xs text-rust">
          {error}
        </div>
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

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Что нужно</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="field resize-none"
            placeholder="Роллета, кунг, дуга… или просто подбор"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Способ связи
          </label>
          <div className="grid gap-2 min-[400px]:grid-cols-3">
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
          * Отвечаем Пн–Пт, 9:00–17:00. Заявки в нерабочее время обработаем в
          следующий рабочий день.
        </p>
      </div>
    </form>
  );
}
