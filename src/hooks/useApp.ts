import { useDataStore } from "@/stores/dataStore";
import { useAuthStore } from "@/stores/authStore";
import { useTranslation } from "@/constants/translations";
import { useSettingsStore } from "@/stores/settingsStore";

export const useLanguage = () => useSettingsStore((state) => state.language);
export const useTranslate = () => {
  const language = useLanguage();
  return useTranslation(language);
};

export const useCurrentUserSafe = () => {
  const session = useAuthStore((state) => state.session);
  const users = useDataStore((state) => state.users);
  return session ? users.find((user) => user.id === session.userId) ?? null : null;
};

export const useUserNotifications = () => {
  const user = useCurrentUserSafe();
  const notifications = useDataStore((state) => state.notifications);
  return notifications
    .filter((notification) => notification.userId === user?.id || notification.userId === null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
