import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { currentUser, sellerUser } from '../../data/mockData';
import type { User } from '../../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  /** Mock modda gelmez */
  refreshToken?: string;
  expiration?: string;
  user: User;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (!USE_MOCK) return (await axiosClient.post<AuthResponse>('/auth/login', payload)).data;
    // Örnek: e-posta "satici" içeriyorsa satıcı hesabıyla giriş yapılır
    const user = payload.email.includes('satici') ? sellerUser : currentUser;
    return mockResponse({ token: 'mock-token', user });
  },

  /** Giriş yapan kullanıcının güncel bilgileri */
  async getMe(): Promise<User> {
    if (!USE_MOCK) return (await axiosClient.get<User>('/users/me')).data;
    return mockResponse(currentUser);
  },

  async register(payload: Record<string, unknown>): Promise<AuthResponse> {
    if (!USE_MOCK) return (await axiosClient.post<AuthResponse>('/auth/register', payload)).data;
    return mockResponse({ token: 'mock-token', user: currentUser });
  },

  async sendResetCode(email: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post('/auth/forgot-password', { email });
    else await mockResponse(null);
  },

  async verifyResetCode(email: string, code: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post('/auth/verify-code', { email, code });
    else await mockResponse(null);
  },

  async resetPassword(email: string, code: string, password: string): Promise<void> {
    if (!USE_MOCK) await axiosClient.post('/auth/reset-password', { email, code, password });
    else await mockResponse(null);
  },

  async updateProfile(user: Partial<User>): Promise<User> {
    if (!USE_MOCK) return (await axiosClient.put<User>('/users/me', user)).data;
    return mockResponse({ ...currentUser, ...user });
  },
};
