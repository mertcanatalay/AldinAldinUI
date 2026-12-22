import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { notificationPreferences, sellerNotifications } from '../../data/mockData';
import type { AppNotification, NotificationPreferences } from '../../types';

export const notificationService = {
  /** Satıcı paneli bildirimleri (ileride SignalR ile canlı gelecek) */
  async getSellerNotifications(): Promise<AppNotification[]> {
    if (!USE_MOCK) return (await axiosClient.get<AppNotification[]>('/seller/notifications')).data;
    return mockResponse(sellerNotifications);
  },

  async markAllRead(): Promise<void> {
    if (!USE_MOCK) await axiosClient.post('/seller/notifications/read-all');
    else await mockResponse(null);
  },

  /** Müşteri bildirim tercihleri */
  async getPreferences(): Promise<NotificationPreferences> {
    if (!USE_MOCK) return (await axiosClient.get<NotificationPreferences>('/users/me/notification-preferences')).data;
    return mockResponse(notificationPreferences);
  },

  async updatePreferences(prefs: NotificationPreferences): Promise<void> {
    if (!USE_MOCK) await axiosClient.put('/users/me/notification-preferences', prefs);
    else await mockResponse(null);
  },
};
