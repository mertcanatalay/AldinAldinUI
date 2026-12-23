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

export type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'mostReviewed';

/** API GET /products sorgu parametreleri (sunucuda filtrelenir ve sayfalanır) */
export interface CatalogQuery {
  category?: string;
  subCategory?: string;
  search?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  freeShipping?: boolean;
  shipsToday?: boolean;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

/** Filtre panelinin durumunu API sorgusuna çevirir (boş değerler gönderilmez) */
export function toCatalogQuery(f: ProductFilters, sort: SortKey, search?: string): CatalogQuery {
  return {
    category: f.category ?? undefined,
    subCategory: (f.category && f.subCategory) || undefined,
    search: search?.trim() || undefined,
    brands: f.brands.length ? f.brands : undefined,
    minPrice: f.minPrice ? Number(f.minPrice) : undefined,
    maxPrice: f.maxPrice ? Number(f.maxPrice) : undefined,
    minRating: f.minRating ?? undefined,
    freeShipping: f.freeShipping || undefined,
    shipsToday: f.shipsToday || undefined,
    inStock: f.inStock || undefined,
    sort: sort === 'recommended' ? undefined : sort,
  };
}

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

