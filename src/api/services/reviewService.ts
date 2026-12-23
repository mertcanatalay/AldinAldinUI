import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { productReviews } from '../../data/mockData';
import type { ProductReview, Review } from '../../types';

export const reviewService = {
  async getStoreReviews(): Promise<ProductReview[]> {
    if (!USE_MOCK) return (await axiosClient.get<ProductReview[]>('/seller/reviews')).data;
    return mockResponse(productReviews);
  },

  /** Teslim edilmiş siparişteki ürüne yorum (müşteri) */
  async create(productId: string, rating: number, comment: string): Promise<Review> {
    if (!USE_MOCK) return (await axiosClient.post<Review>(`/products/${productId}/reviews`, { rating, comment })).data;
    return mockResponse({ id: crypto.randomUUID(), author: 'Siz', rating, comment, date: new Date().toISOString() });
  },

  /** Giriş yapmış alıcı bu ürüne yorum yazabilir mi */
  async getEligibility(productId: string): Promise<{ canReview: boolean; reason?: string | null }> {
    if (!USE_MOCK) return (await axiosClient.get(`/products/${productId}/reviews/eligibility`)).data;
    return mockResponse({ canReview: true });
  },

  async reply(id: string, reply: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post(`/seller/reviews/${id}/reply`, { reply });
    else await mockResponse(null);
  },
};
