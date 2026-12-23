import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, reviews } from '../../data/mockData';
import type { CatalogMatch, Category, Product, ProductStatus, Review } from '../../types';
import { slotSrc, type ImageSlot } from '../../utils/productImages';

export interface ProductQuery {
  category?: Category;
  search?: string;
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
  async getAll(query: ProductQuery = {}): Promise<Product[]> {
    if (!USE_MOCK) return (await axiosClient.get<Product[]>('/products', { params: query })).data;
    const search = query.search?.toLocaleLowerCase('tr-TR');
    return mockResponse(
      products.filter(
        (p) =>
          (!query.category || p.category === query.category) &&
          (!search || `${p.name} ${p.brand} ${p.category}`.toLocaleLowerCase('tr-TR').includes(search)),
      ),
    );
  },

  /** Satıcı paneli: sadece giriş yapan satıcının ürünleri (taslak / arşiv dahil) */
  async getSellerProducts(): Promise<Product[]> {
    if (!USE_MOCK) return (await axiosClient.get<Product[]>('/seller/products')).data;
    return mockResponse(products);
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

  async getReviews(id: string): Promise<Review[]> {
    if (!USE_MOCK) return (await axiosClient.get<Review[]>(`/products/${id}/reviews`)).data;
    return mockResponse(reviews[id] ?? []);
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
