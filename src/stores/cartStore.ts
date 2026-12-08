import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem } from "@/types";
import { STORAGE_KEYS } from "@/lib/storage";

interface CartState {
  items: CartItem[];
  addItem: (serviceId: string, quantity?: number) => void;
  removeItem: (serviceId: string) => void;
  increment: (serviceId: string) => void;
  decrement: (serviceId: string) => void;
  setQuantity: (serviceId: string, quantity: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (serviceId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.serviceId === serviceId);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.serviceId === serviceId ? { ...item, quantity: item.quantity + quantity } : item,
              ),
            };
          }
          return { items: [...state.items, { serviceId, quantity }] };
        }),
      removeItem: (serviceId) =>
        set((state) => ({ items: state.items.filter((item) => item.serviceId !== serviceId) })),
      increment: (serviceId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.serviceId === serviceId ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        })),
      decrement: (serviceId) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.serviceId === serviceId ? { ...item, quantity: item.quantity - 1 } : item,
            )
            .filter((item) => item.quantity > 0),
        })),
      setQuantity: (serviceId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.serviceId !== serviceId)
              : state.items.map((item) => (item.serviceId === serviceId ? { ...item, quantity } : item)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: STORAGE_KEYS.cart,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const useCartCount = () => useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
