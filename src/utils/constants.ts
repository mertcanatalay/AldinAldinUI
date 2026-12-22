import type { Category, OrderStatus, ReturnReason, ReturnStatus } from '../types';

export const CATEGORIES: Category[] = ['Elektronik', 'Ev & Yaşam', 'Giyim', 'Aksesuar'];

export const ORDER_STATUSES: OrderStatus[] = ['Hazırlanıyor', 'Kargoda', 'Teslim Edildi', 'İptal'];

export const CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];

export const RETURN_REASONS: ReturnReason[] = ['Hasarlı ürün', 'Yanlış ürün', 'Beklentimi karşılamadı', 'Beden / renk uymadı', 'Diğer'];

export const RETURN_STATUSES: ReturnStatus[] = ['Talep Alındı', 'Onaylandı', 'Reddedildi', 'İade Edildi'];
