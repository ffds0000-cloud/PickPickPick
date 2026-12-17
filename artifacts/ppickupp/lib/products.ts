import type { Product } from './types';
import { slugify } from './slug';
import importedProducts from './mbm-products.json';
import additionalCategoryProducts from './mbm-catalog-sections.json';
import vehicleFilter from './mbm-vehicle-filter.json';
import catalogOrder from './mbm-catalog-order.json';
import coverOverrides from './mbm-cover-overrides.json';

export const productWarranty = '1 год';

type Seed = {
  title: string;
  category: string;
  subcategory: string;
  compatible: string[];
  price: number;
  oldPrice?: number;
  summary: string;
  specs: Record<string, string>;
  badges?: string[];
  stock?: number;
  rating?: number;
  reviews?: number;
};

const seeds: Seed[] = [
  {
    title: 'Роллета электрическая D3 с подсветкой стоп-сигнала',
    category: 'rollety',
    subcategory: 'Электрическая — D3, стоп-сигнал',
    compatible: ['Changan Hunter Plus', 'JAC T9', 'Great Wall Poer', 'Mitsubishi L200'],
    price: 94000,
    oldPrice: 108000,
    summary:
      'Электрическая роллета с алюминиевым коробом и подсветкой стоп-сигнала. Автоматическое открытие за 8 секунд, защита от перегруза.',
    specs: {
      'Тип привода': 'Электрический',
      'Материал короба': 'Алюминий, анодирование',
      'Время открытия': '8 сек',
      'Грузоподъёмность': '120 кг',
      'Подсветка стоп-сигнала': 'Да',
      Гарантия: '2 года',
    },
    badges: ['Хит', 'С подсветкой'],
    rating: 4.9,
    reviews: 47,
    stock: 12,
  },
  {
    title: 'Роллета механическая T-Premium с алюминиевым коробом',
    category: 'rollety',
    subcategory: 'Механическая — T-Premium',
    compatible: ['Ford Ranger', 'Nissan Frontier', 'Toyota Hilux', 'Isuzu D-Max'],
    price: 62000,
    summary:
      'Механическая роллета с усиленными направляющими и тросовым механизмом. Не требует электропитания.',
    specs: {
      'Тип привода': 'Механический',
      'Материал короба': 'Алюминий, 2 мм',
      'Направляющие': 'Усиленные, T-профиль',
      'Грузоподъёмность': '150 кг',
      Гарантия: '2 года',
    },
    badges: ['Механика', 'Надёжная'],
    rating: 4.8,
    reviews: 61,
    stock: 18,
  },
  {
    title: 'Роллета механическая с широкими направляющими',
    category: 'rollety',
    subcategory: 'Механическая — широкие направляющие',
    compatible: ['УАЗ Пикап', 'Volkswagen Amarok', 'Fiat Fullback', 'Foton Tunland G7'],
    price: 54000,
    summary:
      'Расширенные направляющие для перевозки крупногабаритного груза. Усиленный каркас и защёлка в открытом состоянии.',
    specs: {
      'Тип привода': 'Механический',
      'Ширина направляющих': '180 мм',
      'Грузоподъёмность': '200 кг',
      'Фиксация в открытом состоянии': 'Есть',
    },
    badges: ['Под большие грузы'],
    rating: 4.6,
    reviews: 22,
    stock: 9,
  },
  {
    title: 'Крышка кузова секционная алюминиевая, 4 секции',
    category: 'kryshki',
    subcategory: '4 секции',
    compatible: ['Toyota Hilux', 'Mitsubishi L200', 'Nissan Frontier', 'Isuzu D-Max'],
    price: 78000,
    oldPrice: 86000,
    summary:
      'Алюминиевая секционная крышка с герметичным прилеганием. Фиксируется изнутри, замки в комплекте.',
    specs: {
      'Количество секций': '4',
      'Материал': 'Алюминий 1,5 мм',
      'Защита от УФ': 'Порошковое покрытие',
      'Грузоподъёмность': '100 кг',
      Гарантия: '3 года',
    },
    badges: ['Топ', 'Алюминий'],
    rating: 4.9,
    reviews: 88,
    stock: 15,
  },
  {
    title: 'Крышка кузова секционная 3 секции',
    category: 'kryshki',
    subcategory: '3 секции',
    compatible: ['Chevrolet Colorado', 'Great Wall Poer', 'JAC T6', 'Foton Tunland G9'],
    price: 58000,
    summary:
      'Компактная трёхсекционная крышка. Подходит для пикапов со стандартной длиной кузова.',
    specs: {
      'Количество секций': '3',
      'Материал': 'Алюминий 1,2 мм',
      'Грузоподъёмность': '80 кг',
    },
    rating: 4.7,
    reviews: 34,
    stock: 21,
  },
  {
    title: 'Крышка кузова секционная 5 секций',
    category: 'kryshki',
    subcategory: '5 секций',
    compatible: ['RAM 1500', 'Ford F-150', 'Chevrolet Silverado', 'GMC Sierra'],
    price: 96000,
    summary:
      'Пятисекционная крышка для длинного кузова. Максимальная герметичность и жёсткость рамы.',
    specs: {
      'Количество секций': '5',
      'Материал': 'Алюминий 1,8 мм',
      'Грузоподъёмность': '120 кг',
    },
    badges: ['Для длинного кузова'],
    rating: 4.8,
    reviews: 41,
    stock: 7,
  },
  {
    title: 'Кунг экспедиционный 4 стекла',
    category: 'kungi',
    subcategory: 'Экспедиционный',
    compatible: ['Ford Ranger', 'Toyota Hilux', 'Mitsubishi L200'],
    price: 268000,
    oldPrice: 295000,
    summary:
      'Экспедиционный кунг с полной теплоизоляцией, отопителем и скрытыми креплениями. Спальное место в сложенном виде.',
    specs: {
      'Тип': 'Экспедиционный',
      'Стеклопакет': '4 стекла, двойное остекление',
      'Отопление': 'Дизельная печь 2 кВт',
      'Толщина стенок': '50 мм',
      'Вес': '185 кг',
      Гарантия: '2 года',
    },
    badges: ['Топ', 'Остекление', 'Отопление'],
    rating: 5.0,
    reviews: 26,
    stock: 4,
  },
  {
    title: 'Кунг туристический 2 стекла',
    category: 'kungi',
    subcategory: 'Туристический',
    compatible: ['JAC T9', 'Great Wall Poer', 'Changan Hunter Plus', 'Foton Tunland G9'],
    price: 174000,
    summary:
      'Компактный кунг для туризма. Лёгкий, быстро устанавливается, складывается для хранения.',
    specs: {
      'Тип': 'Туристический',
      'Стеклопакет': '2 стекла',
      'Толщина стенок': '30 мм',
      'Вес': '95 кг',
    },
    badges: ['Компактный'],
    rating: 4.7,
    reviews: 52,
    stock: 11,
  },
  {
    title: 'Дуга безопасности с подножками, хром',
    category: 'dugi',
    subcategory: 'Дуги безопасности',
    compatible: ['Chevrolet Silverado', 'GMC Sierra', 'RAM 1500', 'Toyota Hilux'],
    price: 92000,
    summary:
      'Стальная дуга безопасности с хромированным покрытием и интегрированными подножками. Усиленные кронштейны.',
    specs: {
      'Материал': 'Сталь 3 мм',
      'Покрытие': 'Хром',
      'Подножки': 'Встроенные, противоскользящие',
      'Нагрузка': '150 кг',
    },
    badges: ['Хром'],
    rating: 4.8,
    reviews: 39,
    stock: 14,
  },
  {
    title: 'Дуга экспедиционная с площадкой для ящиков',
    category: 'dugi',
    subcategory: 'Экспедиционные каркасы',
    compatible: ['Ford F-150', 'RAM 1500', 'Chevrolet Silverado', 'Nissan Frontier'],
    price: 118000,
    summary:
      'Экспедиционная дуга с усиленной площадкой под ящики и фарами. Выдерживает длительные переезды.',
    specs: {
      'Материал': 'Сталь 3 мм',
      'Площадка': 'Для ящиков, до 120 кг',
      'Оптика': '2 прожектора',
      'Нагрузка': '250 кг',
    },
    badges: ['Экспедиция'],
    rating: 4.9,
    reviews: 18,
    stock: 6,
  },
  {
    title: 'Бампер задний усиленный с лебёдкой',
    category: 'tyuning',
    subcategory: 'Бамперы',
    compatible: ['УАЗ Пикап', 'Volkswagen Amarok', 'Fiat Fullback', 'SsangYong Musso'],
    price: 86000,
    summary:
      'Задний бампер с усиленными растяжками и площадкой под лебёдку. Сталь 4 мм.',
    specs: {
      'Материал': 'Сталь 4 мм',
      'Площадка лебёдки': 'Да',
      'Растяжки': 'Усиленные, до 4 т',
    },
    rating: 4.6,
    reviews: 28,
    stock: 10,
  },
  {
    title: 'Вкладыш в кузов с выдвижными ящиками',
    category: 'vkladysh',
    subcategory: 'Ящики и настилы',
    compatible: ['JAC T9', 'Toyota Hilux', 'Mitsubishi L200', 'Ford Ranger'],
    price: 54000,
    summary:
      'Бортовой вкладыш с выдвижными ящиками и вырезом под люк. Алюминий, защёлки в пол.',
    specs: {
      'Материал': 'Алюминий 2 мм',
      'Ящики': '2 выдвижных, по 40 кг',
      'Вырез под люк': 'Да',
    },
    badges: ['Выдвижные ящики'],
    rating: 4.8,
    reviews: 31,
    stock: 16,
  },
  {
    title: 'Вкладыш в кузов, резиновый настил',
    category: 'vkladysh',
    subcategory: 'Настилы',
    compatible: ['Changan Hunter Plus', 'Great Wall Poer', 'Dongfeng Rich 7', 'JAC T8'],
    price: 28000,
    summary:
      'Резиновый настил с бортами. Защищает кузов от влаги и грязи, моется под напором.',
    specs: {
      'Материал': 'Резина 10 мм',
      'Борта': 'Высота 120 мм',
      'Уход': 'Мойка под давлением',
    },
    rating: 4.5,
    reviews: 44,
    stock: 24,
  },
  {
    title: 'Лебёдка 3500 кг с тросом и пультом',
    category: 'oborudovanie',
    subcategory: 'Лебёдки',
    compatible: ['Ford F-150', 'RAM 1500', 'Toyota Hilux', 'Chevrolet Silverado'],
    price: 74000,
    oldPrice: 82000,
    summary:
      'Сертифицированная лебёдка с тяговым усилием 3500 кг. Защита от перегрева, беспроводной пульт.',
    specs: {
      'Тяговое усилие': '3500 кг',
      'Мотор': 'Стальной, 12 В',
      'Трос': 'Стальной, 8 мм',
      'Защита': 'Пыле-влагозащита IP68',
      Гарантия: '2 года',
    },
    badges: ['Топ', '3500 кг'],
    rating: 4.9,
    reviews: 67,
    stock: 13,
  },
  {
    title: 'Фаркоп съёмный, с электроприводом',
    category: 'oborudovanie',
    subcategory: 'Фаркопы',
    compatible: ['Nissan Frontier', 'Isuzu D-Max', 'Mazda BT-50', 'Mitsubishi L200'],
    price: 32000,
    summary:
      'Съёмный фаркоп с электрическим откидыванием. Установка без сверления рамы.',
    specs: {
      'Тип': 'Съёмный, с электроприводом',
      'Тяговая нагрузка': '1500 кг',
      'Монтаж': 'Без сверления',
    },
    rating: 4.7,
    reviews: 25,
    stock: 19,
  },
  {
    title: 'Колёсный диск оффроид 18″, чёрный',
    category: 'diski',
    subcategory: 'Оффроид',
    compatible: ['JAC T9', 'Toyota Hilux', 'Mitsubishi L200', 'Great Wall Poer'],
    price: 26000,
    summary:
      'Литой оффроидный диск с вылетом 0 и усилённым ободом. Подходит под внедорожную резину 265/65 R18.',
    specs: {
      'Диаметр': '18″',
      'Вылет': '0',
      'Крепёж': '6×139.7',
      'Материал': 'Алюминий, литой',
    },
    badges: ['Оффроид'],
    rating: 4.6,
    reviews: 33,
    stock: 22,
  },
  {
    title: 'Колёсный диск внедорожный 17″, бронза',
    category: 'diski',
    subcategory: 'Внедорожные',
    compatible: ['Chevrolet Colorado', 'Ford Ranger', 'УАЗ Пикап', 'Volkswagen Amarok'],
    price: 22000,
    summary:
      'Внедорожный диск с бронзовым покрытием и уклоном крепления для лучшей проходимости.',
    specs: {
      'Диаметр': '17″',
      'Вылет': '-30',
      'Покрытие': 'Порошковое, бронза',
    },
    rating: 4.5,
    reviews: 29,
    stock: 17,
  },
  {
    title: 'Защита днища 4 мм, комплект на 3 листа',
    category: 'oborudovanie',
    subcategory: 'Защита днища',
    compatible: ['JAC T9', 'Great Wall Poer', 'Foton Tunland G9', 'Changan Hunter Plus'],
    price: 42000,
    summary:
      'Комплект алюминиевой защиты днища. Не мешает выходу из машины, монтаж на болты.',
    specs: {
      'Материал': 'Алюминий 4 мм',
      'Комплект': '3 листа',
      'Монтаж': 'На болты',
    },
    rating: 4.6,
    reviews: 21,
    stock: 20,
  },
  {
    title: 'Багажник на кунг, алюминиевый',
    category: 'ekspediciya',
    subcategory: 'Багажники',
    compatible: ['Ford Ranger', 'Toyota Hilux', 'Mitsubishi L200'],
    price: 48000,
    summary:
      'Алюминиевый багажник на кунг для ящиков, лыж и ящиков-холодильников.',
    specs: {
      'Материал': 'Алюминий',
      'Нагрузка': '80 кг',
    },
    rating: 4.7,
    reviews: 16,
    stock: 12,
  },
  {
    title: 'Палатка 2-местная на кунг, тент',
    category: 'ekspediciya',
    subcategory: 'Тенты и палатки',
    compatible: ['JAC T9', 'Great Wall Poer', 'Changan Hunter Plus', 'Dongfeng Rich 7'],
    price: 36000,
    summary:
      'Тент-палатка для кузова. Устанавливается за минуту, водоотталкивающая ткань.',
    specs: {
      'Мест': '2',
      'Ткань': 'Полиэстер 300D',
      'Установка': 'На болты',
    },
    rating: 4.4,
    reviews: 12,
    stock: 15,
  },
  {
    title: 'Рейлинг на кузов, алюминий',
    category: 'tyuning',
    subcategory: 'Экспедиционные каркасы',
    compatible: ['Chevrolet Silverado', 'GMC Sierra', 'RAM 1500', 'Ford F-150'],
    price: 34000,
    summary:
      'Боковые поручни-рейлинги для загрузки длинномеров. Регулируются по высоте.',
    specs: {
      'Материал': 'Алюминий',
      'Регулировка': 'По высоте',
      'Нагрузка': '100 кг',
    },
    rating: 4.6,
    reviews: 19,
    stock: 23,
  },
];

const priceNoise = [0, 1500, -2000, 3000, -1000];

const legacyProducts: Product[] = seeds.map((seed, i) => {
  const slug = slugify(seed.title);

  const noise = priceNoise[i % priceNoise.length];

  return {
    id: `p${String(i + 1).padStart(3, '0')}`,
    slug,
    title: seed.title,
    category: seed.category,
    subcategory: seed.subcategory,
    brand: seed.compatible[0].split(' ')[0],
    compatible: seed.compatible,
    price: seed.price + noise,
    oldPrice: seed.oldPrice,
    unit: 'шт.',
    rating: seed.rating ?? 4.6,
    reviews: seed.reviews ?? 12,
    stock: seed.stock ?? 10,
    badges: seed.badges ?? [],
    summary: seed.summary,
    specs: { ...seed.specs, Гарантия: productWarranty },
    images: [],
  };
});

function useReviewedCover(images: string[]) {
  const covers: Record<string, { galleryPhoto?: string; retouchedPhoto?: string }> = coverOverrides;
  const [cover, ...rest] = images;
  const override = covers[cover];
  if (override?.retouchedPhoto) return [override.retouchedPhoto, ...rest];
  if (!override?.galleryPhoto || !rest.includes(override.galleryPhoto)) return images;

  return [override.galleryPhoto, cover, ...rest.filter((image) => image !== override.galleryPhoto)];
}

const productCategoryLabels: Record<string, string> = {
  "Бамперы силовые": "Бампер силовой",
  "Пороги": "Порог",
  "Дуги безопасности": "Дуга безопасности",
  "Выкатные платформы": "Выкатная платформа",
  "Кунги": "Кунг",
  "Роллеты механические": "Роллета механическая",
  "Решётки радиатора": "Решётка радиатора",
  "Кейс боксы": "Кейс-бокс",
  "Вкладыши в кузов": "Вкладыш в кузов",
  "Роллеты электрические": "Роллета электрическая",
  "Колесные диски": "Колёсный диск",
  "Капоты": "Капот",
  "Поворотные боксы": "Поворотный бокс",
  "Крышки кузова секционные": "Крышка кузова секционная",
  "Комплекты подвески": "Комплект подвески",
  "Лебедки": "Лебёдка",
  "Фаркопы": "Фаркоп",
  "Панели молле": "Панель MOLLE",
  "Рейлинги на крышу": "Рейлинг на крышу"
};

const vehicleAssociations: Record<string, {
  brands: string[];
  models: string[];
  universal: boolean;
}> = vehicleFilter.products;

const catalogProducts: Product[] = importedProducts.map((item) => {
  const availability = vehicleAssociations[item.id];
  return {
    ...item,
    subcategory: productCategoryLabels[item.subcategory] ?? item.subcategory,
    vehicleBrands: availability?.brands ?? item.vehicleBrands,
    compatible: availability?.models ?? item.compatible,
    universal: availability?.universal ?? false,
    images: useReviewedCover(item.images),
    specs: { Гарантия: productWarranty },
  };
});

function orderCatalog(ids: string[]) {
  const ranks = new Map(ids.map((id, index) => [id, index]));
  return [...catalogProducts].sort((a, b) =>
    (ranks.get(a.id) ?? ids.length) - (ranks.get(b.id) ?? ids.length),
  );
}

export const products = orderCatalog(catalogOrder.catalog);

const categoryProducts = new Map<string, Product[]>();
const orderedCategoryProducts = orderCatalog(catalogOrder.category);
for (const product of orderedCategoryProducts) {
  const category = categoryProducts.get(product.category);
  if (category) category.push(product);
  else categoryProducts.set(product.category, [product]);
}
const catalogById = new Map(orderedCategoryProducts.map(product => [product.id, product]));
for (const [slug, ids] of Object.entries(additionalCategoryProducts)) {
  const group = categoryProducts.get(slug) ?? [];
  const existing = new Set(group.map(product => product.id));
  for (const id of ids) {
    const product = catalogById.get(id);
    if (product && !existing.has(id)) group.push(product);
  }
  categoryProducts.set(slug, group);
}

export function getCatalogCategoryProducts(category: string) {
  return categoryProducts.get(category) ?? [];
}

const vehicleBrandNames: Record<string, string> = { Dodge: 'RAM', Ford: 'FORD' };
const vehicleModelNames: Record<string, string> = {
  'L200 2007-2013': 'L200 IV · 2007–2013',
  'L200 2014': 'L200 IV · 2014',
  'L200 2015-2023': 'L200 V · 2015–2023',
  'L200 2024+': 'L200 VI · 2024+',
};

export function catalogBrandName(brand: string) {
  return vehicleBrandNames[brand] ?? brand;
}

export const catalogVehicles = vehicleFilter.vehicles.map((entry) => ({
  ...entry,
  name: entry.brand === 'Mitsubishi' ? vehicleModelNames[entry.model] ?? entry.model : entry.model,
}));
export const catalogBrands = [...vehicleFilter.brands].sort((a, b) => {
  const aName = catalogBrandName(a);
  const bName = catalogBrandName(b);
  return Number(!/^[A-Z]/i.test(aName)) - Number(!/^[A-Z]/i.test(bName)) ||
    aName.localeCompare(bName, 'ru', { sensitivity: 'base', numeric: true });
});
export const catalogPriceMax = Math.ceil(Math.max(...products.map((p) => p.price)) / 5000) * 5000;
export type CatalogVehicleQuery = {
  brand?: string;
  model?: string;
  vehicle?: string;
};

export function resolveCatalogVehicle(query: CatalogVehicleQuery) {
  const brandQuery = typeof query.brand === 'string' ? query.brand.toLowerCase() : '';
  const brand = catalogBrands.find((entry) =>
    entry.toLowerCase() === brandQuery || catalogBrandName(entry).toLowerCase() === brandQuery,
  );
  const vehicleQuery = typeof query.vehicle === 'string'
    ? query.vehicle.replace(/^RAM /i, 'Dodge ')
    : undefined;
  const legacyMatches = vehicleQuery
    ? catalogVehicles.filter((entry) => entry.label.startsWith(vehicleQuery + ' '))
    : [];
  const vehicle = catalogVehicles.find((entry) => entry.label === vehicleQuery) ??
    (legacyMatches.length === 1 ? legacyMatches[0] : undefined) ??
    catalogVehicles.find((entry) => entry.brand === brand && entry.model === query.model);

  return { brand: vehicle?.brand ?? brand ?? '', vehicle: vehicle?.label };
}

export const productsById = Object.fromEntries(
  [...legacyProducts, ...products].map((p) => [p.id, p]),
) as Record<string, Product>;

export const productMap = Object.fromEntries(
  [...legacyProducts, ...products].map((p) => [p.slug, p]),
) as Record<string, Product>;

export const productStats = {
  total: products.length,
  categories: new Set(products.map((p) => p.category)).size,
  models: new Set(products.flatMap((p) => p.compatible)).size,
  projects: 68,
  cities: 32,
};
