import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import type { CategoryNode } from '../../types';
import { CATEGORIES } from '../../utils/constants';

interface CategoryDto {
  id: string;
  name: string;
  parentId: string | null;
}

// kategori ağacı nadiren değişir: oturum boyunca bellekte tutulur
let treeCache: Promise<CategoryNode[]> | null = null;

export const categoryService = {
  /** Tüm ana kategoriler ve alt kategorileri (katalog filtresi) */
  getTree(): Promise<CategoryNode[]> {
    if (USE_MOCK) return mockResponse(CATEGORIES.map((name) => ({ id: name, name, children: [] })));
    treeCache ??= axiosClient.get<CategoryDto[]>('/categories').then(({ data }) =>
      data.filter((c) => !c.parentId).map((root) => ({
        id: root.id,
        name: root.name,
        children: data.filter((c) => c.parentId === root.id).map(({ id, name }) => ({ id, name })),
      })),
    ).catch((e) => {
      treeCache = null;
      throw e;
    });
    return treeCache;
  },

  /** Satıcının mağaza türüne göre ürün ekleyebileceği ana kategoriler ve alt kategorileri */
  async getSellerTree(): Promise<CategoryNode[]> {
    if (USE_MOCK) return mockResponse(CATEGORIES.map((name) => ({ id: name, name, children: [{ id: `${name}-1`, name: `${name} Genel` }] })));
    return (await axiosClient.get<CategoryNode[]>('/seller/categories')).data;
  },
};
