import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { dashboardStats, myOrders, storeOrders } from '../../data/mockData';
import type { Order, OrderStatus } from '../../types';

export interface CreateOrderPayload {
  addressId: string;
  shipping: 'standard' | 'sameDay';
  /** listingId: satın alınan satıcı teklifi */
  items: { listingId: string; quantity: number; color?: string }[];
}

export const orderService = {
  /** Giriş yapan müşterinin siparişleri */
  async getMyOrders(): Promise<Order[]> {
    if (!USE_MOCK) return (await axiosClient.get<Order[]>('/orders/me')).data;
    return mockResponse(myOrders);
  },

  async getByNo(orderNo: string): Promise<Order | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Order>(`/orders/${orderNo}`)).data;
    return mockResponse([...myOrders, ...storeOrders].find((o) => o.orderNo === orderNo));
  },

  async create(payload: CreateOrderPayload): Promise<{ orderNo: string }> {
    if (!USE_MOCK) return (await axiosClient.post<{ orderNo: string }>('/orders', payload)).data;
    return mockResponse({ orderNo: 'ALD-4821' });
  },

  /** Satıcı paneli */
  async getStoreOrders(): Promise<Order[]> {
    if (!USE_MOCK) return (await axiosClient.get<Order[]>('/seller/orders')).data;
    return mockResponse(storeOrders);
  },

  async getStoreOrderByNo(orderNo: string): Promise<Order | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Order>(`/seller/orders/${orderNo}`)).data;
    return mockResponse(storeOrders.find((o) => o.orderNo === orderNo));
  },

  /** Kargoda durumunda kargo firması ve takip no da gönderilir */
  async updateStatus(orderNo: string, status: OrderStatus, cargo?: { cargoCompany: string; trackingNo: string }): Promise<void> {
    if (!USE_MOCK) await axiosClient.patch(`/seller/orders/${orderNo}`, { status, ...cargo });
    else await mockResponse(null);
  },

  async cancel(orderNo: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post(`/orders/${orderNo}/cancel`);
    else await mockResponse(null);
  },

  async getDashboard(): Promise<typeof dashboardStats> {
    if (!USE_MOCK) return (await axiosClient.get<typeof dashboardStats>('/seller/dashboard')).data;
    return mockResponse(dashboardStats);
  },
};
