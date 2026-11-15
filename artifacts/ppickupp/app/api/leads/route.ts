import { NextResponse } from 'next/server';
import { createLead, markLeadDelivered } from '@/lib/db';
import { sendLeadToTelegram } from '@/lib/telegram';
import { getSessionUserId } from '@/lib/session';

export const runtime = 'nodejs';

type Payload = {
  name?: string;
  phone?: string;
  vehicle?: string;
  message?: string;
  channel?: string;
  source?: string;
};

function clean(v: unknown, max = 500): string {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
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

  const userId = await getSessionUserId();

  const lead = await createLead({
    name,
    phone,
    vehicle,
    message,
    channel,
    source,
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
