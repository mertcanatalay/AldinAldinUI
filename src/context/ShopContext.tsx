import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'react-toastify';
import type { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { useRealtimeEvent } from './RealtimeContext';
import { USE_MOCK } from '../api/axiosClient';
import { cartService, type ServerCart } from '../api/services/cartService';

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
  addToCart: (product: Product, quantity?: number, color?: string) => void;
  updateQuantity: (productId: string, quantity: number, color?: string) => void;
  removeFromCart: (productId: string, color?: string) => void;
  /** Sipariş sonrası: sunucu sepetini API zaten boşaltır, burada yalnızca yeniden yüklenir */
  clearCart: () => void;
  favorites: Product[];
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

const sameLine = (i: CartItem, productId: string, color?: string) => i.product.id === productId && (i.color ?? '') === (color ?? '');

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
  const [favorites, setFavorites] = usePersistentState<Product[]>(FAV_KEY, []);

  // girişte: misafir sepeti varsa sunucuya birleştir, yoksa sunucu sepetini yükle
  useEffect(() => {
    if (!isServer || !user) return;
    let active = true;
    const pending = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
    const request = pending.length
      ? cartService.merge(pending.map((i) => ({ productId: i.product.id, quantity: i.quantity, color: i.color })))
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
      if (isServer) return void runServer(() => cartService.add({ productId: product.id, quantity, color: c }), 'Ürün sepete eklendi');
      setLocalCart((prev) => {
        const existing = prev.find((i) => sameLine(i, product.id, c));
        if (existing) return prev.map((i) => (i === existing ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock || 99) } : i));
        return [...prev, { product, quantity, color: c }];
      });
      toast.success('Ürün sepete eklendi');
    },
    [isServer, runServer, setLocalCart],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, color?: string) => {
      const q = Math.max(1, quantity);
      if (isServer) return void runServer(() => cartService.update({ productId, quantity: q, color }));
      setLocalCart((prev) => prev.map((i) => (sameLine(i, productId, color) ? { ...i, quantity: q } : i)));
    },
    [isServer, runServer, setLocalCart],
  );

  const removeFromCart = useCallback(
    (productId: string, color?: string) => {
      if (isServer) return void runServer(() => cartService.remove(productId, color));
      setLocalCart((prev) => prev.filter((i) => !sameLine(i, productId, color)));
    },
    [isServer, runServer, setLocalCart],
  );

  const clearCart = useCallback(() => {
    if (isServer) return void runServer(() => cartService.get());
    setLocalCart([]);
  }, [isServer, runServer, setLocalCart]);

  const isFavorite = useCallback((id: string) => favorites.some((p) => p.id === id), [favorites]);

  const toggleFavorite = useCallback(
    (product: Product) =>
      setFavorites((prev) =>
        prev.some((p) => p.id === product.id) ? prev.filter((p) => p.id !== product.id) : [...prev, product],
      ),
    [setFavorites],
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
      isFavorite,
      toggleFavorite,
    };
  }, [isServer, serverCart, localCart, favorites, addToCart, updateQuantity, removeFromCart, clearCart, isFavorite, toggleFavorite]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop, ShopProvider içinde kullanılmalı');
  return ctx;
}
