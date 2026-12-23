import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';
import { notificationPreferences, sellerNotifications } from '../../data/mockData';
import type { AppNotification, NotificationPreferences, Paged, SellerListQuery } from '../../types';
import { mockPage } from '../mockPaging';

export const notificationService = {
  /** Satıcı paneli bildirimleri (ileride SignalR ile canlı gelecek) */
  /** Satıcı paneli bildirimleri (sayfalı); counts: Tümü / Okunmamış */
  async getSellerNotifications(query: Omit<SellerListQuery, 'search'> & { unread?: boolean } = {}): Promise<Paged<AppNotification>> {
    if (!USE_MOCK) return (await axiosClient.get<Paged<AppNotification>>('/seller/notifications', { params: query })).data;
    const page = await mockPage(sellerNotifications, { ...query, match: query.unread ? (n) => !n.read : undefined });
    return { ...page, counts: { Tümü: sellerNotifications.length, Okunmamış: sellerNotifications.filter((n) => !n.read).length } };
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
