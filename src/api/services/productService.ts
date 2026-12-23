import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, reviews } from '../../data/mockData';
import type { CatalogFacets, CatalogMatch, Paged, Product, ProductStatus, Review, SellerListQuery } from '../../types';
import { mockPage } from '../mockPaging';
import { sortProducts, type CatalogQuery } from '../../utils/productFilters';
import { slotSrc, type ImageSlot } from '../../utils/productImages';

/** Örnek veri modu (API adresi yoksa): sunucudaki filtre/sıralamanın aynısı tarayıcıda */
function mockCatalog(q: CatalogQuery): Product[] {
  const search = q.search?.toLocaleLowerCase('tr-TR');
  const filtered = products.filter(
    (p) =>
      (!q.category || p.category === q.category) &&
      (!q.subCategory || p.subCategory === q.subCategory) &&
      (!search || `${p.name} ${p.brand} ${p.category}`.toLocaleLowerCase('tr-TR').includes(search)) &&
      (!q.brands?.length || q.brands.includes(p.brand)) &&
      (q.minPrice == null || p.price >= q.minPrice) &&
      (q.maxPrice == null || p.price <= q.maxPrice) &&
      (q.minRating == null || p.rating >= q.minRating) &&
      (!q.freeShipping || p.freeShipping) &&
      (!q.shipsToday || p.shipsToday) &&
      (!q.inStock || p.stock > 0),
  );
  return sortProducts(filtered, q.sort ?? 'recommended');
}

export interface NewListing {
  productId: string;
  sku: string;
  price: number;
  oldPrice?: number;
  stock: number;
  status: ProductStatus;
  freeShipping: boolean;
  shipsToday: boolean;
}

export const productService = {
  /** Katalog: sunucuda filtrelenir, sıralanır ve sayfalanır */
  async getPage(query: CatalogQuery): Promise<Paged<Product>> {
    if (!USE_MOCK)
      // brands=A&brands=B (ASP.NET List<string> bağlaması için köşeli parantezsiz)
      return (await axiosClient.get<Paged<Product>>('/products', { params: query, paramsSerializer: { indexes: null } })).data;
    const list = mockCatalog(query);
    const page = query.page ?? 1;
    const size = query.pageSize ?? 24;
    return mockResponse({ items: list.slice((page - 1) * size, page * size), total: list.length, page, pageSize: size });
  },

  /** Filtre paneli: kategori / alt kategori / marka seçenekleri ve ürün sayıları */
  async getFacets(query: Pick<CatalogQuery, 'category' | 'subCategory' | 'search'>): Promise<CatalogFacets> {
    if (!USE_MOCK) return (await axiosClient.get<CatalogFacets>('/products/facets', { params: query })).data;
    const count = (names: string[]) =>
      [...names.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map<string, number>())].map(([name, c]) => ({ name, count: c }));
    const searched = mockCatalog({ search: query.search });
    const inCategory = query.category ? searched.filter((p) => p.category === query.category) : searched;
    const scoped = query.subCategory ? inCategory.filter((p) => p.subCategory === query.subCategory) : inCategory;
    return mockResponse({
      total: scoped.length,
      categories: count(searched.map((p) => p.category)),
      subCategories: query.category ? count(inCategory.flatMap((p) => (p.subCategory ? [p.subCategory] : []))) : [],
      brands: count(scoped.map((p) => p.brand)),
    });
  },

  /** Satıcı paneli: sadece giriş yapan satıcının ürünleri (taslak / arşiv dahil) */
  /** Satıcının teklifleri (sayfalı; taslak/arşiv dahil). sort=stock: en az stoklu önce; counts: kategori sayıları */
  async getSellerProducts(query: SellerListQuery & { category?: string | null; sort?: 'stock' } = {}): Promise<Paged<Product>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<Product>>('/seller/products', { params: { ...query, category: query.category ?? undefined } })).data;
    const q = query.search?.toLocaleLowerCase('tr-TR');
    const list = query.sort === 'stock' ? [...products].sort((a, b) => a.stock - b.stock) : products;
    return mockPage(list, {
      ...query,
      match: (p) => !q || p.name.toLocaleLowerCase('tr-TR').includes(q) || p.sku.toLowerCase().includes(q),
      tab: (p) => p.category,
      tabValue: query.category,
    });
  },

  /** Satıcı paneli: ürün + satıcının kendi teklifi (canEditCatalog ile) */
  async getSellerProduct(id: string): Promise<Product | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Product>(`/seller/products/${id}`)).data;
    return mockResponse(products.find((p) => p.id === id));
  },

  /** Ürün Ekle: katalogda barkod / ad / marka ile ara */
  async searchCatalog(q: string): Promise<CatalogMatch[]> {
    if (!USE_MOCK) return (await axiosClient.get<CatalogMatch[]>('/seller/catalog', { params: { q } })).data;
    const s = q.toLocaleLowerCase('tr-TR');
    return mockResponse(
      products
        .filter((p) => `${p.name} ${p.brand}`.toLocaleLowerCase('tr-TR').includes(s))
        .map((p) => ({ id: p.id, name: p.name, brand: p.brand, category: p.category, subCategory: p.subCategory, image: p.image, offerCount: 1, lowestPrice: p.price, alreadySelling: false })),
    );
  },

  /** Katalogdaki mevcut ürünü kendi fiyat ve stoğunla satmaya başla */
  async createListing(payload: NewListing): Promise<Product> {
    return (await axiosClient.post<Product>('/seller/listings', payload)).data;
  },

  async getById(id: string): Promise<Product | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Product>(`/products/${id}`)).data;
    return mockResponse(products.find((p) => p.id === id));
  },

  /** Ürün yorumları (sayfalı, en yeni önce). rating: yalnızca o yıldız; counts: yıldız dağılımı; average: ortalama */
  async getReviews(id: string, query: { rating?: number | null; page?: number; pageSize?: number } = {}): Promise<Paged<Review>> {
    if (!USE_MOCK)
      return (await axiosClient.get<Paged<Review>>(`/products/${id}/reviews`, { params: { ...query, rating: query.rating ?? undefined } })).data;
    const all = reviews[id] ?? [];
    const page = await mockPage(all, { ...query, match: query.rating ? (r) => r.rating === query.rating : undefined });
    const counts: Record<string, number> = { Tümü: all.length };
    for (let s = 1; s <= 5; s++) counts[s] = all.filter((r) => r.rating === s).length;
    const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
    return { ...page, counts, average: Math.round(avg * 10) / 10 };
  },

  /**
   * Ürünü görselleriyle birlikte tek istekte kaydeder (multipart: data + files).
   * Yeni dosyalar API'de ürün bilgileri doğrulandıktan sonra yüklenir; ilk görsel kapak.
   */
  async save(id: string | undefined, product: Omit<Product, 'id' | 'image' | 'images'>, images: ImageSlot[]): Promise<Product> {
    // id: ürün Id'si. Satıcının bu üründeki teklifi güncellenir; katalog bilgileri yalnızca katalog sahibi mağazada değişir.
    if (USE_MOCK) {
      const urls = images.map(slotSrc);
      return mockResponse({ ...product, id: id ?? crypto.randomUUID(), image: urls[0] ?? '', images: urls });
    }
    const files = images.filter((s) => s.kind === 'new').map((s) => s.file);
    let next = 0;
    const refs = images.map((s) => (s.kind === 'existing' ? s.url : `new:${next++}`));
    const form = new FormData();
    form.append('data', JSON.stringify({ ...product, images: refs }));
    files.forEach((f) => form.append('files', f));
    const config = { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 };
    const { data } = id
      ? await axiosClient.put<Product>(`/products/${id}`, form, config)
      : await axiosClient.post<Product>('/products', form, config);
    return data;
  },

  async remove(id: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.delete(`/products/${id}`);
  },
};
