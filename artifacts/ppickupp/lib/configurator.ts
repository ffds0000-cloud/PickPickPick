/**
 * Каталог опций 3D-конфигуратора.
 *
 * Каждая позиция описывает и цену, и то, как она отражается на 3D-модели:
 * поле `geometry` связывает позицию с процедурной геометрией в
 * components/configurator/configurator-canvas.tsx.
 */

export type ConfiguratorCategory =
  | 'paint'
  | 'diski'
  | 'rollety'
  | 'kungi'
  | 'dugi'
  | 'kryshki'
  | 'oborudovanie';

export type ConfiguratorGeometry =
  | 'paint'
  | 'wheel-stock'
  | 'wheel-offroad'
  | 'wheel-sport'
  | 'roller-electric'
  | 'roller-mech'
  | 'canopy-exp'
  | 'canopy-tour'
  | 'bar-sport'
  | 'bar-exp'
  | 'cover-3'
  | 'cover-4'
  | 'cover-5'
  | 'winch'
  | 'lightbar'
  | 'steps'
  | 'skid'
  | 'towbar';

export type ConfiguratorOption = {
  id: string;
  name: string;
  category: ConfiguratorCategory;
  price: number;
  description: string;
  /** Ключ процедурной геометрии для 3D-сцены. */
  geometry: ConfiguratorGeometry;
  /**
   * Группа взаимоисключения: внутри группы активна только одна позиция.
   * Для оборудования группа уникальна — там позиции включаются независимо.
   */
  group: string;
  /** Цвет покрытия — только для категории покраски. */
  color?: string;
};

export const configuratorCategoryLabels: Record<
  ConfiguratorCategory,
  string
> = {
  paint: 'Цвет кузова',
  diski: 'Стиль дисков',
  rollety: 'Роллеты',
  kungi: 'Кунги',
  dugi: 'Дуги',
  kryshki: 'Крышки кузова',
  oborudovanie: 'Оборудование',
};

/** Базовая комплектация пикапа, к которой собирается оснащение. */
export const configuratorBaseName =
  'ТАЙГА 2.0 — двойная кабина, турбо 2.4, полный привод';

export const configuratorDefaultPaint = 'paint-graphite';
export const configuratorDefaultWheel = 'wheel-stock';

export const configuratorOptions: ConfiguratorOption[] = [
  /* ---------------- Покраска ---------------- */
  {
    id: 'paint-graphite',
    name: 'Графит',
    category: 'paint',
    price: 0,
    description:
      'Стандартный заводской металлик: спокойный матовый графит с лёгким металлическим отливом.',
    geometry: 'paint',
    group: 'paint',
    color: '#1d2226',
  },
  {
    id: 'paint-black',
    name: 'Чёрный мусор',
    category: 'paint',
    price: 24000,
    description:
      'Глубокий чёрный с металлическими блёстками. Практичный вариант для работы в кузове.',
    geometry: 'paint',
    group: 'paint',
    color: '#17191c',
  },
  {
    id: 'paint-steel',
    name: 'Сталь',
    category: 'paint',
    price: 28000,
    description:
      'Холодный серо-стальной металлик — классика внедорожного тюнинга.',
    geometry: 'paint',
    group: 'paint',
    color: '#7f8b94',
  },
  {
    id: 'paint-white',
    name: 'Белый',
    category: 'paint',
    price: 32000,
    description:
      'Белое покрытие слегка серого оттенка, хорошо скрывает следы от веток и песка.',
    geometry: 'paint',
    group: 'paint',
    color: '#e6e8ea',
  },
  {
    id: 'paint-moss',
    name: 'Хаки',
    category: 'paint',
    price: 38000,
    description:
      'Приглушённый тёмно-зелёный оттенок для тех, кто уходит далеко за трассу.',
    geometry: 'paint',
    group: 'paint',
    color: '#3f5245',
  },
  {
    id: 'paint-bronze',
    name: 'Бронза',
    category: 'paint',
    price: 45000,
    description:
      'Тёплая бронзовая эмаль с высоким металлическим блеском. Эксклюзив для заказов.',
    geometry: 'paint',
    group: 'paint',
    color: '#8a5a2b',
  },

  /* ---------------- Диски ---------------- */
  {
    id: 'wheel-stock',
    name: 'Штатные 16″',
    category: 'diski',
    price: 0,
    description:
      'Заводские стальные диски с штатными колпаками. Оптимально для городской эксплуатации.',
    geometry: 'wheel-stock',
    group: 'diski',
  },
  {
    id: 'wheel-offroad',
    name: 'Оффроид 18″',
    category: 'diski',
    price: 104000,
    description:
      'Литой чёрный диск с вылетом 0 и усилённым ободом. Комплект 4 шт. под резину 265/65 R18.',
    geometry: 'wheel-offroad',
    group: 'diski',
  },
  {
    id: 'wheel-sport',
    name: 'Спорт 20″',
    category: 'diski',
    price: 132000,
    description:
      'Машинные 20-дюймовые диски с тонкими спицами. Комплект 4 шт., понижает клиренс на 25 мм.',
    geometry: 'wheel-sport',
    group: 'diski',
  },

  /* ---------------- Роллеты ---------------- */
  {
    id: 'roller-electric',
    name: 'Роллета электрическая D3',
    category: 'rollety',
    price: 94000,
    description:
      'Алюминиевый короб, открытие за 8 секунд, подсветка стоп-сигнала. Грузоподъёмность 120 кг.',
    geometry: 'roller-electric',
    group: 'bed',
  },
  {
    id: 'roller-mech',
    name: 'Роллета механическая T-Premium',
    category: 'rollety',
    price: 62000,
    description:
      'Тросовый механизм с усиленными направляющими T-профиля. Не требует электропитания.',
    geometry: 'roller-mech',
    group: 'bed',
  },

  /* ---------------- Кунги ---------------- */
  {
    id: 'canopy-exp',
    name: 'Кунг экспедиционный',
    category: 'kungi',
    price: 268000,
    description:
      'Стеклопакет 4 стекла, дизельная печь 2 кВт, стенки 50 мм. Спальное место в сложенном виде.',
    geometry: 'canopy-exp',
    group: 'bed',
  },
  {
    id: 'canopy-tour',
    name: 'Кунг туристический',
    category: 'kungi',
    price: 174000,
    description:
      'Лёгкий кунг на 2 стекла, стенки 30 мм, вес 95 кг. Быстро ставится и снимается.',
    geometry: 'canopy-tour',
    group: 'bed',
  },

  /* ---------------- Дуги ---------------- */
  {
    id: 'bar-sport',
    name: 'Дуга безопасности, хром',
    category: 'dugi',
    price: 92000,
    description:
      'Стальная дуга 3 мм с хромированным покрытием и интегрированными противоскользящими подножками.',
    geometry: 'bar-sport',
    group: 'dugi',
  },
  {
    id: 'bar-exp',
    name: 'Дуга экспедиционная',
    category: 'dugi',
    price: 118000,
    description:
      'Усиленная рама с площадкой под ящики до 120 кг и двумя прожекторами. Нагрузка 250 кг.',
    geometry: 'bar-exp',
    group: 'dugi',
  },

  /* ---------------- Крышки кузова ---------------- */
  {
    id: 'cover-3',
    name: 'Крышка кузова, 3 секции',
    category: 'kryshki',
    price: 58000,
    description:
      'Компактная трёхсекционная алюминиевая крышка для стандартной длины кузова.',
    geometry: 'cover-3',
    group: 'bed',
  },
  {
    id: 'cover-4',
    name: 'Крышка кузова, 4 секции',
    category: 'kryshki',
    price: 78000,
    description:
      'Алюминиевая секционная крышка с герметичным прилеганием и замками в комплекте.',
    geometry: 'cover-4',
    group: 'bed',
  },
  {
    id: 'cover-5',
    name: 'Крышка кузова, 5 секций',
    category: 'kryshki',
    price: 96000,
    description:
      'Пятисекционная крышка для длинного кузова: максимальная жёсткость рамы и герметичность.',
    geometry: 'cover-5',
    group: 'bed',
  },

  /* ---------------- Оборудование ---------------- */
  {
    id: 'winch',
    name: 'Лебёдка 3500 кг',
    category: 'oborudovanie',
    price: 74000,
    description:
      'Сертифицированная лебёдка с тросом 8 мм, беспроводным пультом и защитой IP68.',
    geometry: 'winch',
    group: 'eq-winch',
  },
  {
    id: 'lightbar',
    name: 'Светодиодная балка 20″',
    category: 'oborudovanie',
    price: 32000,
    description:
      'Рама на крышу или кузов: 120 диодов, алюминиевый корпус, холодный белый и янтарный свет.',
    geometry: 'lightbar',
    group: 'eq-lightbar',
  },
  {
    id: 'steps',
    name: 'Боковые пороги',
    category: 'oborudovanie',
    price: 18000,
    description:
      'Стальные подножки с противоскользящим покрытием и усиленными кронштейнами.',
    geometry: 'steps',
    group: 'eq-steps',
  },
  {
    id: 'skid',
    name: 'Защита днища, 3 листа',
    category: 'oborudovanie',
    price: 42000,
    description:
      'Комплект алюминиевой защиты днища на болты. Не мешает выходу из машины.',
    geometry: 'skid',
    group: 'eq-skid',
  },
  {
    id: 'towbar',
    name: 'Фаркоп съёмный',
    category: 'oborudovanie',
    price: 32000,
    description:
      'Электрический откидной фаркоп, установка без сверления рамы. Тяговая нагрузка 1500 кг.',
    geometry: 'towbar',
    group: 'eq-towbar',
  },
];

export const configuratorOptionMap: Record<string, ConfiguratorOption> =
  Object.fromEntries(
    configuratorOptions.map((o) => [o.id, o]),
  ) as Record<string, ConfiguratorOption>;

/** Группы, где активна только одна позиция. */
export const configuratorExclusiveGroups = ['paint', 'diski', 'bed', 'dugi'];

export function isExclusiveGroup(group: string) {
  return configuratorExclusiveGroups.includes(group);
}
