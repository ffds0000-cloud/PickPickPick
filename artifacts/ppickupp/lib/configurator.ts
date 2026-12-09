import { productsById } from './products';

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
  | 'yashchiki'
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
  | 'towbar'
  | 'pickupbox-left'
  | 'pickupbox-right'
  | 'pickupbox-both';

export type ConfiguratorOption = {
  id: string;
  name: string;
  category: ConfiguratorCategory;
  price: number | null;
  catalogProductId?: string;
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
  /** Historical options still resolve shared links but are not offered anew. */
  legacy?: boolean;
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
  yashchiki: 'Ящики',
  oborudovanie: 'Оборудование',
};

/** Базовая комплектация пикапа, к которой собирается оснащение. */
export const configuratorBaseName =
  'Great Wall Poer — двойная кабина';

export const configuratorDefaultPaint = 'paint-graphite';
export const configuratorDefaultWheel = 'wheel-stock';

const visualOptions: Omit<ConfiguratorOption, 'price'>[] = [
  /* ---------------- Покраска ---------------- */
  {
    id: 'paint-graphite',
    name: 'Графит',
    category: 'paint',
    description:
      'Стандартный заводской металлик: спокойный матовый графит с лёгким металлическим отливом.',
    geometry: 'paint',
    group: 'paint',
    color: '#1d2226',
  },
  {
    id: 'paint-black',
    name: 'Чёрный металлик',
    category: 'paint',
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
    description:
      'Заводские стальные диски с штатными колпаками. Оптимально для городской эксплуатации.',
    geometry: 'wheel-stock',
    group: 'diski',
  },
  {
    id: 'wheel-offroad',
    name: 'Внедорожные 18″',
    category: 'diski',
    description:
      'Литой чёрный диск с вылетом 0 и усилённым ободом. Комплект 4 шт. под резину 265/65 R18.',
    geometry: 'wheel-offroad',
    group: 'diski',
  },
  {
    id: 'wheel-sport',
    name: 'Спорт 20″',
    category: 'diski',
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
    catalogProductId: 'mbm-2706',
    description: 'Электрическая роллета D3 со стоп-сигналом для Great Wall Poer.',
    geometry: 'roller-electric',
    group: 'bed',
  },
  {
    id: 'roller-mech',
    name: 'Роллета механическая сдвижная',
    category: 'rollety',
    catalogProductId: 'mbm-1968',
    description: 'Механическая сдвижная роллета для кузова Great Wall Poer.',
    geometry: 'roller-mech',
    group: 'bed',
  },

  /* ---------------- Кунги ---------------- */
  {
    id: 'canopy-exp',
    name: 'Кунг экспедиционный без стёкол',
    category: 'kungi',
    catalogProductId: 'mbm-2720',
    description: 'Алюминиевый экспедиционный кунг без стёкол для Great Wall Poer.',
    geometry: 'canopy-exp',
    group: 'bed',
  },
  {
    id: 'canopy-tour',
    name: 'Кунг стеклопластиковый СКАТ',
    category: 'kungi',
    description:
      'Стеклопластиковый кузов в цвет автомобиля. Только задняя дверь поднимается вверх на газлифтах; боковые стенки глухие. Референс СКАТ СТОК без замков.',
    geometry: 'canopy-tour',
    group: 'bed',
  },

  /* ---------------- Дуги ---------------- */
  {
    id: 'bar-sport',
    name: 'Дуга DOUBLE GAN',
    category: 'dugi',
    description:
      'Двойная чёрная трубчатая дуга с боковыми накладками. В конфигураторе устанавливается только вместе с механической или электрической роллетой.',
    geometry: 'bar-sport',
    group: 'dugi',
  },
  {
    id: 'bar-exp',
    name: 'Дуга DOUBLE GAN — прежняя опция',
    category: 'dugi',
    description:
      'Сохранена для старых ссылок и расчётов. Показывает ту же дугу DOUBLE GAN; требуется роллета.',
    geometry: 'bar-exp',
    group: 'dugi',
    legacy: true,
  },

  /* ---------------- Крышки кузова ---------------- */
  {
    id: 'cover-3',
    name: 'Крышка NORD, 3 секции',
    category: 'kryshki',
    description:
      'Три жёсткие чёрные секции с уплотнителями и шарнирами. Две секции складываются на третью у кабины.',
    geometry: 'cover-3',
    group: 'bed',
  },
  {
    id: 'cover-4',
    name: 'Крышка кузова, 4 секции',
    category: 'kryshki',
    catalogProductId: 'mbm-1998',
    description: 'Четырёхсекционная крышка для Great Wall Poer 2019–2024.',
    geometry: 'cover-4',
    group: 'bed',
    legacy: true,
  },
  {
    id: 'cover-5',
    name: 'Крышка кузова, 5 секций',
    category: 'kryshki',
    catalogProductId: 'mbm-5570',
    description: 'Пятисекционная крышка для Great Wall Poer 2025+.',
    geometry: 'cover-5',
    group: 'bed',
    legacy: true,
  },

  /* ---------------- Оборудование ---------------- */
  {
    id: 'pickupbox-left',
    name: 'Ящик PICKUPBOX — левый',
    category: 'yashchiki',
    description: 'Один ящик PICKUPBOX слева. Отдельные крышка, кронштейн и вертикальный шарнир для поворота почти на 180°.',
    geometry: 'pickupbox-left',
    group: 'pickupbox',
  },
  {
    id: 'pickupbox-right',
    name: 'Ящик PICKUPBOX — правый',
    category: 'yashchiki',
    description: 'Один ящик PICKUPBOX справа. Устанавливается под бортом, совместно с роллетой, крышкой или кунгом.',
    geometry: 'pickupbox-right',
    group: 'pickupbox',
  },
  {
    id: 'pickupbox-both',
    name: 'Два ящика PICKUPBOX',
    category: 'yashchiki',
    description: 'Комплект из двух ящиков: слева и справа одновременно. У каждого своя крышка и поворотный механизм. Цена за пару.',
    geometry: 'pickupbox-both',
    group: 'pickupbox',
  },
  {
    id: 'winch',
    name: 'Лебёдка для Great Wall Poer',
    category: 'oborudovanie',
    catalogProductId: 'mbm-2015',
    description: 'Лебёдка для Great Wall Poer 2019–2024.',
    geometry: 'winch',
    group: 'eq-winch',
  },
  {
    id: 'lightbar',
    name: 'Световая балка с линзами',
    category: 'oborudovanie',
    catalogProductId: 'mbm-2177',
    description: 'Световая балка с линзами для Great Wall Poer.',
    geometry: 'lightbar',
    group: 'eq-lightbar',
  },
  {
    id: 'steps',
    name: 'Боковые пороги',
    category: 'oborudovanie',
    catalogProductId: 'mbm-3024',
    description: 'Боковые пороги для Great Wall Poer.',
    geometry: 'steps',
    group: 'eq-steps',
  },
  {
    id: 'skid',
    name: 'Комплект алюминиевой защиты, 4 мм',
    category: 'oborudovanie',
    catalogProductId: 'mbm-4778',
    description: 'Комплект алюминиевой защиты толщиной 4 мм для Great Wall Poer.',
    geometry: 'skid',
    group: 'eq-skid',
  },
  {
    id: 'towbar',
    name: 'Фаркоп 50 × 50 мм',
    category: 'oborudovanie',
    catalogProductId: 'mbm-2011',
    description: 'Фаркоп 50 × 50 мм для Great Wall Poer 2019–2024.',
    geometry: 'towbar',
    group: 'eq-towbar',
  },
];

export const configuratorOptions: ConfiguratorOption[] = visualOptions.map((option) => {
  const product = option.catalogProductId ? productsById[option.catalogProductId] : undefined;
  const price = option.category === 'paint' || option.id === configuratorDefaultWheel
    ? 0
    : product && !product.priceOnRequest ? product.price : null;
  return { ...option, price };
});

export const configuratorOptionMap: Record<string, ConfiguratorOption> =
  Object.fromEntries(
    configuratorOptions.map((o) => [o.id, o]),
  ) as Record<string, ConfiguratorOption>;

/** Группы, где активна только одна позиция. */
export const configuratorExclusiveGroups = ['paint', 'diski', 'bed', 'dugi', 'pickupbox'];

export function isExclusiveGroup(group: string) {
  return configuratorExclusiveGroups.includes(group);
}
