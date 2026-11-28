import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getEffectivePrice } from "@shared/schemas";
import type { ProductDTO } from "../lib/api";

export interface CartLine {
  productId: number;
  slug: string;
  name: string;
  imageUrl: string;
  finishName: string;
  finishHex: string;
  unitPrice: number;
  regularPrice: number;
  stock: number;
  quantity: number;
}

interface ToastItem {
  id: number;
  message: string;
  variant: "success" | "error" | "info";
}

interface StoreContextValue {
  cartLines: CartLine[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: ProductDTO, finishName?: string, quantity?: number) => void;
  updateQuantity: (productId: number, finishName: string, quantity: number) => void;
  removeFromCart: (productId: number, finishName: string) => void;
  clearCart: () => void;
  toasts: ToastItem[];
  notify: (message: string, variant?: ToastItem["variant"]) => void;
  dismissToast: (id: number) => void;
}

const CART_STORAGE_KEY = "ethno_woodwares_cart_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartLines, setCartLines] = useState<CartLine[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartLines));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartLines]);

  const notify = (message: string, variant: ToastItem["variant"] = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToCart = (product: ProductDTO, finishName?: string, quantity = 1) => {
    if (product.stock <= 0) {
      notify(`"${product.name}" is currently out of stock.`, "error");
      return;
    }

    const chosenFinish =
      product.finishes.find((f) => f.name === finishName) ??
      product.finishes[0] ?? { name: "Natural Wood", hex: "#6f4e37" };

    const safeQty = Math.max(1, Math.min(quantity, product.stock));
    const unitPrice = getEffectivePrice(product);

    setCartLines((prev) => {
      const idx = prev.findIndex(
        (line) =>
          line.productId === product.id && line.finishName === chosenFinish.name
      );
      if (idx >= 0) {
        const next = [...prev];
        const mergedQty = Math.min(product.stock, next[idx].quantity + safeQty);
        next[idx] = {
          ...next[idx],
          unitPrice,
          regularPrice: product.price,
          stock: product.stock,
          quantity: mergedQty,
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          imageUrl: product.imageUrl,
          finishName: chosenFinish.name,
          finishHex: chosenFinish.hex,
          unitPrice,
          regularPrice: product.price,
          stock: product.stock,
          quantity: safeQty,
        },
      ];
    });

    notify(`Added ${product.name} (${chosenFinish.name}) to bag`);
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: number, finishName: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, finishName);
      return;
    }
    setCartLines((prev) =>
      prev.map((line) =>
        line.productId === productId && line.finishName === finishName
          ? { ...line, quantity: Math.min(line.stock, quantity) }
          : line
      )
    );
  };

  const removeFromCart = (productId: number, finishName: string) => {
    setCartLines((prev) =>
      prev.filter(
        (line) => !(line.productId === productId && line.finishName === finishName)
      )
    );
  };

  const clearCart = () => setCartLines([]);

  const summary = useMemo(() => {
    const itemCount = cartLines.reduce((acc, l) => acc + l.quantity, 0);
    const subtotal = cartLines.reduce((acc, l) => acc + l.unitPrice * l.quantity, 0);
    const shippingFee = subtotal === 0 || subtotal >= 25000 ? 0 : 1500;
    const total = subtotal + shippingFee;
    return { itemCount, subtotal, shippingFee, total };
  }, [cartLines]);

  return (
    <StoreContext.Provider
      value={{
        cartLines,
        ...summary,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
