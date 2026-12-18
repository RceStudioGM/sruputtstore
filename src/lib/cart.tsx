"use client";

// Keranjang sisi klien (disimpan di localStorage browser).
// Hanya menyimpan product_id + quantity; harga final tetap dihitung database saat pesanan dikonfirmasi.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartLine } from "@/lib/types";

const STORAGE_KEY = "sruputt-cart-v1";
const MAX_QTY = 99;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  quantityOf: (productId: string) => number;
  add: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  extraShotQtyOf: (productId: string) => number;
  changeExtraShotQty: (productId: string, delta: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];

    return data
      .filter(
        (l): l is CartLine =>
          !!l &&
          typeof l.product_id === "string" &&
          Number.isInteger(l.quantity) &&
          l.quantity > 0,
      )
      .map((l) => ({
        product_id: l.product_id,
        quantity: Math.min(l.quantity, MAX_QTY),
        extra_shot_qty: Number.isInteger(l.extra_shot_qty)
          ? Math.max(0, Math.min(10, l.extra_shot_qty ?? 0))
          : 0,
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* penyimpanan penuh / diblokir: keranjang tetap jalan di memori */
    }
  }, [lines, ready]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readStorage());
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((prev) => {
      const next = Math.min(Math.floor(quantity), MAX_QTY);

      if (next <= 0) {
        return prev.filter((l) => l.product_id !== productId);
      }

      const exists = prev.some((l) => l.product_id === productId);

      return exists
        ? prev.map((l) =>
            l.product_id === productId ? { ...l, quantity: next } : l,
          )
        : [...prev, { product_id: productId, quantity: next, extra_shot_qty: 0 }];
    });
  }, []);

  const changeExtraShotQty = useCallback((productId: string, delta: number) => {
    setLines((current) => {
      const existing = current.find((line) => line.product_id === productId);

      if (!existing) {
        return delta > 0
          ? [...current, {
              product_id: productId,
              quantity: 1,
              extra_shot_qty: Math.min(10, Math.floor(delta)),
            }]
          : current;
      }

      const currentQty = existing.extra_shot_qty ?? 0;
      const nextQty = Math.max(0, Math.min(10, currentQty + Math.floor(delta)));

      return current.map((line) =>
        line.product_id === productId
          ? { ...line, extra_shot_qty: nextQty }
          : line
      );
    });
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const quantityOf = (id: string) =>
      lines.find((l) => l.product_id === id)?.quantity ?? 0;
    const extraShotQtyOf = (id: string) =>
      lines.find((l) => l.product_id === id)?.extra_shot_qty ?? 0;

    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      ready,
      quantityOf,
      extraShotQtyOf,
      add: (id) => setQuantity(id, quantityOf(id) + 1),
      setQuantity,
      changeExtraShotQty,
      remove: (id) => setQuantity(id, 0),
      clear: () => setLines([]),
    };
  }, [lines, ready, setQuantity, changeExtraShotQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error("useCart harus dipakai di dalam <CartProvider>.");
  }

  return ctx;
}
