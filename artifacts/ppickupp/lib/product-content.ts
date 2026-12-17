import catalog from './mbm-products.json';
import details from './mbm-product-details.json';
import type { Product } from './types';

const productDetails: Record<string, {
  specs: Record<string, string>;
  paragraphs: string[];
  description?: string;
}> = details;

const productUses: [RegExp, string][] = [
  [/рол[л]?ет/i, 'это роллета на кузов пикапа'],
  [/кунг/i, 'это кунг для грузового кузова пикапа'],
  [/крышк/i, 'это крышка для кузова пикапа'],
  [/дуг[аи]/i, 'это дуга в кузов пикапа'],
  [/вкладыш/i, 'это вкладыш в кузов пикапа'],
  [/кол[её]сн|разболтовк/i, 'это колёсный диск для пикапа'],
  [/леб[её]дк/i, 'это лебёдка для пикапа'],
  [/силовой бампер/i, 'это силовой бампер для пикапа'],
];

const typeCategories = new Set(['rollety', 'kungi', 'kryshki', 'dugi', 'vkladysh', 'diski', 'tyuning', 'oborudovanie']);
const normalize = (value: string) => value.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');

const titleCounts = new Map<string, number>();
for (const product of catalog) {
  const title = normalize(product.title);
  titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
}

export function getProductContent(product: Product) {
  const saved = productDetails[product.id];
  const title = product.title.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
  const titleKey = normalize(title);
  const catalogCode = (titleCounts.get(titleKey) ?? 0) > 1 ? product.id.replace(/^mbm-/, '') : '';
  const position = catalogCode ? 'Код позиции ' + catalogCode + '.' : '';
  const knownVehicle = product.compatible.length === 1 ? product.compatible[0].replace(/^Dodge /, 'RAM ') : '';
  const alreadyNamed = knownVehicle && titleKey.includes(normalize(knownVehicle).replace(/^ramram/, 'ram'));
  const model = knownVehicle && !alreadyNamed ? ' Для подбора выберите ' + knownVehicle + ' в каталоге.' : '';
  const use = typeCategories.has(product.category)
    ? productUses.find(([pattern]) => pattern.test(product.subcategory || product.title))?.[1]
    : undefined;
  const typeInTitle = productUses.find(([pattern]) => pattern.test(title))?.[1];
  const intro = use && use !== typeInTitle ? title + ' — ' + use + '.' : title + '.';
  const paragraphs = [
    intro + model,
    ...(position ? [position] : []),
    ...(saved?.paragraphs.filter((paragraph) => !paragraph.startsWith('Узнайте цену и закажите в Pickup King:')) ?? []),
  ];
  const fact = Object.entries(saved?.specs ?? {})
    .find(([key, value]) => key !== 'Артикул' && value !== 'Есть' && !titleKey.includes(normalize(value)));
  const extra = fact ? fact[0] + ' — ' + fact[1] + '.' : '';
  const offer = product.priceOnRequest ? 'Цена по запросу.' : 'Цена ' + new Intl.NumberFormat('ru-RU').format(product.price) + ' ₽.';
  const description = [title + '.', position, extra, offer].filter(Boolean).join(' ');
  return {
    specs: saved?.specs ?? {},
    paragraphs,
    title: catalogCode ? title + ' — код ' + catalogCode : title,
    description: saved?.description ??
      (description.length <= 180 ? description : [title + '.', position, offer].filter(Boolean).join(' ')),
  };
}
