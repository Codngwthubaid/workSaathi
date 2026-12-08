import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppSettings } from "@/types";
import { defaultSettings, STORAGE_KEYS } from "@/lib/storage";

interface SettingsState extends AppSettings {
  setLanguage: (language: AppSettings["language"]) => void;
  toggleLanguage: () => void;
  setPreference: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  dismissDemoNotice: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setLanguage: (language) => set({ language }),
      toggleLanguage: () => set((state) => ({ language: state.language === "en" ? "hi" : "en" })),
      setPreference: (key, value) => set({ [key]: value } as Partial<SettingsState>),
      dismissDemoNotice: () => set({ demoNoticeDismissed: true }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        notificationSound: state.notificationSound,
        compactMode: state.compactMode,
        demoNoticeDismissed: state.demoNoticeDismissed,
      }),
    },
  ),
);

export const useLanguage = () => useSettingsStore((state) => state.language);
