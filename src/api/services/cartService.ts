import { axiosClient } from '../axiosClient';
import type { CartItem } from '../../types';

/** API: CartDto — alıcının Redis'teki sepeti, ürün bilgileri veritabanından güncel gelir */
export interface ServerCart {
  items: CartItem[];
  count: number;
  subTotal: number;
  standardShippingFee: number;
}

/** Sepet satırı satıcı teklifine bağlıdır */
export interface CartLine {
  listingId: string;
  quantity: number;
  color?: string;
}

export const cartService = {
  async get(): Promise<ServerCart> {
    return (await axiosClient.get<ServerCart>('/cart')).data;
  },
  async add(line: CartLine): Promise<ServerCart> {
    return (await axiosClient.post<ServerCart>('/cart/items', line)).data;
  },
  /** quantity 0 -> satırı siler */
  async update(line: CartLine): Promise<ServerCart> {
    return (await axiosClient.put<ServerCart>('/cart/items', line)).data;
  },
  async remove(listingId: string, color?: string): Promise<ServerCart> {
    return (await axiosClient.delete<ServerCart>(`/cart/items/${listingId}`, { params: { color } })).data;
  },
  async clear(): Promise<ServerCart> {
    return (await axiosClient.delete<ServerCart>('/cart')).data;
  },
  /** Girişte misafir sepetini sunucudakine ekler (adetler toplanır) */
  async merge(items: CartLine[]): Promise<ServerCart> {
    return (await axiosClient.post<ServerCart>('/cart/merge', { items })).data;
  },
};
