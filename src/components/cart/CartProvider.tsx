"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  readonly variantId: string;
  readonly productSlug: string;
  readonly productNameAr: string;
  readonly brandNameAr: string;
  readonly variantLabelAr: string;
  readonly sku: string;
  readonly unitPriceSar: number;
  readonly quantity: number;
  readonly imageUrl: string | null;
}

interface CartContextValue {
  readonly items: readonly CartItem[];
  readonly totalItems: number;
  readonly subtotalSar: number;
  readonly isHydrated: boolean;
  readonly addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  readonly updateQuantity: (variantId: string, quantity: number) => void;
  readonly removeItem: (variantId: string) => void;
  readonly clearCart: () => void;
}

const STORAGE_KEY = "athar_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<readonly CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setItems(parsed as readonly CartItem[]);
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, isHydrated]);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalSar = items.reduce(
      (sum, item) => sum + item.unitPriceSar * item.quantity,
      0,
    );

    return {
      items,
      totalItems,
      subtotalSar,
      isHydrated,
      addItem(newItem, qty = 1) {
        setItems((prev) => {
          const existing = prev.find((i) => i.variantId === newItem.variantId);
          if (existing) {
            return prev.map((i) =>
              i.variantId === newItem.variantId
                ? { ...i, quantity: Math.min(20, i.quantity + qty) }
                : i,
            );
          }
          return [...prev, { ...newItem, quantity: Math.max(1, Math.min(20, qty)) }];
        });
      },
      updateQuantity(variantId, quantity) {
        if (quantity <= 0) {
          setItems((prev) => prev.filter((i) => i.variantId !== variantId));
          return;
        }
        setItems((prev) =>
          prev.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(20, Math.floor(quantity)) }
              : i,
          ),
        );
      },
      removeItem(variantId) {
        setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      },
      clearCart() {
        setItems([]);
      },
    };
  }, [items, isHydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}