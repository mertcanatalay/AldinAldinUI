import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { products, stores } from '../../data/mockData';
import type { Product, SellerStore, Store } from '../../types';

/** PUT /seller/store gövdesi: istatistik alanları hariç SellerStore */
export type UpdateStorePayload = Omit<SellerStore, 'id' | 'rating' | 'reviewCount' | 'productCount' | 'joinedAt' | 'logoUrl'>;

const MOCK_SELLER_STORE: SellerStore = {
  id: 's1', name: 'Nordic & Co.', description: 'Minimalist ses sistemleri ve yaşam aksesuarları.', storeType: 'Elektronik',
  website: 'https://nordicco.com.tr', city: 'İstanbul', responseTime: '2 saat içinde', rating: 4.8, reviewCount: 120,
  productCount: 24, joinedAt: '2024-03-01T00:00:00Z', companyType: 'Limited',
  companyTitle: 'Nordic Yaşam Teknolojileri Tic. Ltd. Şti.', taxOffice: 'Beşiktaş V.D.', taxNumber: '6310849210',
  mersisNo: '0631084921000001', companyAddress: 'Nisbetiye Cad. Aytar Sok. No:18 K:3', companyDistrict: 'Beşiktaş',
  companyPostalCode: '34340', iban: 'TR48 0006 2000 4120 0006 2984 15', accountHolder: 'Nordic Yaşam Teknolojileri Tic. Ltd. Şti.',
};

export const storeService = {
  async getById(id: string): Promise<Store | undefined> {
    if (!USE_MOCK) return (await axiosClient.get<Store>(`/stores/${id}`)).data;
    return mockResponse(stores.find((s) => s.id === id));
  },

  async getProducts(id: string): Promise<Product[]> {
    if (!USE_MOCK) return (await axiosClient.get<Product[]>(`/stores/${id}/products`)).data;
    return mockResponse(products.filter((p) => p.sellerId === id));
  },

  /** Satıcı paneli: giriş yapan satıcının mağazası (şirket + IBAN dahil) */
  async getMyStore(): Promise<SellerStore> {
    if (!USE_MOCK) return (await axiosClient.get<SellerStore>('/seller/store')).data;
    return mockResponse(MOCK_SELLER_STORE);
  },

  async updateMyStore(payload: UpdateStorePayload): Promise<SellerStore> {
    if (!USE_MOCK) return (await axiosClient.put<SellerStore>('/seller/store', payload)).data;
    return mockResponse({ ...MOCK_SELLER_STORE, ...payload });
  },

  /** Logo önce fileService.uploadImage(..., 'stores') ile yüklenir; null = logoyu kaldır */
  async updateMyStoreLogo(logoUrl: string | null, token?: string): Promise<SellerStore> {
    if (!USE_MOCK)
      return (await axiosClient.put<SellerStore>('/seller/store/logo', { logoUrl }, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)).data;
    return mockResponse({ ...MOCK_SELLER_STORE, logoUrl: logoUrl ?? undefined });
  },
};
