import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { addresses } from '../../data/mockData';
import type { Address } from '../../types';

export const addressService = {
  async getAll(): Promise<Address[]> {
    if (!USE_MOCK) return (await axiosClient.get<Address[]>('/addresses')).data;
    return mockResponse(addresses);
  },

  async create(address: Omit<Address, 'id'>): Promise<Address> {
    if (!USE_MOCK) return (await axiosClient.post<Address>('/addresses', address)).data;
    return mockResponse({ ...address, id: crypto.randomUUID() });
  },

  async remove(id: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.delete(`/addresses/${id}`);
  },
};
