import { NextResponse } from 'next/server';
import { createLead, markLeadDelivered, type LeadItem } from '@/lib/db';
import { sendLeadToTelegram } from '@/lib/telegram';
import { getSessionUserId } from '@/lib/session';
import { products, productsById } from '@/lib/products';

export const runtime = 'nodejs';

type Payload = {
  name?: string;
  phone?: string;
  vehicle?: string;
  message?: string;
  channel?: string;
  source?: string;
  items?: unknown;
};

function clean(v: unknown, max = 500): string {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    const raw: unknown = await request.json();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid request body');
    body = raw as Payload;
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 });
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 2000);
  const vehicle = clean(body.vehicle, 120);
  const channel = clean(body.channel, 40) || 'phone';
  const source = clean(body.source, 60);

  if (!name || !phone) {
    return NextResponse.json(
      { error: 'Укажите имя и телефон' },
      { status: 400 },
    );
  }

  if (!/^[+()\d\s-]{6,40}$/.test(phone)) {
    return NextResponse.json(
      { error: 'Телефон выглядит некорректно' },
      { status: 400 },
    );
  }

  const items: LeadItem[] = [];
  if (body.items !== undefined || source === 'cart') {
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > products.length) {
      return NextResponse.json({ error: 'Проверьте товары в корзине' }, { status: 400 });
    }
    const seen = new Set<string>();
    for (const item of body.items) {
      const id = item?.id;
      const qty = item?.qty;
      const product = typeof id === 'string' && Object.hasOwn(productsById, id) ? productsById[id] : undefined;
      if (!product || product.priceOnRequest || !Number.isSafeInteger(qty) || qty < 1 || seen.has(product.id)) {
        return NextResponse.json({ error: 'Одна из позиций недоступна или указано неверное количество. Проверьте корзину.' }, { status: 400 });
      }
      seen.add(product.id);
      items.push({
        id: product.id,
        slug: product.slug,
        title: product.title,
        description: product.summary,
        price: product.price,
        qty,
      });
    }
  }

  const userId = await getSessionUserId();

  const lead = await createLead({
    name,
    phone,
    vehicle,
    message,
    channel,
    source,
    ...(items.length ? { items } : {}),
    ...(userId ? { userId } : {}),
  });

  // отправляем в Telegram; при недоступности заявка всё равно сохранена
  const result = await sendLeadToTelegram(lead);
  await markLeadDelivered(lead.id, result.ok ? undefined : result.error);

  return NextResponse.json({
    ok: true,
    id: lead.id,
    delivered: result.ok,
    ...(result.ok ? {} : { notice: 'Заявка сохранена, но канал доставки недоступен' }),
  });
}
