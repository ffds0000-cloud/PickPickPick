'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAccount } from '@/components/account-provider';
import { Icon } from '@/components/icons';

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAccount();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
      }
      router.push('/account');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Что-то пошло не так');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-app grid min-h-[70vh] items-center py-14">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-card border border-line bg-elevated p-6 shadow-card">
          <div className="flex rounded-lg border border-line p-1">
            {(
              [
                ['login', 'Вход'],
                ['register', 'Регистрация'],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                onClick={() => {
                  setMode(v);
                  setError('');
                }}
                className="flex-1 rounded-md py-2 text-sm font-semibold transition-colors"
                style={
                  mode === v
                    ? { background: 'var(--accent)', color: 'var(--accent-fg)' }
                    : undefined
                }
              >
                {l}
              </button>
            ))}
          </div>

          <h1 className="font-display mt-6 text-xl font-extrabold">
            {mode === 'login' ? 'Вход в кабинет' : 'Создание аккаунта'}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {mode === 'login'
              ? 'История заявок, заказы и избранное в одном месте.'
              : 'Пароль — от 8 символов. Данные хранятся на нашем сервере.'}
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-rust/40 bg-rust/10 px-3 py-2.5 text-xs text-rust">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-3">
            {mode === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Имя</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="field"
                  placeholder="Как вас зовут"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Email</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="field"
                placeholder="you@example.ru"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">Пароль</label>
              <input
                required
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="field"
                placeholder="Минимум 8 символов"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn btn-accent w-full !py-3 disabled:opacity-60"
            >
              {busy
                ? 'Отправляем…'
                : mode === 'login'
                  ? 'Войти'
                  : 'Зарегистрироваться'}
            </button>
          </form>

          <Link
            href="/"
            className="btn btn-ghost mt-3 w-full !text-xs"
          >
            ← Вернуться на главную
          </Link>
        </div>

        <p className="mt-4 text-center text-xs text-subtle">
          Входя, вы соглашаетесь с{' '}
          <Link href="/privacy" className="underline hover:text-accent">
            политикой обработки данных
          </Link>
        </p>
      </div>
    </div>
  );
}
