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

export function matchesVehicleBrand(product: Product, brand: string) {
  if (product.universal) return true;
  return product.vehicleBrands
    ? product.vehicleBrands.includes(brand)
    : product.compatible.some((vehicle) => vehicle.startsWith(`${brand} `));
}

export function applyFilters(products: Product[], f: Filters): Product[] {
  let out = products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.brand && !matchesVehicleBrand(p, f.brand)) return false;
    if (f.vehicle && !p.universal && !p.compatible.includes(f.vehicle)) return false;
    if (p.priceOnRequest && (f.minPrice != null || f.maxPrice != null)) return false;
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
    if (f.inStock && p.stock <= 0) return false;
    return true;
  });

  switch (f.sort) {
    case 'price-asc':
      out = out.sort((a, b) => Number(!!a.priceOnRequest) - Number(!!b.priceOnRequest) || a.price - b.price);
      break;
    case 'price-desc':
      out = out.sort((a, b) => Number(!!a.priceOnRequest) - Number(!!b.priceOnRequest) || b.price - a.price);
      break;
    case 'rating':
      out = out.slice().sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      break;
    default:
      break;
  }

  return out;
}

export function countActiveFilters(f: Filters): number {
  let n = 0;
  if (f.brand) n++;
  if (f.vehicle) n++;
  if (f.minPrice != null || f.maxPrice != null) n++;
  if (f.inStock) n++;
  return n;
}
