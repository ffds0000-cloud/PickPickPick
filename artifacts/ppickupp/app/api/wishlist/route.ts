import { NextResponse } from 'next/server';
import { getWishlist, toggleWishlist } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Требуется вход' }, { status: 401 });
  }
  return NextResponse.json({ ok: true, items: await getWishlist(userId) });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Требуется вход' }, { status: 401 });
  }

  let body: { productId?: string };
  try {
    body = (await request.json()) as { productId?: string };
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const productId = (body.productId ?? '').trim();
  if (!productId) {
    return NextResponse.json({ error: 'Не указан товар' }, { status: 400 });
  }

  const inWishlist = await toggleWishlist(userId, productId);
  return NextResponse.json({ ok: true, inWishlist });
}
