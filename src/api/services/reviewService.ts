import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { productReviews } from '../../data/mockData';
import type { Paged, ProductReview, Review, SellerListQuery } from '../../types';
import { mockPage } from '../mockPaging';

export const reviewService = {
  /** Satıcının ürün yorumları (sayfalı). filter: Yanıt Bekleyen | Düşük Puanlı; average: ortalama puan */
  async getStoreReviews(query: Omit<SellerListQuery, 'search'> & { filter?: string } = {}): Promise<Paged<ProductReview>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<ProductReview>>('/seller/reviews', { params: query })).data;
    const match = query.filter === 'Yanıt Bekleyen' ? (r: ProductReview) => !r.reply : query.filter === 'Düşük Puanlı' ? (r: ProductReview) => r.rating <= 3 : undefined;
    const page = await mockPage(productReviews, { ...query, match });
    const avg = productReviews.length ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length : 0;
    return {
      ...page,
      counts: {
        Tümü: productReviews.length,
        'Yanıt Bekleyen': productReviews.filter((r) => !r.reply).length,
        'Düşük Puanlı': productReviews.filter((r) => r.rating <= 3).length,
      },
      average: Math.round(avg * 10) / 10,
    };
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
