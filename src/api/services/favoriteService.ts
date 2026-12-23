import { axiosClient } from '../axiosClient';
import type { Paged, Product } from '../../types';

/** API: alıcının favorileri (hesaba bağlı). Ürünler fiyat/stokla birlikte güncel gelir. */
export const favoriteService = {
  /** Favoriler sayfası (sayfalı, en son eklenen önce) */
  async getPage(page = 1, pageSize = 24): Promise<Paged<Product>> {
    return (await axiosClient.get<Paged<Product>>('/favorites', { params: { page, pageSize } })).data;
  },
  /** Ürün kartlarındaki kalp ikonu: tüm favori ürün Id'leri */
  async getIds(): Promise<string[]> {
    return (await axiosClient.get<string[]>('/favorites/ids')).data;
  },
  async add(productId: string): Promise<void> {
    await axiosClient.post(`/favorites/${productId}`);
  },
  async remove(productId: string): Promise<void> {
    await axiosClient.delete(`/favorites/${productId}`);
  },
  /** Girişte cihazda tutulan favorileri hesaba aktarır, güncel favori Id'lerini döner */
  async merge(productIds: string[]): Promise<string[]> {
    return (await axiosClient.post<string[]>('/favorites/merge', { productIds })).data;
  },
};
