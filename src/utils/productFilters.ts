import type { Category, Product } from '../types';

export interface ProductFilters {
  category: Category | null;
  subCategory: string | null;
  minPrice: string;
  maxPrice: string;
  brands: string[];
  minRating: number | null;
  freeShipping: boolean;
  inStock: boolean;
  shipsToday: boolean;
}

export const emptyFilters: ProductFilters = {
  category: null,
  subCategory: null,
  minPrice: '',
  maxPrice: '',
  brands: [],
  minRating: null,
  freeShipping: false,
  inStock: false,
  shipsToday: false,
};

export function applyFilters(products: Product[], f: ProductFilters) {
  return products.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.subCategory || p.subCategory === f.subCategory) &&
      (!f.minPrice || p.price >= Number(f.minPrice)) &&
      (!f.maxPrice || p.price <= Number(f.maxPrice)) &&
      (f.brands.length === 0 || f.brands.includes(p.brand)) &&
      (!f.minRating || p.rating >= f.minRating) &&
      (!f.freeShipping || p.freeShipping) &&
      (!f.inStock || p.stock > 0) &&
      (!f.shipsToday || p.shipsToday),
  );
}

export type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'mostReviewed';

export const SORT_LABELS: Record<SortKey, string> = {
  recommended: 'Önerilen',
  priceAsc: 'Fiyat: Düşükten Yükseğe',
  priceDesc: 'Fiyat: Yüksekten Düşüğe',
  mostReviewed: 'En Çok Değerlendirilen',
};

export function sortProducts(products: Product[], key: SortKey) {
  const list = [...products];
  if (key === 'priceAsc') list.sort((a, b) => a.price - b.price);
  if (key === 'priceDesc') list.sort((a, b) => b.price - a.price);
  if (key === 'mostReviewed') list.sort((a, b) => b.reviewCount - a.reviewCount);
  return list;
}

