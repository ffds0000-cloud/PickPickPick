import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { slugify } from '../lib/slug.ts';

const input = process.argv[2];
const expectedCount = Number(process.argv[3]);
if (!input || !Number.isSafeInteger(expectedCount) || expectedCount < 1) {
  throw new Error('Usage: node scripts/import-mbm-catalog.mjs <API export directory> <expected count> [decoded product headings JSON]');
}

const files = (await readdir(input)).filter((file) => /^page-\d+\.json$/.test(file));
const source = (await Promise.all(files.map(async (file) =>
  JSON.parse(await readFile(join(input, file), 'utf8')),
))).flat().sort((a, b) => b.id - a.id);
if (source.length !== expectedCount || new Set(source.map(({ id }) => id)).size !== expectedCount) {
  throw new Error('The export is incomplete or contains duplicate product IDs');
}

const headingsFile = process.argv[4] ?? join(input, 'product-titles.json');
const headings = JSON.parse(await readFile(headingsFile, 'utf8'));
if (source.some(({ id }) => typeof headings['mbm-' + id] !== 'string' || !headings['mbm-' + id].trim())) {
  throw new Error('The export is missing one or more product-page headings');
}

const categoryGroups = {
  rollety: ['rollety-elektricheskie', 'rollety-mehanicheskie'],
  kryshki: ['kryshka-4-sekcii', 'kryshki-kuzova'],
  kungi: ['kungi'],
  dugi: ['dugi-bezopasnosti'],
  diski: ['kolesnye-diski'],
  vkladysh: ['vkladyshi-v-kuzov'],
  tyuning: ['bampery-silovye', 'bamper_zadniy', 'bamper_peredniy', 'vneshniy_tyuning',
    'zashchity-dnishcha', 'kapoty', 'porogi', 'reshetki-radiatora', 'komplekty-podveski'],
  ekspediciya: ['rejlingi-na-kryshu', 'paneli-molle'],
  oborudovanie: ['lebedki', 'prochee-oborudovanie', 'farkop', 'boksy-povorotnye', 'avtoboksy-na-kuzov',
    'vkladysh', 'vykatnye-platformy', 'takelazhnyj-krepezh'],
};
const categoryMap = new Map(Object.entries(categoryGroups).flatMap(([group, values]) =>
  values.map((value) => [value, group]),
));
const categoryNames = new Map(JSON.parse(await readFile(join(input, 'categories.json'), 'utf8'))
  .map(({ slug, name }) => [slug, name]));

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–',
  mdash: '—', laquo: '«', raquo: '»', times: '×', deg: '°', hellip: '…', rsquo: '’' };
function plain(value = '') {
  return value.replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, entity) => {
      if (!entity.startsWith('#')) return entities[entity.toLowerCase()] ?? whole;
      const codePoint = entity[1].toLowerCase() === 'x'
        ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : whole;
    }).replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

function terms(product, taxonomy) {
  return product.attributes.filter((attribute) => attribute.taxonomy === taxonomy).flatMap((a) => a.terms);
}

function normalized(value) {
  return plain(value).toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function contains(text, value) {
  return (' ' + text + ' ').includes(' ' + normalized(value) + ' ');
}

const brands = new Set(source.flatMap((p) => terms(p, 'pa_brand').map(({ name }) => plain(name))));
const modelMakes = new Map();
for (const product of source) {
  const makes = terms(product, 'pa_brand');
  if (makes.length !== 1) continue;
  for (const model of terms(product, 'pa_model')) {
    if (!modelMakes.has(model.id)) modelMakes.set(model.id, new Set());
    modelMakes.get(model.id).add(plain(makes[0].name));
  }
}


function baseModel(name) {
  return plain(name)
    .replace(/\s+(?:19|20)\d{2}(?:\s*[-–]\s*(?:19|20)?\d{2}|\+)?(?:\s+гг?\.?)?$/iu, '')
    .trim();
}

function vehicleKey(name) {
  return normalized(name)
    .replace(/\b([а-я])(?=\d)/gu, (letter) => ({ т: 't', х: 'x', с: 'c', в: 'b' })[letter] ?? letter)
    .replace(/\b(f|bt|d)\s+(?=\d|max\b)/gu, '$1')
    .replace(/\bking\s+kong\b/g, 'kingkong');
}

const knownVehicles = new Map();
for (const product of source) {
  for (const term of terms(product, 'pa_model')) {
    const model = baseModel(term.name);
    const makes = modelMakes.get(term.id);
    if (makes?.size !== 1 || !model) continue;
    const [brand] = makes;
    knownVehicles.set(brand + ' ' + model, { brand, model });
  }
}
for (const [brand, model, ...aliases] of [
  ['Toyota', 'Land Cruiser 79', 'Land Cruiser 79'],
  ['Toyota', 'Hilux', 'Hilux Revo', 'Hilux Vigo'],
  ['Ford', 'F-150', 'F150'],
  ['Foton', 'Tunland V7', 'Foton V7', 'Tunland V7', 'V7/V9'],
  ['Foton', 'Tunland V9', 'Foton V9', 'Tunland V9', 'V7/V9'],
  ['Foton', 'Tunland G7', 'Foton G7', 'Tunland G7', 'G7/G9'],
  ['Foton', 'Tunland G9', 'Foton G9', 'Tunland G9', 'G7/G9'],
  ['Great Wall', 'Poer King Kong', 'Poer King Kong', 'Poer Kingkong'],
  ['Dodge', 'Ram 1500', 'Dodge RAM', 'RAM 1500'],
  ['УАЗ', 'Пикап', 'УАЗ пикап'],
]) {
  knownVehicles.set(brand + ' ' + model, { brand, model, aliases });
}

const modelCandidates = [...knownVehicles.values()].filter(({ model }) => model.length >= 2);

const vehicles = new Map();
const details = {};
const slugs = new Set();
const facts = [
  ['Порошковое покрытие', /порошков\p{L}*\s+(?:покрыти|покраск|окрас|окраш)/iu],
  ['Посадочные места под дополнительный свет', /(?:посадочные места|креплени\p{L}*)\s+(?:под|для)\s+(?:LED|оптики|прожектор)/iu],
  ['Крепление на штатные точки', /(?:в|на)\s+штатные\s+(?:отверстия|точки|места)/iu],
  ['Остекление с тонировкой', /тонированн\p{L}*\s+(?:стекл|остеклен)/iu],
  ['Уплотнения', /(?:резинов|силиконов)\p{L}*\s+уплотн/iu],
];
const factualKeys = /^(?:материал|окрас(?:ка)?|цвет|покрытие|размер\p{L}*|габарит\p{L}*|длина|высота|ширина|вес|масса|нагрузка|грузоподъ[её]мность|остекление|количество (?:ст[её]кол|секций)|толщина|диаметр|напряжение|мощность|тяговое усилие|тип (?:привода|замка)|комплектация|монтаж|крепление|объ[её]м|степень защиты)(?:\s+[\p{L}-]+){0,3}$/iu;

function extractSpecs(product, body, title) {
  const result = {};
  for (const attribute of product.attributes) {
    if (attribute.taxonomy || !factualKeys.test(plain(attribute.name))) continue;
    const values = attribute.terms.map(({ name }) => plain(name)).filter(Boolean);
    if (values.length) result[plain(attribute.name)] = values.join(', ');
  }

  for (const block of (product.description + '\n' + product.short_description).matchAll(/<(li|p|tr)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = plain(block[2].replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ': '));
    const colon = text.indexOf(':');
    if (colon < 1) continue;
    const key = text.slice(0, colon);
    const value = text.slice(colon + 1).trim().replace(/[.;]$/, '');
    if (factualKeys.test(key) && value && value.length <= 110 && !/гаранти|совместимость/iu.test(value)) {
      result[key] ??= value;
    }
  }

  if (!result.Материал) {
    const material = body.match(/(?:из|материал\s*[:–-])\s+(алюмини(?:я|й)|(?:нержавеющей\s+)?стал[ьи]|АБС[- ]пластика|ABS[- ]пластика|полиэтилена)/iu)?.[1];
    if (material) {
      result.Материал = /алюмини/iu.test(material) ? 'Алюминий'
        : /нержавеющ/iu.test(material) ? 'Нержавеющая сталь'
        : /стал/iu.test(material) ? 'Сталь'
        : /полиэтилен/iu.test(material) ? 'Полиэтилен' : 'ABS-пластик';
    }
  }
  for (const [label, pattern] of facts) {
    if (pattern.test(body)) result[label] ??= 'Есть';
  }

  const description = plain(product.short_description + ' ' + product.description);
  const titleAndLead = title + ' ' + description.slice(0, 340);
  const direct = (label, pattern) => {
    const value = titleAndLead.match(pattern)?.[1];
    if (value) result[label] ??= value.trim();
  };

  direct('Размеры', /\b(\d+(?:[.,]\d+)?\s*[xх×]\s*\d+(?:[.,]\d+)?\s*[xх×]\s*\d+(?:[.,]\d+)?(?:\s*(?:мм|см))?)/iu);
  direct('Толщина', /(?:толщин\p{L}*\s*(?:[:—–]\s*)?|\(алюминий\)\s*)(\d+(?:[.,]\d+)?\s*мм)/iu);
  direct('Нагрузка', /нагрузк\p{L}*\s*(?:до|[:—–]|на диск)?\s*(\d+(?:[.,]\d+)?\s*кг)/iu);
  direct('Диаметр диска', /(?:диски?|диск)\s+(R\d+)/iu);
  direct('Ширина диска', /(?:R\d+\s+)(\d+(?:[.,]\d+)?J)/iu);
  direct('Разболтовка', /(\d\s*[xх×]\s*\d{2,3}(?:[.,]\d+)?)(?=\s+ET)/iu);
  direct('Вылет диска', /\bET\s*([−–+-]?\s*\d+)/iu);
  direct('Центральное отверстие', /\bDIA\s*(\d+(?:[.,]\d+)?)/iu);
  direct('Фиксация', /фиксаци\p{L}*\s+(в\s+\d+\s+положениях)/iu);

  const glazing = title.match(/(\d)\s+ст[её]кл/iu)?.[1];
  if (glazing) result.Остекление ??= glazing + (Number(glazing) > 4 ? ' стёкол' : ' стекла');
  if (/без ст[её]кол/iu.test(title)) result.Остекление ??= 'Без стёкол';
  if (/четыр[её]хсекционн|(?:^|\s)4\s*секции/iu.test(title)) result['Количество секций'] ??= '4';
  if (/тр[её]хсекционн|(?:^|\s)3\s*секции/iu.test(title)) result['Количество секций'] ??= '3';
  if (/пятисекционн|(?:^|\s)5\s*секций/iu.test(title)) result['Количество секций'] ??= '5';
  if (/роллет[аы]\s+механическ/iu.test(title)) result['Тип привода'] ??= 'Ручной';
  if (/роллет[аы]\s+электрическ/iu.test(title)) result['Тип привода'] ??= 'Электрический';
  if (/со стоп[- ]сигналом/iu.test(title)) result['Стоп-сигнал'] ??= 'Предусмотрен';
  if (/алюминиев\p{L}*|\(алюминий\)/iu.test(title)) result.Материал ??= 'Алюминий';
  if (/порошков\p{L}*\s+(?:окрас|окраш|покраск|покрыти)/iu.test(titleAndLead)) result.Покрытие ??= 'Порошковое';
  if (/хромирован|[«(]хром[»)]/iu.test(title)) result.Покрытие ??= 'Хромированное';
  if (/корпус\s*[—–-]\s*пластиков/iu.test(titleAndLead)) result.Материал ??= 'Пластик';
  if (/поворотный\s+\(правый\)/iu.test(title)) result['Сторона установки'] ??= 'Правая';
  if (/поворотный\s+\(левый\)/iu.test(title)) result['Сторона установки'] ??= 'Левая';


  direct('Количество фар', /(\d+\s+фар(?:а|ы)?)(?=\s|$)/iu);
  direct('Длина кузова', /(\d+(?:[.,]\d+)?\s*(?:FT|фут(?:ов|а)?))(?:\s|$)/iu);
  direct('Исполнение', /\b(D3|T-Premium|4S\s+STANDART|4S\s+PRO|RAMBOX)\b/iu);
  if (/\bABS[- ]пластик|АБС[- ]пластик/iu.test(titleAndLead)) result.Материал ??= 'ABS-пластик';
  if (/из карбона/iu.test(title)) result.Материал ??= 'Карбон';
  if (/(?:рулевое колесо|руль)/iu.test(title) && /штатные кнопки|мультифункциональн\p{L}*\s+кнопк/iu.test(description)) result['Управление на руле'] ??= 'Штатные кнопки';
  if (/порошков\p{L}*\s+окрас/iu.test(description) && /ч[её]рн\p{L}*\s+порошков/iu.test(description)) result.Цвет ??= 'Чёрный';
  if (/(?:^|\s)хром(?:\s|$)/iu.test(title)) result.Покрытие ??= 'Хромированное';
  if (/фикс(?:ация|ируется)\s+в\s+4\s+положениях/iu.test(description)) result.Фиксация ??= 'В 4 положениях';

  const sku = plain(product.sku);
  if (sku) result.Артикул = sku;
  return result;
}

const purposePatterns = [
  [/панел[ьи]\s+molle/iu, 'Панель MOLLE помогает разместить в кузове инструменты и снаряжение.'],
  [/выкатная платформа/iu, 'Выкатная платформа облегчает доступ к грузу у переднего борта.'],
  [/буксировочная петля/iu, 'Петлю устанавливают на предусмотренную точку крепления рамы.'],
  [/^кунг\b|^кунг\s/iu, 'Кунг закрывает грузовой кузов и позволяет разместить вещи выше бортов.'],
  [/рейлинг[и]? на крышу/iu, 'Рейлинги служат основой для поперечин и багажных креплений.'],
  [/экспедиционный (?:ящик|бокс)|ящик-бокс/iu, 'Бокс предназначен для хранения и перевозки снаряжения.'],
  [/механическая.*роллета|роллета механическая/iu, 'Механическая роллета закрывает грузовой кузов и открывается вручную.'],
  [/электрическая.*роллета|роллета электрическая/iu, 'Роллета закрывает грузовой кузов и открывается электроприводом.'],
];

const selection = {
  rollety: 'Сверьте длину кузова и тип направляющих, особенно если уже установлена дуга.',
  kryshki: 'Перед заказом проверьте размеры грузовой платформы и расположение креплений.',
  kungi: 'При выборе кунга учтите размеры кузова, остекление и доступ к грузу.',
  dugi: 'При подборе дуги проверьте места крепления и наличие крышки или роллеты на кузове.',
  diski: 'При выборе дисков сверьте диаметр, вылет, разболтовку и посадочное отверстие.',
  vkladysh: 'Для заказа уточните размеры кузова и расположение штатных креплений.',
  tyuning: 'При заказе укажите поколение автомобиля и установленное штатное оборудование.',
  ekspediciya: 'Оцените место крепления и габариты оборудования для поездок и перевозки груза.',
  oborudovanie: 'Перед заказом уточните монтажные размеры и комплектацию выбранного изделия.',
};

const items = source.map((product) => {
  const id = 'mbm-' + product.id;
  const title = headings[id];
  const normalizedTitle = plain(product.name);
  const titleKey = normalized(normalizedTitle);
  const categorySlug = /^вкладыш в кузов(?: |$)/u.test(titleKey)
    ? 'vkladyshi-v-kuzov'
    : product.categories[0]?.slug ?? new URL(product.permalink).pathname.split('/')[2];
  const category = categoryMap.get(categorySlug);
  if (!category) throw new Error('Unmapped product category: ' + categorySlug);
  const taggedMakes = terms(product, 'pa_brand').map(({ name }) => plain(name));
  const titleMakes = [...brands].filter((make) => contains(titleKey, make));
  const makes = [...new Set([...taggedMakes, ...titleMakes])];
  const pairs = [];
  for (const term of terms(product, 'pa_model')) {
    const known = makes.filter((make) => modelMakes.get(term.id)?.has(make));
    const model = baseModel(term.name);
    const candidates = known.length ? known : makes.length === 1 ? makes : [];
    for (const brand of candidates) {
      const label = brand + ' ' + model;
      pairs.push(label);
      vehicles.set(label, { brand, model, label });
    }
  }


  if (!pairs.length) {
    const target = vehicleKey(normalizedTitle);
    let matches = modelCandidates.filter(({ brand, model, aliases = [] }) => {
      const match = [model, ...aliases].some((alias) =>
        (' ' + target + ' ').includes(' ' + vehicleKey(alias) + ' '));
      return match && (makes.includes(brand) ||
        (vehicleKey(model).length > 3 && !/^(?:пикап|pickup|ram|ranger)$/iu.test(model)));
    });
    if (matches.some(({ brand }) => makes.includes(brand))) {
      matches = matches.filter(({ brand }) => makes.includes(brand));
    }
    for (const { brand, model } of matches) {
      const key = vehicleKey(model);
      if (matches.some((other) => other.brand === brand &&
          vehicleKey(other.model).length > key.length &&
          (' ' + vehicleKey(other.model) + ' ').includes(' ' + key + ' '))) continue;
      const label = brand + ' ' + model;
      pairs.push(label);
      vehicles.set(label, { brand, model, label });
      if (!makes.includes(brand)) makes.push(brand);
    }
  }

  const body = plain(product.description + ' ' + product.short_description);
  const specs = extractSpecs(product, body, normalizedTitle);
  const illustrative = /фото(?:графия)?\s+показывает\s+образец|на фотографии показан образец|визуализация по исходному образцу|фото\s+(?:для примера|для иллюстрации)/iu.test(body);
  const featuredSpecs = Object.entries(specs).filter(([name]) => name !== 'Артикул').slice(0, 3);
  const factsLine = featuredSpecs.map(([name, value]) => value === 'Есть' ? name : name + ' — ' + value).join('; ');
  const purpose = purposePatterns.find(([pattern]) => pattern.test(normalizedTitle))?.[1];
  const models = [...new Set(pairs)];
  const primaryModel = models.length === 1 ? models[0] : undefined;
  const includeModel = primaryModel && !contains(titleKey, primaryModel);
  const summary = [
    factsLine && factsLine + '.',
    !factsLine && models.length > 0 && ('Подбор для ' + models.slice(0, 3).join(', ') +
      (models.length > 3 ? ' и других моделей.' : '.')),
    !factsLine && !models.length && (purpose ?? selection[category]),
  ].filter(Boolean).join(' ');
  const price = product.prices.price === '' ? 0
    : Number(product.prices.price) / 10 ** product.prices.currency_minor_unit;
  if (product.prices.currency_code !== 'RUB' || !Number.isFinite(price) || price < 0) {
    throw new Error('Invalid price for product ' + product.id);
  }
  const regular = Number(product.prices.regular_price) / 10 ** product.prices.currency_minor_unit;
  const priceOnRequest = !product.is_purchasable || price === 0;
  const slugBase = slugify(decodeURIComponent(product.slug)) || 'mbm-' + product.id;
  const slug = slugs.has(slugBase) ? slugBase + '-' + product.id : slugBase;
  if (slugs.has(slug)) throw new Error('Duplicate route: ' + slug);
  slugs.add(slug);
  const images = [...new Set(product.images.map(({ id: imageId, src }) => {
    const url = new URL(src);
    const extension = extname(url.pathname).toLowerCase();
    if (url.protocol !== 'https:' || url.host !== 'mbmtech.ru' ||
        !url.pathname.startsWith('/wp-content/uploads/') ||
        !Number.isSafeInteger(imageId) || !/\.(jpe?g|png|webp)$/.test(extension)) {
      throw new Error('Unexpected image: ' + src);
    }
    return '/images/mbm/' + imageId + extension;
  }))];
  const modelText = includeModel ? ' для ' + primaryModel : '';
  const salesText = priceOnRequest ? 'Уточните цену и условия заказа'
    : 'Узнайте цену и закажите';
  details[id] = {
    specs,
    paragraphs: [
      salesText + ' в Pickup King: ' + title + modelText + '.',
      purpose,
      factsLine && factsLine + '.',
      illustrative && 'На фото показан пример изделия. Внешний вид и крепления зависят от исполнения.',
      selection[category],
    ].filter(Boolean),
  };

  return {
    id, slug, title, category,
    subcategory: plain(categoryNames.get(categorySlug) ?? product.categories[0]?.name ?? 'Механические роллеты'),
    brand: makes[0] ?? '',
    vehicleBrands: makes,
    compatible: models,
    price,
    ...(regular > price && !priceOnRequest ? { oldPrice: regular } : {}),
    ...(priceOnRequest ? { priceOnRequest } : {}),
    unit: 'шт.',
    rating: 0,
    reviews: 0,
    stock: Number(product.is_in_stock),
    badges: [],
    summary,
    images,
  };
});

const facets = [...vehicles.values()].sort((a, b) =>
  a.label.localeCompare(b.label, 'ru', { numeric: true }),
);
for (const [file, value] of [
  ['mbm-products.json', items], ['mbm-product-details.json', details], ['mbm-vehicles.json', facets],
]) {
  await writeFile(new URL('../lib/' + file, import.meta.url), JSON.stringify(value, null, 2) + '\n');
}
console.log(JSON.stringify({
  products: items.length,
  images: new Set(items.flatMap((item) => item.images)).size,
  vehicles: facets.length,
  makes: new Set(items.flatMap((item) => item.vehicleBrands)).size,
  withoutMake: items.filter((item) => !item.vehicleBrands.length).length,
  withoutModel: items.filter((item) => !item.compatible.length).length,
  priceOnRequest: items.filter((item) => item.priceOnRequest).length,
}));
