import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'react-toastify';
import type { CartItem, Product } from '../types';

const CART_KEY = 'aldinaldin_cart';
const FAV_KEY = 'aldinaldin_favorites';

/** ₺500 üzeri ücretsiz kargo */
export const FREE_SHIPPING_LIMIT = 500;
export const STANDARD_SHIPPING_FEE = 49;

interface ShopContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  shippingFee: number;
  addToCart: (product: Product, quantity?: number, color?: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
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

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = usePersistentState<CartItem[]>(CART_KEY, []);
  const [favorites, setFavorites] = usePersistentState<Product[]>(FAV_KEY, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, color?: string) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [...prev, { product, quantity, color: color ?? product.colors?.[0]?.name }];
      });
      toast.success('Ürün sepete eklendi');
    },
    [setCart],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) =>
      setCart((prev) => prev.map((i) => (i.product.id === productId ? { ...i, quantity: Math.max(1, quantity) } : i))),
    [setCart],
  );

  const removeFromCart = useCallback(
    (productId: string) => setCart((prev) => prev.filter((i) => i.product.id !== productId)),
    [setCart],
  );

  const clearCart = useCallback(() => setCart([]), [setCart]);

  const isFavorite = useCallback((id: string) => favorites.some((p) => p.id === id), [favorites]);

  const toggleFavorite = useCallback(
    (product: Product) =>
      setFavorites((prev) =>
        prev.some((p) => p.id === product.id) ? prev.filter((p) => p.id !== product.id) : [...prev, product],
      ),
    [setFavorites],
  );

  const value = useMemo<ShopContextValue>(() => {
    const cartTotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    return {
      cart,
      cartCount: cart.reduce((sum, i) => sum + i.quantity, 0),
      cartTotal,
      shippingFee: cartTotal === 0 || cartTotal >= FREE_SHIPPING_LIMIT ? 0 : STANDARD_SHIPPING_FEE,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      favorites,
      isFavorite,
      toggleFavorite,
    };
  }, [cart, favorites, addToCart, updateQuantity, removeFromCart, clearCart, isFavorite, toggleFavorite]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop, ShopProvider içinde kullanılmalı');
  return ctx;
}
