import type { Category, OrderStatus, ReturnReason, ReturnStatus } from '../types';

/** API'deki ana kategoriler (bkz. AldinAldinAPI CategorySeed) */
export const CATEGORIES: Category[] = [
  'Elektronik', 'Ev & Yaşam', 'Giyim', 'Aksesuar', 'Kozmetik & Kişisel Bakım', 'Spor & Outdoor',
  'Anne & Bebek', 'Kitap, Müzik & Hobi', 'Süpermarket', 'Yapı Market & Bahçe', 'Pet Shop',
];
/** Üst menüde yer alan kategoriler (tamamı katalog filtresinde) */
export const HEADER_CATEGORIES = CATEGORIES.slice(0, 4);

export const MULTI_CATEGORY = 'Çoklu Kategori';
/** Mağaza türü = ana kategori; satıcı yalnızca onun alt kategorilerine ürün ekler */
export const STORE_TYPES = [...CATEGORIES, MULTI_CATEGORY];

export const ORDER_STATUSES: OrderStatus[] = ['Hazırlanıyor', 'Kargoda', 'Teslim Edildi', 'İptal'];

export const RETURN_REASONS: ReturnReason[] = ['Hasarlı ürün', 'Yanlış ürün', 'Beklentimi karşılamadı', 'Beden / renk uymadı', 'Diğer'];

export const RETURN_STATUSES: ReturnStatus[] = ['Talep Alındı', 'Onaylandı', 'Reddedildi', 'İade Edildi'];

export const CARGO_COMPANIES = ['Yurtiçi Kargo', 'Aras Kargo', 'MNG Kargo', 'PTT Kargo', 'Sürat Kargo'];
