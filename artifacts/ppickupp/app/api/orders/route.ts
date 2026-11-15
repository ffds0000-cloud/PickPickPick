import { NextResponse } from 'next/server';
import { createOrder, getOrders, createLead, markLeadDelivered } from '@/lib/db';
import { sendLeadToTelegram } from '@/lib/telegram';
import { getSessionUserId, getCurrentUser } from '@/lib/session';

export const runtime = 'nodejs';

type IncomingItem = { id?: string; title?: string; price?: number; qty?: number };

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Требуется вход' }, { status: 401 });
  }
  return NextResponse.json({ ok: true, orders: await getOrders(userId) });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Требуется вход' }, { status: 401 });
  }

  let body: { items?: IncomingItem[] };
  try {
    body = (await request.json()) as { items?: IncomingItem[] };
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const items = (body.items ?? [])
    .filter((i) => typeof i.title === 'string' && typeof i.price === 'number')
    .map((i) => ({
      id: String(i.id ?? i.title),
      title: String(i.title).slice(0, 300),
      price: Math.max(0, Number(i.price)),
      qty: Math.min(99, Math.max(1, Number(i.qty ?? 1))),
    }));

  if (items.length === 0) {
    return NextResponse.json({ error: 'Корзина пуста' }, { status: 400 });
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const order = await createOrder({ userId, items, total });

  // дублируем заказ как заявку, чтобы он пришёл в тот же канал связи
  const account = await getCurrentUser();
  const lead = await createLead({
    name: account?.name ?? 'Заказ из корзины',
    phone: '',
    vehicle: items.map((i) => `${i.title} × ${i.qty}`).join(', ').slice(0, 120),
    message: `Заказ ${order.id} на сумму ${total} ₽`,
    channel: 'site',
    source: 'cart-order',
    userId,
  });
  const sent = await sendLeadToTelegram(lead);
  await markLeadDelivered(lead.id, sent.ok ? undefined : sent.error);

  return NextResponse.json({ ok: true, order });
}
