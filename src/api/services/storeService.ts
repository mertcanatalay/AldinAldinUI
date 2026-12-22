import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, stores } from '../../data/mockData';
import type { Product, Store } from '../../types';

export interface UpdateStorePayload {
  name: string;
  description?: string;
  city: string;
  responseTime?: string;
  iban?: string;
}

export const storeService = {
  async getById(id: string): Promise<Store | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Store>(`/stores/${id}`)).data;
    return mockResponse(stores.find((s) => s.id === id));
  },

  async getProducts(id: string): Promise<Product[]> {
    if (!USE_MOCK) return (await axiosClient.get<Product[]>(`/stores/${id}/products`)).data;
    return mockResponse(products.filter((p) => p.sellerId === id));
  },

  /** Satıcı paneli: giriş yapan satıcının mağazası (IBAN dahil) */
  async getMyStore(): Promise<Store> {
    if (!USE_MOCK) return (await axiosClient.get<Store>('/seller/store')).data;
    return mockResponse({ ...stores[0]!, iban: 'TR48 0006 2000 4120 0006 2984 15' });
  },

  async updateMyStore(payload: UpdateStorePayload): Promise<Store> {
    if (!USE_MOCK) return (await axiosClient.put<Store>('/seller/store', payload)).data;
    return mockResponse({ ...stores[0]!, ...payload, description: payload.description ?? '', responseTime: payload.responseTime ?? '' });
  },
};
