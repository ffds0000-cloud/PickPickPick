import { NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword } from '@/lib/db';
import { createSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const email = (body.email ?? '').trim().toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  const user = await findUserByEmail(email);

  // одинаковый ответ для «нет пользователя» и «неверный пароль»
  if (!user || !verifyPassword(password, user)) {
    return NextResponse.json(
      { error: 'Неверный email или пароль' },
      { status: 401 },
    );
  }

  await createSession(user.id);

  return NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name },
  });
}
