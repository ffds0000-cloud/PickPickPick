import type { Category, Vehicle } from './types';

export const catalogPageSize = 24;

export function catalogPageNumber(value?: string) {
  return typeof value === 'string' && /^[1-9][0-9]{0,5}$/.test(value) ? Number(value) : 1;
}

export function catalogPagePath(path: string, page: number) {
  return page > 1 ? path + '?page=' + page : path;
}

export const categories: Category[] = [
  {
    slug: 'rollety',
    title: 'Роллеты',
    subtitle: 'Электрические и механические. Подбираются по модели пикапа',
    icon: 'rolleta',
  },
  {
    slug: 'kryshki',
    title: 'Крышки кузова',
    subtitle: 'Секционные 3, 4 и 5 секций. Алюминий, композит',
    icon: 'cover',
  },
  {
    slug: 'kungi',
    title: 'Кунги',
    subtitle: 'Экспедиционные и туристические. От 2 до 4 стёкол',
    icon: 'kung',
  },
  {
    slug: 'dugi',
    title: 'Дуги и каркасы',
    subtitle: 'Безопасности и экспедиционные. Сталь и алюминий',
    icon: 'duga',
  },
  {
    slug: 'diski',
    title: 'Колесные диски',
    subtitle: 'Оффроид, внедорожные и литые',
    icon: 'wheel',
  },
  {
    slug: 'vkladysh',
    title: 'Вкладыши в кузов',
    subtitle: 'Защитные вкладыши для грузовой платформы пикапа',
    icon: 'liner',
  },
  {
    slug: 'tyuning',
    title: 'Внешний тюнинг',
    subtitle: 'Бамперы, обвесы, расширители арок',
    icon: 'bumper',
  },
  {
    slug: 'ekspediciya',
    title: 'Туризм и экспедиции',
    subtitle: 'Палатки, туристическое оснащение, рейлинги и панели MOLLE',
    icon: 'expedition',
  },
  {
    slug: 'oborudovanie',
    title: 'Оборудование',
    subtitle: 'Лебёдки, фаркопы, климат, электрика',
    icon: 'gear',
  },
];

export const categoryMap = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<string, Category>;

export const brands = [
  'Ambertruck',
  'Changan',
  'Chevrolet',
  'Dongfeng',
  'Fiat',
  'Ford',
  'Foton',
  'GMC',
  'Great Wall',
  'Haval',
  'Honda',
  'HuangHai',
  'Hyundai',
  'Isuzu',
  'JAC',
  'Jeep',
  'Kia',
  'Mazda',
  'Mercedes-Benz',
  'Mitsubishi',
  'Nissan',
  'RAM',
  'Sollers',
  'SsangYong',
  'Toyota',
  'Volkswagen',
  'ZX Auto',
  'УАЗ',
] as const;

export const vehicles: Vehicle[] = [
  { brand: 'Changan', model: 'Hunter Plus', years: '2022–2025' },
  { brand: 'Changan', model: 'Hunter', years: '2019–2024' },
  { brand: 'Chevrolet', model: 'Colorado', years: '2017–2025' },
  { brand: 'Chevrolet', model: 'Silverado', years: '2014–2025' },
  { brand: 'Dongfeng', model: 'Rich 7', years: '2021–2025' },
  { brand: 'Dongfeng', model: 'Z9', years: '2022–2025' },
  { brand: 'Fiat', model: 'Fullback', years: '2013–2022' },
  { brand: 'Ford', model: 'F-150', years: '2009–2025' },
  { brand: 'Ford', model: 'Ranger', years: '2019–2025' },
  { brand: 'Foton', model: 'Tunland G9', years: '2020–2025' },
  { brand: 'Foton', model: 'Tunland G7', years: '2019–2024' },
  { brand: 'GMC', model: 'Sierra', years: '2014–2025' },
  { brand: 'Great Wall', model: 'Poer', years: '2019–2025' },
  { brand: 'Great Wall', model: 'Cannon', years: '2018–2024' },
  { brand: 'Haval', model: 'Poer', years: '2019–2024' },
  { brand: 'Honda', model: 'Ridgeline', years: '2006–2022' },
  { brand: 'HuangHai', model: 'Pickup', years: '2018–2023' },
  { brand: 'Hyundai', model: 'Santa Cruz', years: '2021–2025' },
  { brand: 'Isuzu', model: 'D-Max', years: '2012–2025' },
  { brand: 'JAC', model: 'T6', years: '2018–2025' },
  { brand: 'JAC', model: 'T8', years: '2019–2025' },
  { brand: 'JAC', model: 'T9', years: '2023–2025' },
  { brand: 'Jeep', model: 'Gladiator', years: '2020–2025' },
  { brand: 'Kia', model: 'K500', years: '2021–2024' },
  { brand: 'Mazda', model: 'BT-50', years: '2006–2023' },
  { brand: 'Mercedes-Benz', model: 'X-Class', years: '2017–2024' },
  { brand: 'Mitsubishi', model: 'L200', years: '2015–2025' },
  { brand: 'Nissan', model: 'Frontier', years: '2005–2024' },
  { brand: 'Nissan', model: 'Navara', years: '2014–2024' },
  { brand: 'RAM', model: '1500', years: '2009–2025' },
  { brand: 'Sollers', model: 'AT', years: '2020–2024' },
  { brand: 'SsangYong', model: 'Musso', years: '2017–2024' },
  { brand: 'Toyota', model: 'Hilux', years: '2015–2025' },
  { brand: 'Volkswagen', model: 'Amarok', years: '2010–2023' },
  { brand: 'ZX Auto', model: 'Pickup', years: '2020–2024' },
  { brand: 'УАЗ', model: 'Пикап', years: '2019–2025' },
];

export const vehicleModels = Array.from(
  new Set(vehicles.map((v) => `${v.brand} ${v.model}`)),
).sort();

export const vehicleLookup = vehicles.map((v) => ({
  label: `${v.brand} ${v.model}`,
  brand: v.brand,
  model: v.model,
  years: v.years,
}));
