export type Category = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
};

export type Vehicle = {
  brand: string;
  model: string;
  years: string;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  subcategory: string;
  brand: string;
  compatible: string[];
  vehicleBrands?: string[];
  universal?: boolean;
  price: number;
  priceOnRequest?: boolean;
  oldPrice?: number;
  unit: string;
  rating: number;
  reviews: number;
  stock: number;
  badges: string[];
  summary: string;
  specs: Record<string, string>;
  images: string[];
};

export type Project = {
  id: string;
  title: string;
  brand: string;
  model: string;
  equipment: string[];
  image: string;
  /** Автор и лицензия на фото (нужны для атрибуции). */
  imageCredit: string;
  imageLicense: string;
  year: number;
};

export type Service = {
  slug: string;
  title: string;
  description: string;
  priceFrom: number;
  duration: string;
};

export type City = {
  name: string;
  type: 'office' | 'warehouse' | 'service';
  address: string;
  phone?: string;
};
