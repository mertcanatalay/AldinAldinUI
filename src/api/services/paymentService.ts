import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { savedCards } from '../../data/mockData';
import type { SavedCard } from '../../types';

export interface AddCardPayload {
  holder: string;
  number: string;
  expiry: string;
  cvc: string;
}

export const paymentService = {
  async getCards(): Promise<SavedCard[]> {
    if (!USE_MOCK) return (await axiosClient.get<SavedCard[]>('/users/me/cards')).data;
    return mockResponse(savedCards);
  },

  /** Kart bilgisi yalnızca ödeme sağlayıcısına iletilir; uygulamada saklanmaz */
  async addCard(payload: AddCardPayload): Promise<SavedCard> {
    if (!USE_MOCK) return (await axiosClient.post<SavedCard>('/users/me/cards', payload)).data;
    const digits = payload.number.replace(/\D/g, '');
    const brand: SavedCard['brand'] = digits.startsWith('4') ? 'Visa' : digits.startsWith('9') ? 'Troy' : 'Mastercard';
    return mockResponse({ id: crypto.randomUUID(), holder: payload.holder.toLocaleUpperCase('tr-TR'), last4: digits.slice(-4), brand, expiry: payload.expiry, isDefault: false });
  },

  async removeCard(id: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.delete(`/users/me/cards/${id}`);
    else await mockResponse(null);
  },

  async setDefault(id: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.patch(`/users/me/cards/${id}`, { isDefault: true });
    else await mockResponse(null);
  },
};
