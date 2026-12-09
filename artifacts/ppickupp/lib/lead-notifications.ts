import nodemailer from 'nodemailer';
import { businessEmail } from './business-contacts';
import type { Lead } from './db';
import { formatLead, isTelegramConfigured, sendLeadToTelegram } from './telegram';

export async function notifyLead(lead: Lead): Promise<{ ok: boolean; error?: string }> {
  const password = process.env.MAILRU_SMTP_PASSWORD;
  if (password) {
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
      if (!isTelegramConfigured()) return { ok: false, error: 'Доставка через SMTP Mail.ru не удалась' };
    }
  }

  if (isTelegramConfigured()) return sendLeadToTelegram(lead);
  return { ok: false, error: 'Канал уведомлений не настроен' };
}
