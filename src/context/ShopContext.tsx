import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'react-toastify';
import type { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { useRealtimeEvent } from './RealtimeContext';
import { USE_MOCK } from '../api/axiosClient';
import { cartService, type ServerCart } from '../api/services/cartService';
import { favoriteService } from '../api/services/favoriteService';
import { listingIdOf } from '../utils/offers';

const CART_KEY = 'aldinaldin_cart';
const FAV_KEY = 'aldinaldin_favorites';

/** API ShippingRules ile aynı: ₺500 üzeri ya da tüm ürünler ücretsiz kargolu ise standart kargo bedava */
export const FREE_SHIPPING_LIMIT = 500;
export const STANDARD_SHIPPING_FEE = 49.9;
export const SAME_DAY_SHIPPING_FEE = 99.9;

interface ShopContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  shippingFee: number;
  /** Sepet sunucuda (giriş yapmış alıcı) mı tutuluyor */
  serverCart: boolean;
  /** product: sepete eklenecek satıcı teklifiyle birlikte (product.listingId) */
  addToCart: (product: Product, quantity?: number, color?: string) => void;
  /** listingId: sepet satırının satıcı teklifi (bkz. listingIdOf) */
  updateQuantity: (listingId: string, quantity: number, color?: string) => void;
  removeFromCart: (listingId: string, color?: string) => void;
  /** Sipariş sonrası: sunucu sepetini API zaten boşaltır, burada yalnızca yeniden yüklenir */
  clearCart: () => void;
  /** Misafir favorileri (tarayıcıda). Giriş yapmış alıcıda boştur: liste sunucudan sayfalı gelir (favoriteService.getPage) */
  favorites: Product[];
  /** Favoriler sunucuda (giriş yapmış alıcı) mı */
  serverFavorites: boolean;
  /** Favori ürün sayısı (misafir + hesap) */
  favoriteCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

function usePersistentState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);
  return [state, setState] as const;
}

// aynı ürün farklı satıcılardan ayrı satırlardır: satır = teklif + renk
const sameLine = (i: CartItem, listingId: string, color?: string) => listingIdOf(i.product) === listingId && (i.color ?? '') === (color ?? '');

const totalsOf = (cart: CartItem[]) => {
  const subTotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const allFree = cart.length > 0 && cart.every((i) => i.product.freeShipping);
  const fee = cart.length === 0 || allFree || subTotal >= FREE_SHIPPING_LIMIT ? 0 : STANDARD_SHIPPING_FEE;
  return { subTotal, fee, count: cart.reduce((sum, i) => sum + i.quantity, 0) };
};

export function ShopProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  // alıcı girişliyse sepet Redis'te (web + mobil ortak), misafirde tarayıcıda
  const isServer = !USE_MOCK && user?.role === 'buyer';
  const [localCart, setLocalCart] = usePersistentState<CartItem[]>(CART_KEY, []);
  const [remote, setRemote] = useState<{ userId: string; cart: ServerCart } | null>(null);
  // favoriler: alıcı girişliyse hesapta (web + mobil ortak), misafirde tarayıcıda
  const [localFavs, setLocalFavs] = usePersistentState<Product[]>(FAV_KEY, []);
  // hesapta yalnızca Id'ler tutulur (kalp ikonları için); favoriler sayfası sunucudan sayfalı okur
  const [remoteFavs, setRemoteFavs] = useState<{ userId: string; ids: string[] } | null>(null);

  // girişte: tarayıcıdaki favoriler hesaba aktarılır, yoksa hesaptaki liste yüklenir
  useEffect(() => {
    if (!isServer || !user) return;
    let active = true;
    const pending = JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as Product[];
    const request = pending.length ? favoriteService.merge(pending.map((p) => p.id)) : favoriteService.getIds();
    request
      .then((ids) => {
        if (!active) return;
        if (pending.length) setLocalFavs([]);
        setRemoteFavs({ userId: user.id, ids });
      })
      .catch(() => undefined);   // hata mesajını axios interceptor'ı gösterir
    return () => {
      active = false;
    };
  }, [isServer, user, setLocalFavs]);

  const favoriteIds = isServer ? (remoteFavs?.userId === user?.id ? remoteFavs!.ids : []) : localFavs.map((p) => p.id);
  const favorites = isServer ? [] : localFavs;

  // girişte: misafir sepeti varsa sunucuya birleştir, yoksa sunucu sepetini yükle
  useEffect(() => {
    if (!isServer || !user) return;
    let active = true;
    const pending = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
    const request = pending.length
      ? cartService.merge(pending.map((i) => ({ listingId: listingIdOf(i.product), quantity: i.quantity, color: i.color })))
      : cartService.get();
    request
      .then((cart) => {
        if (!active) return;
        if (pending.length) setLocalCart([]);
        setRemote({ userId: user.id, cart });
      })
      .catch(() => undefined);   // hata mesajını axios interceptor'ı gösterir
    return () => {
      active = false;
    };
  }, [isServer, user, setLocalCart]);

  // sepet başka sekmede / mobilde değişti: güncel hali sunucudan anlık gelir
  const onCartChanged = useCallback((cart: ServerCart) => {
    if (user && isServer) setRemote({ userId: user.id, cart });
  }, [user, isServer]);
  useRealtimeEvent('cartChanged', onCartChanged);

  // çıkış yapınca / başka kullanıcı girince eski sunucu sepeti gösterilmez
  const serverCart = isServer && remote?.userId === user?.id ? remote!.cart : null;

  const runServer = useCallback(
    async (action: () => Promise<ServerCart>, success?: string) => {
      if (!user) return;
      try {
        const cart = await action();
        setRemote({ userId: user.id, cart });
        if (success) toast.success(success);
      } catch {
        // hata mesajını axios interceptor'ı gösterir
      }
    },
    [user],
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, color?: string) => {
      const c = color ?? product.colors?.[0]?.name;
      const listingId = listingIdOf(product);
      if (isServer) return void runServer(() => cartService.add({ listingId, quantity, color: c }), 'Ürün sepete eklendi');
      setLocalCart((prev) => {
        const existing = prev.find((i) => sameLine(i, listingId, c));
        if (existing) return prev.map((i) => (i === existing ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock || 99) } : i));
        return [...prev, { product, quantity, color: c }];
      });
      toast.success('Ürün sepete eklendi');
    },
    [isServer, runServer, setLocalCart],
  );

  const updateQuantity = useCallback(
    (listingId: string, quantity: number, color?: string) => {
      const q = Math.max(1, quantity);
      if (isServer) return void runServer(() => cartService.update({ listingId, quantity: q, color }));
      setLocalCart((prev) => prev.map((i) => (sameLine(i, listingId, color) ? { ...i, quantity: q } : i)));
    },
    [isServer, runServer, setLocalCart],
  );

  const removeFromCart = useCallback(
    (listingId: string, color?: string) => {
      if (isServer) return void runServer(() => cartService.remove(listingId, color));
      setLocalCart((prev) => prev.filter((i) => !sameLine(i, listingId, color)));
    },
    [isServer, runServer, setLocalCart],
  );

  const clearCart = useCallback(() => {
    if (isServer) return void runServer(() => cartService.get());
    setLocalCart([]);
  }, [isServer, runServer, setLocalCart]);

  const isFavorite = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);

  const toggleFavorite = useCallback(
    (product: Product) => {
      const toggle = (prev: Product[]) =>
        prev.some((p) => p.id === product.id) ? prev.filter((p) => p.id !== product.id) : [product, ...prev];
      if (!isServer || !user) return setLocalFavs(toggle);

      // anında göster, API başarısız olursa geri al
      const wasFav = favoriteIds.includes(product.id);
      const before = favoriteIds;
      setRemoteFavs({ userId: user.id, ids: wasFav ? before.filter((x) => x !== product.id) : [product.id, ...before] });
      (wasFav ? favoriteService.remove(product.id) : favoriteService.add(product.id)).catch(() =>
        setRemoteFavs({ userId: user.id, ids: before }),
      );
    },
    [isServer, user, favoriteIds, setLocalFavs],
  );

  const value = useMemo<ShopContextValue>(() => {
    const cart = isServer ? (serverCart?.items ?? []) : localCart;
    const local = totalsOf(cart);
    return {
      cart,
      cartCount: serverCart?.count ?? local.count,
      cartTotal: serverCart?.subTotal ?? local.subTotal,
      shippingFee: serverCart?.standardShippingFee ?? local.fee,
      serverCart: isServer,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      favorites,
      serverFavorites: isServer,
      favoriteCount: favoriteIds.length,
      isFavorite,
      toggleFavorite,
    };
  }, [isServer, serverCart, localCart, favorites, favoriteIds.length, addToCart, updateQuantity, removeFromCart, clearCart, isFavorite, toggleFavorite]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop, ShopProvider içinde kullanılmalı');
  return ctx;
}
