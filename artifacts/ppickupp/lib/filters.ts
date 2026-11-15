import type { Product } from './types';

export type SortKey = 'default' | 'price-asc' | 'price-desc' | 'rating';

export type Filters = {
  category?: string;
  brand?: string;
  vehicle?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: SortKey;
};

export const priceBounds = { min: 0, max: 300000 };

export function applyFilters(products: Product[], f: Filters): Product[] {
  let out = products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.brand && !p.compatible.some((c) => c.startsWith(f.brand!))) return false;
    if (f.vehicle && !p.compatible.includes(f.vehicle!)) return false;
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (f.inStock && p.stock <= 0) return false;
    return true;
  });

  switch (f.sort) {
    case 'price-asc':
      out = out.slice().sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      out = out.slice().sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      out = out.slice().sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      break;
    default:
      break;
  }

  return out;
}

/** Подбор оборудования под конкретный автомобиль: сначала точное совпадение
 *  по модели, затем — по бренду (совместимость между платформами). */
export function recommend(
  products: Product[],
  brand: string,
  model: string,
): { exact: Product[]; byBrand: Product[]; others: Product[] } {
  const exact = products.filter((p) => p.compatible.includes(`${brand} ${model}`));
  const byBrand = products.filter(
    (p) =>
      !exact.includes(p) &&
      p.compatible.some((c) => c.startsWith(`${brand} `)),
  );
  const others = products.filter((p) => !exact.includes(p) && !byBrand.includes(p));
  return { exact, byBrand, others };
}

export function countActiveFilters(f: Filters): number {
  let n = 0;
  if (f.brand) n++;
  if (f.vehicle) n++;
  if (f.minPrice != null || f.maxPrice != null) n++;
  if (f.inStock) n++;
  return n;
}
