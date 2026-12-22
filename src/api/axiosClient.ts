import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { toast } from 'react-toastify';

export const TOKEN_KEY = 'aldinaldin_token';
export const REFRESH_TOKEN_KEY = 'aldinaldin_refresh_token';
export const USER_KEY = 'aldinaldin_user';

export const API_URL: string = import.meta.env.VITE_API_URL ?? '';

/** Backend adresi verilmediyse servisler örnek veriyle çalışır. */
export const USE_MOCK = !API_URL;

export const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/** API doğrulama hatası gövdesi: { message, errors: { alan: [mesajlar] } } */
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export const saveTokens = (token: string, refreshToken?: string) => {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Aynı anda düşen 401'ler tek bir yenileme isteğini bekler
let refreshing: Promise<string> | null = null;

const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) throw new Error('refresh token yok');
  // interceptor'a takılmaması için düz axios
  const { data } = await axios.post<{ token: string; refreshToken: string }>(`${API_URL}/auth/refresh-token`, { refreshToken });
  saveTokens(data.token, data.refreshToken);
  return data.token;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const status = error.response?.status;
    const config = error.config as RetriableConfig | undefined;
    const isAuthCall = config?.url?.startsWith('/auth/');

    // Giriş / kayıt gibi isteklerde 401 = hatalı bilgi; oturum yönetimine girmeden mesajı göster
    if (status === 401 && config && !isAuthCall) {
      if (!config._retried && localStorage.getItem(REFRESH_TOKEN_KEY)) {
        config._retried = true;
        try {
          refreshing ??= refreshAccessToken().finally(() => (refreshing = null));
          const token = await refreshing;
          config.headers.Authorization = `Bearer ${token}`;
          return axiosClient(config);
        } catch {
          /* yenilenemedi: oturumu kapat */
        }
      }
      clearSession();
      toast.info('Oturumunuzun süresi doldu, lütfen tekrar giriş yapın.');
      window.location.assign('/login');
    } else {
      toast.error(error.response?.data?.message ?? 'Bir hata oluştu, lütfen tekrar deneyin.');
    }
    return Promise.reject(error);
  },
);

/** Örnek veri dönen servisler için ağ gecikmesi taklidi */
export const mockResponse = <T,>(data: T, delay = 250) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(data)), delay));
