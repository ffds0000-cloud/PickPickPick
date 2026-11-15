import type { Lead } from './db';

/**
 * Отправка заявок в Telegram-бот.
 * Требуется TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID (см. .env.example).
 * Если переменные не заданы, заявка всё равно сохраняется, но помечается
 * как недоставленная — пользователь не должен терять обращение.
 */

const API = 'https://api.telegram.org';

export type TelegramResult = { ok: boolean; error?: string };

export function isTelegramConfigured() {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID,
  );
}

function formatLead(lead: Lead): string {
  const lines = [
    '🛻 <b>Новая заявка с сайта</b>',
    '',
    `<b>Имя:</b> ${escapeHtml(lead.name)}`,
    `<b>Телефон:</b> ${escapeHtml(lead.phone)}`,
  ];

  if (lead.vehicle) lines.push(`<b>Автомобиль:</b> ${escapeHtml(lead.vehicle)}`);
  if (lead.channel) lines.push(`<b>Связь:</b> ${escapeHtml(lead.channel)}`);
  if (lead.message) {
    lines.push('', `<b>Сообщение:</b>`, escapeHtml(lead.message));
  }

  lines.push(
    '',
    `ID: <code>${lead.id}</code>`,
    `Дата: ${new Date(lead.createdAt).toLocaleString('ru-RU')}`,
  );

  return lines.join('\n');
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendLeadToTelegram(lead: Lead): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return { ok: false, error: 'Telegram не настроен (нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)' };
  }

  try {
    const res = await fetch(`${API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatLead(lead),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const data = (await res.json()) as { ok?: boolean; description?: string };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.description ?? `HTTP ${res.status}`,
      };
    }

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Сеть недоступна' };
  }
}
