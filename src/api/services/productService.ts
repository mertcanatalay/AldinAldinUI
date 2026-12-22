import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, reviews } from '../../data/mockData';
import type { Category, Product, Review } from '../../types';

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

  async create(product: Omit<Product, 'id'>): Promise<Product> {
    if (!USE_MOCK) return (await axiosClient.post<Product>('/products', product)).data;
    return mockResponse({ ...product, id: crypto.randomUUID() });
  },

  async update(id: string, product: Partial<Product>): Promise<Product> {
    if (!USE_MOCK) return (await axiosClient.put<Product>(`/products/${id}`, product)).data;
    const existing = products.find((p) => p.id === id)!;
    return mockResponse({ ...existing, ...product });
  },

  async remove(id: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.delete(`/products/${id}`);
  },
};
