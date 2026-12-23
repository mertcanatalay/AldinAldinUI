import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { returnRequests } from '../../data/mockData';
import type { ReturnReason, ReturnRequest, ReturnStatus } from '../../types';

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
  async getMine(): Promise<ReturnRequest[]> {
    if (!USE_MOCK) return (await axiosClient.get<ReturnRequest[]>('/returns/me')).data;
    return mockResponse(returnRequests.filter((r) => r.customerName === 'Zeynep Kaya'));
  },

  async create(payload: CreateReturnPayload): Promise<ReturnRequest> {
    if (!USE_MOCK) return (await axiosClient.post<ReturnRequest>('/returns', payload)).data;
    const base = returnRequests[0]!;
    return mockResponse({ ...base, ...payload, id: crypto.randomUUID(), status: 'Talep Alındı' as const, createdAt: 'Bugün' });
  },

  /** Satıcı paneli */
  async getStoreReturns(): Promise<ReturnRequest[]> {
    if (!USE_MOCK) return (await axiosClient.get<ReturnRequest[]>('/seller/returns')).data;
    return mockResponse(returnRequests);
  },

  async updateStatus(id: string, status: ReturnStatus): Promise<void> {
    if (!USE_MOCK) await axiosClient.patch(`/seller/returns/${id}`, { status });
    else await mockResponse(null);
  },
};
