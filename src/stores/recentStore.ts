import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface RecentlyViewedState {
  serviceIds: string[];
  add: (serviceId: string) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      serviceIds: [],
      add: (serviceId) =>
        set((state) => ({
          serviceIds: [serviceId, ...state.serviceIds.filter((id) => id !== serviceId)].slice(0, 8),
        })),
      clear: () => set({ serviceIds: [] }),
    }),
    {
      name: "worksaathi_recently_viewed",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ serviceIds: state.serviceIds }),
    },
  ),
);
