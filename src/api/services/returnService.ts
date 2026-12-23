import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { returnRequests } from '../../data/mockData';
import type { Paged, ReturnReason, ReturnRequest, ReturnStatus, SellerListQuery } from '../../types';
import { mockPage } from '../mockPaging';

export interface CreateReturnPayload {
  orderNo: string;
  productId: string;
  /** Aynı ürün siparişte birden çok satıcıdan alındıysa hangi kalem */
  listingId?: string;
  reason: ReturnReason;
  note?: string;
}

export const returnService = {
  /** Müşterinin kendi iade talepleri */
  async getMine(query: { orderNo?: string; page?: number; pageSize?: number } = {}): Promise<Paged<ReturnRequest>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<ReturnRequest>>('/returns/me', { params: query })).data;
    return mockPage(returnRequests.filter((r) => r.customerName === 'Zeynep Kaya'), {
      ...query,
      match: query.orderNo ? (r) => r.orderNo === query.orderNo : undefined,
    });
  },

  async create(payload: CreateReturnPayload): Promise<ReturnRequest> {
    if (!USE_MOCK) return (await axiosClient.post<ReturnRequest>('/returns', payload)).data;
    const base = returnRequests[0]!;
    return mockResponse({ ...base, ...payload, id: crypto.randomUUID(), status: 'Talep Alındı' as const, createdAt: 'Bugün' });
  },

  /** Satıcı paneli */
  /** Satıcının iade talepleri (sayfalı); counts: durum sayıları */
  async getStoreReturns(query: SellerListQuery & { status?: ReturnStatus | 'Tümü' } = {}): Promise<Paged<ReturnRequest>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<ReturnRequest>>('/seller/returns', { params: query })).data;
    const q = query.search?.toLocaleLowerCase('tr-TR');
    return mockPage(returnRequests, {
      ...query,
      match: (r) => !q || `${r.orderNo} ${r.customerName} ${r.productName}`.toLocaleLowerCase('tr-TR').includes(q),
      tab: (r) => r.status,
      tabValue: query.status,
    });
  },

  async updateStatus(id: string, status: ReturnStatus): Promise<void> {
    if (!USE_MOCK) await axiosClient.patch(`/seller/returns/${id}`, { status });
    else await mockResponse(null);
  },
};
