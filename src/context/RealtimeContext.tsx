import { HubConnectionBuilder, LogLevel, type HubConnection } from '@microsoft/signalr';
import { useEffect, type ReactNode } from 'react';
import { toast } from 'react-toastify';
import { API_URL, TOKEN_KEY, USE_MOCK } from '../api/axiosClient';
import type { AppNotification } from '../types';
import type { ServerCart } from '../api/services/cartService';
import { useAuth } from './AuthContext';

/** API: AldinAldinAPI.SignalR — RealtimeEvents */
export interface RealtimeEvents {
  notification: AppNotification;
  orderUpdated: { orderNo: string; status: string };
  cartChanged: ServerCart;
}
type EventName = keyof RealtimeEvents;
type Handler<E extends EventName> = (payload: RealtimeEvents[E]) => void;

// bağlantı yeniden kurulsa da abonelikler kaybolmasın diye dinleyiciler bağlantıdan bağımsız tutulur
const listeners = new Map<EventName, Set<Handler<EventName>>>();
const EVENTS: EventName[] = ['notification', 'orderUpdated', 'cartChanged'];

const HUB_URL = `${API_URL.replace(/\/api\/?$/, '')}/hubs/app`;

/** Giriş yapan kullanıcı için SignalR bağlantısını açar/kapatır; bildirimleri toast olarak gösterir */
export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (!userId || USE_MOCK) return;
    const connection: HubConnection = new HubConnectionBuilder()
      // token axios interceptor'ı tarafından yenilendikçe localStorage'dan güncel hali okunur
      .withUrl(HUB_URL, { accessTokenFactory: () => localStorage.getItem(TOKEN_KEY) ?? '' })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    for (const event of EVENTS)
      connection.on(event, (payload: RealtimeEvents[typeof event]) => listeners.get(event)?.forEach((h) => h(payload)));

    // anlık bildirimler her sayfada toast olarak görünür
    connection.on('notification', (n: AppNotification) => toast.info(`${n.title} — ${n.message}`));

    // StrictMode'da efekt iki kez çalışır: kapatılan bağlantının başlatma hatası yok sayılır
    let stopped = false;
    connection.start().catch((e: unknown) => !stopped && console.warn('Anlık bildirim bağlantısı kurulamadı', e));
    return () => {
      stopped = true;
      void connection.stop();
    };
  }, [userId]);

  return children;
}

/** Bir anlık olaya abone olur; bileşen kaldırılınca abonelik biter */
// eslint-disable-next-line react-refresh/only-export-components
export function useRealtimeEvent<E extends EventName>(event: E, handler: Handler<E>) {
  useEffect(() => {
    const set = listeners.get(event) ?? new Set();
    listeners.set(event, set);
    const h = handler as Handler<EventName>;
    set.add(h);
    return () => {
      set.delete(h);
    };
  }, [event, handler]);
}
