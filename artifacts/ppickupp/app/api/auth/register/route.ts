import { NextResponse } from 'next/server';
import { createUser, findUserByEmail } from '@/lib/db';
import { createSession } from '@/lib/session';

export const runtime = 'nodejs';

function clean(v: unknown, max = 200): string {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: { email?: string; name?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const email = clean(body.email, 160).toLowerCase();
  const name = clean(body.name, 120);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: 'Укажите корректный email' },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Пароль должен быть не короче 8 символов' },
      { status: 400 },
    );
  }

  if (await findUserByEmail(email)) {
    return NextResponse.json(
      { error: 'Пользователь с таким email уже зарегистрирован' },
      { status: 409 },
    );
  }

  const user = await createUser({ email, name, password });
  if (!user) {
    return NextResponse.json(
      { error: 'Не удалось создать пользователя' },
      { status: 500 },
    );
  }

  await createSession(user.id);

  return NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name },
  });
}
