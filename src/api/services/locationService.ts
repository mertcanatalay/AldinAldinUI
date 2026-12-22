import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import type { City, District } from '../../types';

// İl / ilçe listesi neredeyse hiç değişmez: oturum boyunca bellekte tutulur
let citiesCache: Promise<City[]> | null = null;
const districtCache = new Map<number, Promise<District[]>>();

const MOCK_CITIES: City[] = [
  { id: '6', plateCode: 6, name: 'Ankara' },
  { id: '34', plateCode: 34, name: 'İstanbul' },
  { id: '35', plateCode: 35, name: 'İzmir' },
];
const MOCK_DISTRICTS: Record<number, string[]> = {
  6: ['Çankaya', 'Keçiören', 'Yenimahalle'],
  34: ['Beşiktaş', 'Kadıköy', 'Üsküdar'],
  35: ['Bornova', 'Karşıyaka', 'Konak'],
};

export const locationService = {
  getCities(): Promise<City[]> {
    if (USE_MOCK) return mockResponse(MOCK_CITIES);
    citiesCache ??= axiosClient.get<City[]>('/locations/cities').then((r) => r.data).catch((e) => {
      citiesCache = null;   // hata olursa sonraki denemede tekrar iste
      throw e;
    });
    return citiesCache;
  },

  getDistricts(plateCode: number): Promise<District[]> {
    if (USE_MOCK) return mockResponse((MOCK_DISTRICTS[plateCode] ?? []).map((name) => ({ id: name, name })));
    let p = districtCache.get(plateCode);
    if (!p) {
      p = axiosClient.get<District[]>(`/locations/cities/${plateCode}/districts`).then((r) => r.data).catch((e) => {
        districtCache.delete(plateCode);
        throw e;
      });
      districtCache.set(plateCode, p);
    }
    return p;
  },
};
