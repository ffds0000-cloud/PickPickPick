/**
 * Сбор пула фотографий пикапов с Wikimedia Commons.
 *
 * Фаза 1 (`--collect`): тянет кандидатов в .data/candidates/ и пишет
 * .data/candidates/index.json. Скрипт ничего не фильтрует «на глаз» —
 * отбор делается визуально по контактному листу.
 *
 * Фаза 2 (`--curate`): берёт список одобренных id из .data/curated.json
 * и собирает финальный манифест lib/vehicle-images.ts + public/images/vehicles.
 *
 * Запуск:
 *   node scripts/fetch-vehicle-photos.mjs --collect --limit 90
 *   node scripts/fetch-vehicle-photos.mjs --curate
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POOL_DIR = path.join(ROOT, '.data', 'candidates');
const POOL_INDEX = path.join(ROOT, '.data', 'candidates', 'index.json');
const CURATED = path.join(ROOT, '.data', 'curated.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'vehicles');
const MANIFEST = path.join(ROOT, 'lib', 'vehicle-images.ts');

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'pickup-tuning-site/0.1 (local dev build)';

/* ------------------------------------------------------------------ */
/* Запросы                                                             */
/* ------------------------------------------------------------------ */

const QUERIES = [
  'Toyota Hilux',
  'Ford Ranger pickup',
  'Nissan NP300 Navara',
  'Ford F-150',
  'Chevrolet Silverado',
  'Jeep Gladiator',
  'Mitsubishi Triton L200',
  'Toyota Tundra',
  'Isuzu D-Max',
  'Volkswagen Taro',
  'Mazda BT-50',
  'Great Wall Poer',
  'Great Wall Wingle',
  'GMC Sierra pickup',
  'Foton Tunland',
  'JAC T9 pickup',
  'Changan Hunter Plus',
  'Changan Pao',
  'UAZ Pickup',
  'Nissan Frontier pickup',
  'Ford F-150 pickup truck',
  'pickup truck off road',
  'pickup truck dirt road',
  'pickup truck desert',
  'pickup truck forest',
  'pickup truck snow',
  'pickup truck highway',
  'pickup truck camper shell',
  'pickup truck roll bar',
  'pickup truck lift suspension',
  'pickup truck mud',
  'pickup truck river crossing',
  'off road truck camping',
  'pickup truck mountain road',
  'pickup truck side view',
  'pickup truck front view',
  'pickup truck working',
  'pickup truck expedition',
  'offroad vehicle desert',
  'pickup truck safari',
];

const CATEGORIES = [
  'Pickup trucks',
  'Off-road vehicles',
  'Off-road trucks',
  'Ford Ranger',
  'Toyota Hilux',
  'Nissan NP300',
  'Mitsubishi Triton',
  'Isuzu D-Max',
  'Volkswagen Taro',
  'Ford F-Series',
  'Chevrolet Silverado',
  'Jeep Gladiator',
  'Great Wall Poer',
  'Great Wall Wingle',
  'Mitsubishi L200',
  'GMC Sierra',
  'Foton Tunland',
  'JAC T9',
  'Changan Hunter',
  'UAZ Patriot',
  'Nissan Frontier',
];

/**
 * Второй круг запросов — сюда идут сцены «в поле», а не в шоуруме.
 * Подключается флагом --outdoor.
 */
const OUTDOOR_QUERIES = [
  'pickup truck offroad trail',
  'pickup truck rock crawling',
  'pickup truck mud bog',
  'pickup truck water crossing',
  'pickup truck sand dunes',
  'pickup truck mountain pass',
  'pickup truck forest road',
  'pickup truck desert road',
  'pickup truck snow driving',
  'overland expedition truck',
  'truck camping tent',
  'pickup truck with camper',
  '4x4 driving gravel road',
  'pickup truck suspension flex',
  'pickup truck snorkel lift',
  'off-road truck adventure',
  'pickup truck carrying cargo',
  'pickup truck rear view bed',
  'pickup truck bonnet grille',
  'truck on beach',
  'truck in mountains landscape',
  'pickup truck driving sunset',
  'pickup truck wilderness',
  'pickup truck alpine',
  'pickup truck mud splashes',
];

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

async function api(params) {
  const url =
    API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Марки, которые различаем в названии файла. Порядок важен: длинные
 * названия проверяются первыми, иначе «Silverado» перехватит «GMC Sierra».
 */
const BRAND_PATTERNS = [
  ['Toyota', /hilux|tundra/i],
  ['Ford', /ranger|f-?150|fortran/i],
  ['Nissan', /navara|np300|frontier/i],
  ['Chevrolet', /silverado|chevy/i],
  ['GMC', /sierra|gmc/i],
  ['Jeep', /gladiator/i],
  ['Great Wall', /poer|wingle|pao|cannon/i],
  ['Mitsubishi', /triton|l200/i],
  ['Isuzu', /d-?max/i],
  ['Volkswagen', /taro|amarok/i],
  ['Mazda', /bt-?50/i],
  ['Foton', /tunland|sailor/i],
  ['JAC', /\bjac\b|t9/i],
  ['Changan', /changan|hunter|pao/i],
  ['УАЗ', /uaz|уаз|patriot|p pickup/i],
  ['BAIC', /foton|baic/i],
];

/** Определяет марку по названию файла. */
function detectBrand(title) {
  for (const [brand, re] of BRAND_PATTERNS) {
    if (re.test(title)) return brand;
  }
  return null;
}

function pickFiles(payload) {
  const pages = payload?.query?.pages ?? [];
  const out = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    if (!/^image\/jpeg$/.test(info.mime || '')) continue;
    if (info.width < 1100 || info.height < 650) continue;
    if (info.width / info.height < 1.25) continue;
    const meta = info.extmetadata ?? {};
    out.push({
      title: p.title.replace(/^File:/, '').replace(/\.(jpg|jpeg)$/i, ''),
      url: info.thumburl || info.url,
      descriptionUrl: info.descriptionurl,
      credit: stripHtml(meta.Artist?.value).slice(0, 120) || 'Wikimedia Commons',
      license: stripHtml(meta.LicenseShortName?.value) || 'CC',
      source: 'Wikimedia Commons',
    });
  }
  return out;
}

async function search(query, limit = 60) {
  const payload = await api({
    action: 'query',
    generator: 'search',
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1800',
  });
  return pickFiles(payload);
}

async function categoryMembers(name, limit = 120) {
  const payload = await api({
    action: 'query',
    generator: 'categorymembers',
    gcmtitle: `Category:${name}`,
    gcmtype: 'file',
    gcmlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1800',
  });
  return pickFiles(payload);
}

/* ------------------------------------------------------------------ */
/* Фаза 1: сбор пула                                                   */
/* ------------------------------------------------------------------ */

async function collect(limit, outdoor) {
  await fs.mkdir(POOL_DIR, { recursive: true });

  const found = new Map();
  const queries = outdoor ? [...QUERIES, ...OUTDOOR_QUERIES] : QUERIES;

  for (const q of queries) {
    try {
      const files = await search(q);
      let n = 0;
      for (const f of files) {
        if (!found.has(f.title)) {
          found.set(f.title, { ...f, foundBy: q });
          n++;
        }
      }
      console.log(`search "${q}" -> +${n}`);
    } catch (e) {
      console.error(`search "${q}" failed: ${e.message}`);
    }
  }

  for (const c of CATEGORIES) {
    try {
      const files = await categoryMembers(c);
      let n = 0;
      for (const f of files) {
        if (!found.has(f.title)) {
          found.set(f.title, { ...f, foundBy: `cat:${c}` });
          n++;
        }
      }
      console.log(`category "${c}" -> +${n}`);
    } catch (e) {
      console.error(`category "${c}" failed: ${e.message}`);
    }
  }

  // Ограничение по маркам: поиск по общим запросам выдаёт сотни Hilux и
  // Ranger, а проектам в портфолио нужны и другие марки. Поэтому каждой
  // марке достаётся не больше PER_BRAND файлов.
  //
  // Важно: режем по маркам ДО среза по количеству. Список found идёт в
  // порядке запросов, и срез от начала выкидывал бы все редкие марки.
  const PER_BRAND = 6;
  const brandCount = new Map();
  const candidates = [];

  for (const f of found.values()) {
    const brand = detectBrand(f.title);
    if (brand) {
      const seen = brandCount.get(brand) ?? 0;
      if (seen >= PER_BRAND) continue;
      brandCount.set(brand, seen + 1);
    }
    candidates.push({ ...f, brand });
    if (candidates.length >= limit) break;
  }

  const index = [];

  for (const f of candidates) {
    const brand = f.brand;

    const id = `c${String(index.length + 1).padStart(3, '0')}`;
    const slug = f.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50);
    const file = `${id}-${slug}.jpg`;
    try {
      const res = await fetch(f.url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(String(res.status));
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 40_000) throw new Error('too small');
      await fs.writeFile(path.join(POOL_DIR, file), buf);
      index.push({
        id,
        file: `/images/vehicles/${file}`,
        poolFile: file,
        brand,
        ...f,
      });
      console.log(`${id} [${brand ?? '—'}] ${f.title.slice(0, 56)}`);
    } catch (e) {
      console.error(`skip ${f.title.slice(0, 50)}: ${e.message}`);
    }
  }

  await fs.writeFile(POOL_INDEX, JSON.stringify(index, null, 2), 'utf8');
  console.log(`\npool: ${index.length} candidates in ${POOL_DIR}`);
}

/* ------------------------------------------------------------------ */
/* Фаза 2: сборка финального манифеста из отобранных                  */
/* ------------------------------------------------------------------ */

async function curate() {
  const index = JSON.parse(await fs.readFile(POOL_INDEX, 'utf8'));
  const picked = JSON.parse(await fs.readFile(CURATED, 'utf8'));

  const byId = new Map(index.map((i) => [i.id, i]));
  const chosen = picked
    .map((p) => ({ ...byId.get(p.id), ...p }))
    .filter((p) => p && p.id);

  await fs.mkdir(OUT_DIR, { recursive: true });

  const manifest = [];
  for (const [i, c] of chosen.entries()) {
    const file = `v${String(i + 1).padStart(2, '0')}-${c.id}.jpg`;
    const dest = path.join(OUT_DIR, file);
    // пережимаем: фон грузится на каждой странице, вес важен
    const src = path.join(POOL_DIR, c.poolFile);
    const raw = await fs.readFile(src);
    const buf = await sharp(raw)
      .resize({ width: 1800, withoutEnlargement: true })
      .jpeg({ quality: 74, mozjpeg: true })
      .toBuffer();
    await fs.writeFile(dest, buf);
    console.log(`${file} ${Math.round(buf.length / 1024)} KB`);
    manifest.push({
      id: `v${i + 1}`,
      file: `/images/vehicles/${file}`,
      title: c.title,
      truck: c.truck || 'Пикап',
      setting: c.setting || 'road',
      credit: c.credit,
      license: c.license,
      source: c.source,
    });
  }

  await fs.writeFile(MANIFEST, renderManifest(manifest), 'utf8');
  console.log(`manifest: ${manifest.length} images`);
}

function renderManifest(items) {
  const body = items
    .map(
      (i) =>
        `  {\n` +
        `    id: ${JSON.stringify(i.id)},\n` +
        `    file: ${JSON.stringify(i.file)},\n` +
        `    title: ${JSON.stringify(i.title)},\n` +
        `    truck: ${JSON.stringify(i.truck)},\n` +
        `    setting: ${JSON.stringify(i.setting)},\n` +
        `    credit: ${JSON.stringify(i.credit)},\n` +
        `    license: ${JSON.stringify(i.license)},\n` +
        `    source: ${JSON.stringify(i.source)},\n` +
        `  },`,
    )
    .join('\n');

  return `export type VehicleImage = {
  id: string;
  file: string;
  title: string;
  truck: string;
  setting: 'road' | 'dirt' | 'trail' | 'desert' | 'forest' | 'snow' | 'studio';
  credit: string;
  license: string;
  source: string;
};

export const vehicleImages: VehicleImage[] = [
${body}
];

export function imagesForSetting(
  setting: VehicleImage['setting'],
): VehicleImage[] {
  return vehicleImages.filter((i) => i.setting === setting);
}
`;
}

/* ------------------------------------------------------------------ */

const args = process.argv.slice(2);
const limitIdx = args.indexOf('--limit');
const LIMIT = limitIdx > -1 ? Number(args[limitIdx + 1]) : 90;

if (args.includes('--collect')) {
  await collect(LIMIT, args.includes('--outdoor'));
} else if (args.includes('--curate')) {
  await curate();
} else {
  console.log('usage: --collect [--limit N] | --curate');
}
