import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { productReviews } from '../../data/mockData';
import type { ProductReview } from '../../types';

export const reviewService = {
  async getStoreReviews(): Promise<ProductReview[]> {
    if (!USE_MOCK) return (await axiosClient.get<ProductReview[]>('/seller/reviews')).data;
    return mockResponse(productReviews);
  },

  async reply(id: string, reply: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post(`/seller/reviews/${id}/reply`, { reply });
    else await mockResponse(null);
  },
};
