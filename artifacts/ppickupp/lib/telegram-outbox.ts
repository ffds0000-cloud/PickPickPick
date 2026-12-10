import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Lead } from './db';
import { formatLead } from './telegram';

const directory = path.join(process.cwd(), '.data', 'telegram-outbox');
const leadIdPattern = /^ld_[a-f0-9]{16}$/;

export async function queueTelegramLead(lead: Lead) {
  if (!leadIdPattern.test(lead.id)) throw new Error('Invalid lead ID');
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const file = path.join(directory, `${lead.id}.json`);
  await fs.writeFile(`${file}.tmp`, JSON.stringify({ id: lead.id, text: formatLead(lead) }), { mode: 0o600 });
  await fs.rename(`${file}.tmp`, file);
}

export async function pendingTelegramLeads() {
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const files = (await fs.readdir(directory)).filter((file) => file.endsWith('.json')).sort().slice(0, 8);
  return Promise.all(files.map(async (file) => JSON.parse(await fs.readFile(path.join(directory, file), 'utf8'))));
}

export async function acknowledgeTelegramLead(id: unknown) {
  if (typeof id !== 'string' || !leadIdPattern.test(id)) return false;
  await fs.rm(path.join(directory, `${id}.json`), { force: true });
  return true;
}
