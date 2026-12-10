import nodemailer from 'nodemailer';
import { businessEmail } from './business-contacts';
import type { Lead } from './db';
import { formatLead, isTelegramConfigured, sendLeadToTelegram } from './telegram';
import { queueTelegramLead } from './telegram-outbox';

type DeliveryResult = { ok: boolean; error?: string };

async function sendLeadByEmail(lead: Lead, password: string): Promise<DeliveryResult> {
  const transport = nodemailer.createTransport({
    host: 'smtp.mail.ru',
    port: 465,
    secure: true,
    auth: { user: businessEmail, pass: password },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  });
  try {
    await transport.sendMail({
      from: { name: 'Pickup King', address: businessEmail },
      to: businessEmail,
      subject: lead.source === 'cart-order' || lead.items?.length
        ? 'Pickup King — заявка из корзины'
        : 'Pickup King — новая заявка с сайта',
      text: formatLead(lead),
    });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Доставка через SMTP Mail.ru не удалась' };
  }
}

export async function notifyLead(lead: Lead): Promise<DeliveryResult> {
  const password = process.env.MAILRU_SMTP_PASSWORD;
  const queue = process.env.TELEGRAM_PULL_SECRET ? queueTelegramLead(lead).catch(() => {
    console.warn('Pickup King Telegram outbox write failed', lead.id);
  }) : undefined;
  const channels = [
    ...(password ? [sendLeadByEmail(lead, password)] : []),
    ...(!queue && isTelegramConfigured() ? [sendLeadToTelegram(lead)] : []),
  ];
  const results = await Promise.all(channels);
  await queue;
  const errors = results.flatMap(({ error }) => error ? [error] : []);
  if (results.some(({ ok }) => ok)) {
    if (errors.length) console.warn('Pickup King notification channel failed', lead.id, errors.join(' / '));
    return { ok: true };
  }
  return { ok: false, error: errors.join(' / ') || 'Канал уведомлений не настроен' };
}
