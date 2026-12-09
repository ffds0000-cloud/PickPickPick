import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

/**
 * Файловое хранилище для заявок, пользователей, заказов и избранного.
 * Данные лежат в .data/ (в .gitignore). Для продакшена замените этот модуль
 * на адаптер к своей БД — интерфейсы ниже не меняются.
 */

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
};

export type RequestStatus = 'new' | 'in-progress' | 'closed';

export type LeadItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  qty: number;
};

export type Lead = {
  id: string;
  createdAt: string;
  status: RequestStatus;
  name: string;
  phone: string;
  vehicle: string;
  message: string;
  channel: string;
  userId?: string;
  source?: string;
  items?: LeadItem[];
  delivered?: boolean;
  deliveryError?: string;
};

export type Order = {
  id: string;
  createdAt: string;
  userId: string;
  items: Array<{ id: string; title: string; price: number; qty: number }>;
  total: number;
  status: 'pending' | 'contacted' | 'done';
};

export type WishlistEntry = {
  userId: string;
  productId: string;
  createdAt: string;
};

type Db = {
  users: User[];
  leads: Lead[];
  orders: Order[];
  wishlist: WishlistEntry[];
};

const emptyDb: Db = { users: [], leads: [], orders: [], wishlist: [] };

let writeQueue: Promise<unknown> = Promise.resolve();

async function readDb(): Promise<Db> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<Db>;
    return {
      users: parsed.users ?? [],
      leads: parsed.leads ?? [],
      orders: parsed.orders ?? [],
      wishlist: parsed.wishlist ?? [],
    };
  } catch {
    return { ...emptyDb };
  }
}

async function writeDb(db: Db) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

/** Последовательные записи — чтобы параллельные запросы не затирали друг друга. */
function withDb<T>(fn: (db: Db) => Promise<T> | T): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  // не роняем очередь при ошибке
  writeQueue = run.catch(() => undefined);
  return run;
}

// ---------- helpers ----------

export function hashPassword(password: string, salt?: string) {
  const s = salt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return { hash, salt: s };
}

export function verifyPassword(password: string, user: User) {
  const { hash } = hashPassword(password, user.salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(user.passwordHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function newId(prefix: string) {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

// ---------- users ----------

export async function findUserByEmail(email: string) {
  const db = await readDb();
  return db.users.find((u) => u.email === email.toLowerCase()) ?? null;
}

export async function getUser(id: string) {
  const db = await readDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
}) {
  return withDb((db) => {
    const email = input.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) return null;

    const { hash, salt } = hashPassword(input.password);
    const user: User = {
      id: newId('usr'),
      email,
      name: input.name.trim() || email.split('@')[0],
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return user;
  });
}

// ---------- leads (заявки) ----------

export async function createLead(
  input: Omit<Lead, 'id' | 'createdAt' | 'status'>,
) {
  return withDb((db) => {
    const lead: Lead = {
      ...input,
      id: newId('ld'),
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    db.leads.push(lead);
    return lead;
  });
}

export async function getLeads(userId?: string) {
  const db = await readDb();
  const list = userId
    ? db.leads.filter((l) => l.userId === userId)
    : db.leads;
  return list.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setLeadStatus(id: string, status: RequestStatus) {
  return withDb((db) => {
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) return null;
    lead.status = status;
    return lead;
  });
}

export async function markLeadDelivered(id: string, error?: string) {
  return withDb((db) => {
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) return null;
    lead.delivered = !error;
    lead.deliveryError = error;
    return lead;
  });
}

// ---------- orders ----------

export async function createOrder(
  input: Omit<Order, 'id' | 'createdAt' | 'status'>,
) {
  return withDb((db) => {
    const order: Order = {
      ...input,
      id: newId('ord'),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    db.orders.push(order);
    return order;
  });
}

export async function getOrders(userId: string) {
  const db = await readDb();
  return db.orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ---------- wishlist ----------

export async function getWishlist(userId: string) {
  const db = await readDb();
  return db.wishlist
    .filter((w) => w.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function toggleWishlist(userId: string, productId: string) {
  return withDb((db) => {
    const idx = db.wishlist.findIndex(
      (w) => w.userId === userId && w.productId === productId,
    );
    if (idx >= 0) {
      db.wishlist.splice(idx, 1);
      return false;
    }
    db.wishlist.push({
      userId,
      productId,
      createdAt: new Date().toISOString(),
    });
    return true;
  });
}
