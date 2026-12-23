import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { dashboardStats, myOrders, storeOrders } from '../../data/mockData';
import type { Order, OrderStatus, Paged, SellerListQuery, SellerSummary } from '../../types';
import { mockPage } from '../mockPaging';

export interface CreateOrderPayload {
  addressId: string;
  shipping: 'standard' | 'sameDay';
  /** listingId: satın alınan satıcı teklifi */
  items: { listingId: string; quantity: number; color?: string }[];
}

export const orderService = {
  /** Giriş yapan müşterinin siparişleri */
  async getMyOrders(query: { status?: string; page?: number; pageSize?: number } = {}): Promise<Paged<Order>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<Order>>('/orders/me', { params: query })).data;
    return mockPage(myOrders, { ...query, tab: (o) => o.status, tabValue: query.status });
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
  /** Satıcı siparişleri (sayfalı). status: satıcının paket durumu; counts: durum sayıları */
  async getStoreOrders(query: SellerListQuery & { status?: OrderStatus | 'Tümü' } = {}): Promise<Paged<Order>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<Order>>('/seller/orders', { params: query })).data;
    const q = query.search?.toLocaleLowerCase('tr-TR');
    return mockPage(storeOrders, {
      ...query,
      match: (o) => !q || o.orderNo.toLowerCase().includes(q) || o.customerName.toLocaleLowerCase('tr-TR').includes(q),
      tab: (o) => o.status,
      tabValue: query.status,
    });
  },

  /** Menü rozetleri ve bildirim zili */
  async getSellerSummary(): Promise<SellerSummary> {
    if (!USE_MOCK) return (await axiosClient.get<SellerSummary>('/seller/summary')).data;
    return mockResponse({
      pendingOrders: storeOrders.filter((o) => o.status === 'Hazırlanıyor').length,
      pendingReturns: 0,
      unansweredReviews: 0,
      unreadNotifications: 0,
    });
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
