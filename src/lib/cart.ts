"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** A snapshot of the product at the time it was added. Prices are re-checked on the server at checkout. */
export type CartProduct = { id: string; name: string; price: number; image: string; color: string };
export type CartItem = CartProduct & { size: string; qty: number };

type CartState = {
  items: CartItem[];
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (p: CartProduct, size?: string) => void;
  remove: (id: string, size: string) => void;
  setQty: (id: string, size: string, qty: number) => void;
  clear: () => void;
};

const same = (i: CartItem, id: string, size: string) => i.id === id && i.size === size;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (p, size = "M") =>
        set((s) => {
          const hit = s.items.find((i) => same(i, p.id, size));
          const snap: CartProduct = { id: p.id, name: p.name, price: p.price, image: p.image, color: p.color };
          return {
            open: true,
            items: hit
              ? s.items.map((i) => (i === hit ? { ...i, ...snap, qty: Math.min(10, i.qty + 1) } : i))
              : [...s.items, { ...snap, size, qty: 1 }],
          };
        }),
      remove: (id, size) => set((s) => ({ items: s.items.filter((i) => !same(i, id, size)) })),
      setQty: (id, size, qty) =>
        set((s) => ({
          items: qty <= 0
            ? s.items.filter((i) => !same(i, id, size))
            : s.items.map((i) => (same(i, id, size) ? { ...i, qty: Math.min(10, qty) } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "nm-cart",
      version: 2,
      // older carts held only ids; start fresh rather than guess prices
      migrate: () => ({ items: [] }),
      partialize: (s) => ({ items: s.items }),
    }
  )
);

export const cartCount = (items: CartItem[]) => items.reduce((a, i) => a + i.qty, 0);
export const cartTotal = (items: CartItem[]) => items.reduce((a, i) => a + i.price * i.qty, 0);
