const outboxUrl = 'https://pickupking.ru/api/telegram-outbox';

const worker = {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/run' || request.method !== 'POST') {
      return new Response(null, { status: 404 });
    }
    const encoder = new TextEncoder();
    const supplied = encoder.encode(request.headers.get('authorization') ?? '');
    const expected = encoder.encode(`Bearer ${env.RELAY_SECRET}`);
    if (!env.RELAY_SECRET || supplied.length !== expected.length || !crypto.subtle.timingSafeEqual(supplied, expected)) {
      return Response.json({ ok: false }, { status: 401 });
    }
    try {
      await worker.scheduled(null, env);
      return Response.json({ ok: true });
    } catch (error) {
      console.error(String(error));
      return Response.json({ ok: false }, { status: 502 });
    }
  },

  async scheduled(_event, env) {
    if (!env.RELAY_SECRET || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      throw new Error('Telegram worker is missing configuration');
    }

    const headers = { Authorization: `Bearer ${env.RELAY_SECRET}` };
    const outbox = await fetch(outboxUrl, { headers, redirect: 'manual', signal: AbortSignal.timeout(6000) });
    if (!outbox.ok) throw new Error(`Outbox HTTP ${outbox.status}`);
    const { leads } = await outbox.json();

    for (const { id, text } of leads) {
      const longMessage = text.length > 4096;
      let body;
      let telegramHeaders;
      if (longMessage) {
        body = new FormData();
        body.set('chat_id', env.TELEGRAM_CHAT_ID);
        body.set('caption', `Pickup King · ${id}`);
        body.set('document', new Blob([text], { type: 'text/plain;charset=utf-8' }), `pickup-king-${id}.txt`);
      } else {
        telegramHeaders = { 'Content-Type': 'application/json' };
        body = JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } });
      }

      const method = longMessage ? 'sendDocument' : 'sendMessage';
      let sent;
      try {
        sent = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
          method: 'POST', headers: telegramHeaders, body, redirect: 'manual', signal: AbortSignal.timeout(4500),
        });
      } catch {
        throw new Error('Telegram connection failed');
      }
      const result = await sent.json().catch(() => null);
      if (!sent.ok || result?.ok !== true) {
        const description = typeof result?.description === 'string'
          ? result.description.replace(/[\r\n]/g, ' ').slice(0, 240)
          : 'no error description';
        const migration = Number.isSafeInteger(result?.parameters?.migrate_to_chat_id)
          ? `; migrate_to_chat_id=${result.parameters.migrate_to_chat_id}`
          : '';
        throw new Error(`Telegram rejected ${id} with HTTP ${sent.status}: ${description}${migration}`);
      }

      const ack = await fetch(outboxUrl, {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ id }),
        redirect: 'manual', signal: AbortSignal.timeout(5000),
      });
      if (!ack.ok) throw new Error(`Outbox acknowledgement HTTP ${ack.status} for ${id}`);
      console.info(`Delivered ${id}`);
    }
  },
};

export default worker;
