/**
 * Проверка отправки заявки в Telegram.
 * Запуск:  node scripts/test-telegram.mjs
 *
 * Перед запуском заполните .env.local:
 *   TELEGRAM_BOT_TOKEN=...
 *   TELEGRAM_CHAT_ID=...
 */
import fs from 'fs';

function loadEnv() {
  for (const f of ['.env.local', '.env']) {
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
      }
    }
  }
}

loadEnv();

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
  console.error(
    'Не заданы TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID.\n' +
      'Скопируйте .env.example в .env.local и заполните значения.',
  );
  process.exit(1);
}

const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: chatId,
    text: '🛻 <b>Тест заявки с сайта ТАЙГА</b>\n\nЕсли вы видите это сообщение — бот настроен верно.',
    parse_mode: 'HTML',
  }),
});

const data = await res.json();

if (data.ok) {
  console.log('✅ Сообщение отправлено в Telegram.');
} else {
  console.error('❌ Ошибка Telegram:', data.description ?? res.status);
  process.exit(1);
}
