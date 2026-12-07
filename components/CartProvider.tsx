"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "../utils/client";

export interface CartPhone {
  id: number;
  name: string;
  brand: string;
  price: number;
  image_url: string | null;
  stock: number | null;
}

export interface CartItem {
  phoneId: number;
  quantity: number;
  phone: CartPhone;
}

export interface CheckoutReceipt {
  success: true;
  demo: true;
  reference: string;
  itemCount: number;
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  loading: boolean;
  error: string;
  isAuthenticated: boolean | null;
  refreshCart: () => Promise<void>;
  addItem: (phoneId: number) => Promise<void>;
  updateQuantity: (phoneId: number, quantity: number) => Promise<void>;
  removeItem: (phoneId: number) => Promise<void>;
  checkout: () => Promise<CheckoutReceipt>;
}

const CartContext = createContext<CartContextValue | null>(null);

async function getErrorMessage(response: Response, fallback: string) {
  try {
    const data: { error?: string } = await response.json();
    if (data.error) return data.error;
  } catch {
    return fallback;
  }

  return fallback;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [supabase] = useState(() => createClient());

  const refreshCart = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/cart", { cache: "no-store" });

      if (response.status === 401) {
        setItems([]);
        setIsAuthenticated(false);
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Failed to load cart."));
      }

      const data: { items?: CartItem[] } = await response.json();
      if (!Array.isArray(data.items)) {
        throw new Error("Invalid cart data returned by the API.");
      }

      setItems(data.items);
      setIsAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        void refreshCart();
      } else {
        setItems([]);
        setIsAuthenticated(false);
        setError("");
        setLoading(false);
      }
    });

    const initialLoad = window.setTimeout(() => {
      void refreshCart();
    }, 0);

    return () => {
      window.clearTimeout(initialLoad);
      subscription.unsubscribe();
    };
  }, [refreshCart, supabase]);

  const addItem = useCallback(
    async (phoneId: number) => {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneId }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Failed to add phone to your cart."),
        );
      }

      await refreshCart();
    },
    [refreshCart],
  );

  const updateQuantity = useCallback(
    async (phoneId: number, quantity: number) => {
      const response = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneId, quantity }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Failed to update your cart."),
        );
      }

      await refreshCart();
    },
    [refreshCart],
  );

  const removeItem = useCallback(
    async (phoneId: number) => {
      const response = await fetch(`/api/cart?phoneId=${phoneId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Failed to remove phone from cart."),
        );
      }

      await refreshCart();
    },
    [refreshCart],
  );

  const checkout = useCallback(async () => {
    const response = await fetch("/api/cart/checkout", { method: "POST" });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to complete demo checkout."),
      );
    }

    const receipt: CheckoutReceipt = await response.json();
    await refreshCart();
    return receipt;
  }, [refreshCart]);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      loading,
      error,
      isAuthenticated,
      refreshCart,
      addItem,
      updateQuantity,
      removeItem,
      checkout,
    }),
    [
      items,
      loading,
      error,
      isAuthenticated,
      refreshCart,
      addItem,
      updateQuantity,
      removeItem,
      checkout,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
