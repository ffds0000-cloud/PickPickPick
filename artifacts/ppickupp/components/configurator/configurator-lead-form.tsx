'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { trackGoal } from '@/lib/metrika';

export function ConfiguratorLeadForm({ selectedIds, ready }: { selectedIds: string[]; ready: boolean }) {
  const inFlight = useRef(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const sending = status === 'sending';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || inFlight.current) return;
    const data = new FormData(event.currentTarget);
    inFlight.current = true;
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'configurator',
          name: data.get('name'),
          phone: data.get('phone'),
          vehicle: data.get('vehicle'),
          consent: data.get('consent') === 'on',
          configuration: selectedIds,
        }),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        setError(result.error ?? 'Не удалось отправить заявку. Попробуйте ещё раз.');
        setStatus('idle');
        return;
      }
      trackGoal('selection_request');
      setStatus('sent');
    } catch {
      setError('Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.');
      setStatus('idle');
    } finally {
      inFlight.current = false;
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="mt-4 rounded-lg border border-line bg-sunken p-4 text-sm">
        <p className="font-semibold">Заявка на комплектацию принята</p>
        <p className="mt-1 text-muted">Свяжемся с вами по указанному номеру.</p>
        <button type="button" className="btn btn-outline mt-3" onClick={() => setStatus('idle')}>
          Оставить ещё одну заявку
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} aria-labelledby="configurator-lead-title">
      <p className="mt-1 text-sm text-muted">Выбранные опции уже добавлены в заявку.</p>
      {error && <p role="alert" className="mt-3 text-sm text-rust">{error}</p>}
      <fieldset disabled={sending} className="mt-3 grid min-w-0 gap-3">
        <label className="grid gap-1 text-sm">
          Имя
          <input className="field" name="name" autoComplete="name" maxLength={120} required />
        </label>
        <label className="grid gap-1 text-sm">
          Телефон
          <input className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel"
            placeholder="+7 (___) ___-__-__" maxLength={40} required />
        </label>
        <label className="grid gap-1 text-sm">
          Марка и модель автомобиля
          <input className="field" name="vehicle" placeholder="Например, JAC T9" maxLength={120} required />
        </label>
        <label className="flex items-start gap-2 text-xs leading-relaxed text-muted">
          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" name="consent" required />
          <span>Соглашаюсь на обработку персональных данных согласно <Link href="/privacy"
            target="_blank" rel="noopener noreferrer" className="text-accent underline">политике конфиденциальности</Link>.</span>
        </label>
        <button type="submit" className="btn btn-accent w-full" disabled={!ready || sending}>
          {sending ? 'Отправляем заявку…' : 'Отправить заявку'}
        </button>
      </fieldset>
    </form>
  );
}
