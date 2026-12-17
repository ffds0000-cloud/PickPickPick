import type { Lead } from './db';
import { siteLink } from './seo';
import { formatPrice } from './utils';

const API = 'https://api.telegram.org';

export type TelegramResult = { ok: boolean; error?: string };

export function isTelegramConfigured() {
  return Boolean(
    (process.env.TELEGRAM_RELAY_URL && process.env.TELEGRAM_RELAY_SECRET)
    || (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
  );
}

const channelNames: Record<string, string> = { phone: 'Телефон', telegram: 'Telegram', max: 'MAX' };

export function formatLead(lead: Lead) {
  const fromConfigurator = lead.source === 'configurator';
  const title = fromConfigurator ? 'Новая заявка из 3D-конфигуратора Pickup King'
    : lead.items?.length ? 'Новая заявка из корзины Pickup King' : 'Новая заявка с сайта Pickup King';
  const lines = [
    title,
    'ID: ' + lead.id,
    'Дата: ' + new Date(lead.createdAt).toLocaleString('ru-RU'),
    '',
    'Имя: ' + lead.name,
    'Телефон: ' + lead.phone,
  ];

  if (lead.vehicle) lines.push('Автомобиль: ' + lead.vehicle);
  if (lead.channel) lines.push('Как ответить: ' + (channelNames[lead.channel] ?? lead.channel));
  if (lead.message) {
    if (fromConfigurator) lines.push('', 'Выбранная комплектация:', lead.message);
    else lines.push('', (lead.items?.length ? 'Комментарий: ' : 'Что нужно: ') + lead.message);
  }

  if (lead.items?.length) {
    lines.push('', 'Товары в заявке:');
    for (const [index, item] of lead.items.entries()) {
      lines.push('', (index + 1) + '. ' + item.title, 'Количество: ' + item.qty + ' · Цена за единицу: ' + formatPrice(item.price));
      if (item.description) lines.push(item.description);
      lines.push(siteLink('/product/' + item.slug));
    }
    lines.push('', 'Итого: ' + formatPrice(lead.items.reduce((sum, item) => sum + item.price * item.qty, 0)));
  }

  return lines.join('\n');
}

export async function sendLeadToTelegram(lead: Lead): Promise<TelegramResult> {
  const relayUrl = process.env.TELEGRAM_RELAY_URL;
  const relaySecret = process.env.TELEGRAM_RELAY_SECRET;
  if (relayUrl && relaySecret) {
    try {
      const url = new URL(relayUrl);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid relay URL');
      const res = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        headers: { Authorization: `Bearer ${relaySecret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: lead.id, text: formatLead(lead) }),
        signal: AbortSignal.timeout(6000),
      });
      const data = (await res.json()) as { ok?: boolean };
      if (res.ok && data.ok === true) return { ok: true };
    } catch {
      // Keep secrets and customer details out of error reports.
    }
    return { ok: false, error: 'Сервис доставки в Telegram не принял заявку' };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return { ok: false, error: 'Telegram не настроен (нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)' };
  }

  const text = formatLead(lead);
  const isDocument = text.length > 4096;
  let body: BodyInit;
  let headers: HeadersInit | undefined;

  if (isDocument) {
    const file = new FormData();
    file.set('chat_id', chatId);
    file.set('caption', 'Новая заявка Pickup King · ' + lead.id + '\n' + lead.name + ' · ' + lead.phone);
    file.set('document', new Blob([text], { type: 'text/plain;charset=utf-8' }), 'pickup-king-' + lead.id + '.txt');
    body = file;
  } else {
    headers = { 'Content-Type': 'application/json' };
    body = JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } });
  }

  try {
    const res = await fetch(API + '/bot' + token + (isDocument ? '/sendDocument' : '/sendMessage'), {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(10000),
    });
    const data = (await res.json()) as { ok?: boolean; description?: string };

    if (!res.ok || !data.ok) {
      return { ok: false, error: data.description ?? 'HTTP ' + res.status };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Не удалось связаться с Telegram' };
  }
}
