import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, stores } from '../../data/mockData';
import type { Product, Store } from '../../types';

export const storeService = {
  async getById(id: string): Promise<Store | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Store>(`/stores/${id}`)).data;
    return mockResponse(stores.find((s) => s.id === id));
  },

  async getProducts(id: string): Promise<Product[]> {
    if (!USE_MOCK) return (await axiosClient.get<Product[]>(`/stores/${id}/products`)).data;
    return mockResponse(products.filter((p) => p.sellerId === id));
  },
};
