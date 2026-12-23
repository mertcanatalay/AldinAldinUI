import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, reviews } from '../../data/mockData';
import type { Category, Product, Review } from '../../types';
import { slotSrc, type ImageSlot } from '../../utils/productImages';

export interface ProductQuery {
  category?: Category;
  search?: string;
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
