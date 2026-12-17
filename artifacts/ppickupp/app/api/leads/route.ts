import { NextResponse } from 'next/server';
import { createLead, markLeadDelivered, type LeadItem } from '@/lib/db';
import { notifyLead } from '@/lib/lead-notifications';
import { getSessionUserId } from '@/lib/session';
import { products, productsById } from '@/lib/products';
import { configuratorOptionMap } from '@/lib/configurator';
import { normalizeIds } from '@/components/configurator/config-state';
import { siteOrigin } from '@/lib/seo';

export const runtime = 'nodejs';

type Payload = {
  name?: string;
  phone?: string;
  vehicle?: string;
  message?: string;
  channel?: string;
  source?: string;
  items?: unknown;
  configuration?: unknown;
  consent?: unknown;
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
  let message = clean(body.message, 2000);
  const vehicle = clean(body.vehicle, 120).replace(/\s+/gu, ' ');
  let channel = clean(body.channel, 40) || 'phone';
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

  if (source === 'configurator') {
    if (!vehicle) {
      return NextResponse.json({ error: 'Укажите марку и модель автомобиля' }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json({ error: 'Подтвердите согласие на обработку персональных данных' }, { status: 400 });
    }
    if (!/^[+()\d\s-]{7,40}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))) {
      return NextResponse.json({ error: 'Укажите действующий номер телефона' }, { status: 400 });
    }
    const raw = body.configuration;
    if (!Array.isArray(raw) || !raw.length || raw.length > 40 || body.items !== undefined ||
        !raw.every((id): id is string => typeof id === 'string' && Object.hasOwn(configuratorOptionMap, id))) {
      return NextResponse.json({ error: 'Проверьте выбранное оснащение' }, { status: 400 });
    }
    const ids = normalizeIds(raw);
    if (ids.length !== raw.length || ids.some(id => !raw.includes(id))) {
      return NextResponse.json({ error: 'Обновите комплектацию и повторите отправку' }, { status: 400 });
    }
    const url = new URL('/configurator', siteOrigin ?? 'https://pickupking.ru');
    url.searchParams.set('opts', ids.join(','));
    channel = 'phone';
    message = [...ids.map(id => '• ' + configuratorOptionMap[id].name), '', 'Ссылка на сборку:', url.href].join('\n');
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

  const result = await notifyLead(lead);
  await markLeadDelivered(lead.id, result.ok ? undefined : result.error);

  return NextResponse.json({
    ok: true,
    id: lead.id,
    delivered: result.ok,
    ...(result.ok ? {} : { notice: 'Заявка сохранена, но канал доставки недоступен' }),
  });
}
