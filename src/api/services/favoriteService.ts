import { axiosClient } from '../axiosClient';
import type { Product } from '../../types';

/** API: alıcının favorileri (hesaba bağlı). Ürünler fiyat/stokla birlikte güncel gelir. */
export const favoriteService = {
  async get(): Promise<Product[]> {
    return (await axiosClient.get<Product[]>('/favorites')).data;
  },
  async add(productId: string): Promise<void> {
    await axiosClient.post(`/favorites/${productId}`);
  },
  async remove(productId: string): Promise<void> {
    await axiosClient.delete(`/favorites/${productId}`);
  },
  /** Girişte cihazda tutulan favorileri hesaba aktarır, güncel listeyi döner */
  async merge(productIds: string[]): Promise<Product[]> {
    return (await axiosClient.post<Product[]>('/favorites/merge', { productIds })).data;
  },
};
