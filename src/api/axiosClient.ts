import axios from 'axios';
import { toast } from 'react-toastify';

export const TOKEN_KEY = 'aldinaldin_token';

export const API_URL: string = import.meta.env.VITE_API_URL ?? '';

/** Backend adresi verilmediyse servisler örnek veriyle çalışır. */
export const USE_MOCK = !API_URL;

export const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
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
