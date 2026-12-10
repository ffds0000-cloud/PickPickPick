import { timingSafeEqual } from 'node:crypto';
import { acknowledgeTelegramLead, pendingTelegramLeads } from '@/lib/telegram-outbox';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorize(request: Request) {
  const secret = process.env.TELEGRAM_PULL_SECRET;
  if (!secret) return false;
  const received = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: Request) {
  if (!authorize(request)) return reply({ ok: false }, 401);
  return reply({ leads: await pendingTelegramLeads() });
}

export async function POST(request: Request) {
  if (!authorize(request)) return reply({ ok: false }, 401);
  const body = await request.json().catch(() => null);
  if (!await acknowledgeTelegramLead(body?.id)) return reply({ ok: false }, 400);
  return reply({ ok: true });
}
