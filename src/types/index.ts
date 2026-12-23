/** Ana kategori adı (API'deki kategori ağacının kökleri) */
export type Category = string;

export interface CategoryNode {
  id: string;
  name: string;
  children: { id: string; name: string }[];
}

export type ProductStatus = 'Yayında' | 'Kritik Stok' | 'Tükeniyor' | 'Taslak' | 'Arşivlendi';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  sku: string;
  category: Category;
  subCategory?: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  /** Kapak görseli */
  image: string;
  /** Tüm görseller (ilki kapak, en fazla 3) */
  images?: string[];
  stock: number;
  status: ProductStatus;
  freeShipping: boolean;
  shipsToday: boolean;
  description: string;
  sellerId?: string;
  sellerName?: string;
  colors?: ProductColor[];
  specs?: { label: string; value: string }[];
  /**
   * Fiyat / stok / satıcı / SKU / durum alanlarının ait olduğu satıcı teklifi.
   * Aynı ürünü birden çok mağaza satabilir; sepete eklenen şey ürün değil bu tekliftir.
   */
  listingId?: string;
  /** Barkod / GTIN: katalogda aynı ürünü bulmak için */
  barcode?: string | null;
  /** Garanti süresi (ay); yoksa ürün sayfasında garanti rozeti gösterilmez */
  warrantyMonths?: number | null;
  /** Yayındaki teklif sayısı */
  offerCount?: number;
  /** Ürünü satan tüm satıcıların teklifleri (öne çıkma sırasıyla) */
  offers?: Offer[];
  /** Satıcı paneli: ürünün katalog bilgilerini (ad, görsel, açıklama...) bu mağaza düzenleyebilir mi */
  canEditCatalog?: boolean | null;
}

/** Bir satıcının ürün için teklifi */
export interface Offer {
  listingId: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  price: number;
  oldPrice?: number | null;
  stock: number;
  freeShipping: boolean;
  shipsToday: boolean;
}

/** Satıcı "Ürün Ekle": katalog arama sonucu */
export interface CatalogMatch {
  id: string;
  name: string;
  brand: string;
  category: string;
  subCategory?: string | null;
  image: string;
  barcode?: string | null;
  offerCount: number;
  lowestPrice?: number | null;
  alreadySelling: boolean;
}

export type OrderStatus = 'Hazırlanıyor' | 'Kargoda' | 'Teslim Edildi' | 'İptal';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  listingId?: string;
  sellerId?: string;
  sellerName?: string | null;
  /** Kalemin içinde bulunduğu paketin durumu (iade / değerlendirme buna göre açılır) */
  status?: OrderStatus;
}

/** Siparişin bir satıcıya düşen paketi: kendi durumu, kargosu ve takip numarasıyla */
export interface Shipment {
  id: string;
  sellerId: string;
  sellerName: string;
  status: OrderStatus;
  cargoCompany?: string | null;
  trackingNo?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  items: OrderItem[];
  trackingEvents: TrackingEvent[];
}

export interface TrackingEvent {
  title: string;
  date: string;
  location: string;
}

export interface Order {
  orderNo: string;
  date: string;
  customerName: string;
  customerEmail: string;
  /** Sipariş anındaki teslimat telefonu */
  customerPhone?: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  estimatedDelivery?: string;
  deliveredAt?: string;
  /** Tek paketli siparişte o paketin kargo bilgisi; çok satıcılı siparişte boş (bkz. shipments) */
  cargoCompany?: string;
  trackingNo?: string;
  trackingEvents?: TrackingEvent[];
  /** Satıcı başına paketler. Satıcı panelinde yalnızca satıcının kendi paketi gelir. */
  shipments?: Shipment[];
}

export type AddressType = 'Ev' | 'İş' | 'Diğer';

export interface Address {
  id: string;
  type: AddressType;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  postalCode?: string;
  line: string;
  isDefault: boolean;
}

export type UserRole = 'buyer' | 'seller';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface CartItem {
  product: Product;
  quantity: number;
  color?: string;
}

export interface Review {
  id?: string;
  author: string;
  rating: number;
  comment: string;
  date?: string;
  reply?: string;
}

export interface Store {
  id: string;
  name: string;
  description: string;
  city: string;
  rating: number;
  reviewCount: number;
  productCount: number;
  joinedAt: string;
  responseTime: string;
  logoUrl?: string;
}

export type ReturnStatus = 'Talep Alındı' | 'Onaylandı' | 'Reddedildi' | 'İade Edildi';

export type ReturnReason = 'Hasarlı ürün' | 'Yanlış ürün' | 'Beklentimi karşılamadı' | 'Beden / renk uymadı' | 'Diğer';

export interface ReturnRequest {
  id: string;
  orderNo: string;
  productId: string;
  productName: string;
  image: string;
  customerName: string;
  reason: ReturnReason;
  note?: string;
  amount: number;
  status: ReturnStatus;
  createdAt: string;
}

export interface SavedCard {
  id: string;
  holder: string;
  last4: string;
  brand: 'Visa' | 'Mastercard' | 'Troy';
  expiry: string;
  isDefault: boolean;
}

export type NotificationType = 'order' | 'stock' | 'review' | 'return' | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
}

export interface ProductReview extends Review {
  id: string;
  productId: string;
  productName: string;
  image: string;
  date: string;
}

export interface NotificationPreferences {
  orderEmail: boolean;
  orderSms: boolean;
  campaignEmail: boolean;
  campaignSms: boolean;
  priceAlerts: boolean;
}

export interface City {
  id: string;
  plateCode: number;
  name: string;
}

export interface District {
  id: string;
  name: string;
}

export type CompanyType = 'Şahıs' | 'Limited' | 'Anonim';

/** Satıcının kendi mağazası (GET/PUT /seller/store): vitrin + şirket + ödeme bilgileri */
export interface SellerStore {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  storeType?: string;
  website?: string;
  city: string;
  responseTime?: string;
  rating: number;
  reviewCount: number;
  productCount: number;
  joinedAt: string;
  companyType?: CompanyType;
  companyTitle?: string;
  taxOffice?: string;
  taxNumber?: string;
  mersisNo?: string;
  companyAddress?: string;
  companyDistrict?: string;
  companyPostalCode?: string;
  iban?: string;
  accountHolder?: string;
}

/** API PagedResult: items = istenen sayfa, total = filtreye uyan toplam */
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  /** Satıcı listeleri: sekme sayıları ("Tümü" dahil) */
  counts?: Record<string, number> | null;
  /** Satıcı yorumları: ortalama puan */
  average?: number | null;
}

/** Satıcı listeleri ortak sorgusu */
export interface SellerListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
}

/** API SellerSummaryDto: menü rozetleri ve bildirim zili */
export interface SellerSummary {
  pendingOrders: number;
  pendingReturns: number;
  unansweredReviews: number;
  unreadNotifications: number;
}

export interface FacetCount {
  name: string;
  count: number;
}

/** API CatalogFacetsDto: filtre paneli seçenekleri ve ürün sayıları */
export interface CatalogFacets {
  total: number;
  categories: FacetCount[];
  subCategories: FacetCount[];
  brands: FacetCount[];
}
