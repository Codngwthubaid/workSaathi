import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/storage";

interface FavouriteState {
  serviceIds: string[];
  toggle: (serviceId: string) => boolean;
  remove: (serviceId: string) => void;
  clear: () => void;
  isFavourite: (serviceId: string) => boolean;
}

export const useFavouriteStore = create<FavouriteState>()(
  persist(
    (set, get) => ({
      serviceIds: [],
      toggle: (serviceId) => {
        const exists = get().serviceIds.includes(serviceId);
        set((state) => ({
          serviceIds: exists
            ? state.serviceIds.filter((id) => id !== serviceId)
            : [serviceId, ...state.serviceIds],
        }));
        return !exists;
      },
      remove: (serviceId) =>
        set((state) => ({ serviceIds: state.serviceIds.filter((id) => id !== serviceId) })),
      clear: () => set({ serviceIds: [] }),
      isFavourite: (serviceId) => get().serviceIds.includes(serviceId),
    }),
    {
      name: STORAGE_KEYS.favourites,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ serviceIds: state.serviceIds }),
    },
  ),
);
