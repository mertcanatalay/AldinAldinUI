import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import type { CategoryNode } from '../../types';
import { CATEGORIES } from '../../utils/constants';

export const categoryService = {
  /** Satıcının mağaza türüne göre ürün ekleyebileceği ana kategoriler ve alt kategorileri */
  async getSellerTree(): Promise<CategoryNode[]> {
    if (USE_MOCK) return mockResponse(CATEGORIES.map((name) => ({ id: name, name, children: [{ id: `${name}-1`, name: `${name} Genel` }] })));
    return (await axiosClient.get<CategoryNode[]>('/seller/categories')).data;
  },
};
