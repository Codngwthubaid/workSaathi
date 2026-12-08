import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthSession, User } from "@/types";
import { hashPassword } from "@/lib/utils";
import { readCollection, STORAGE_KEYS } from "@/lib/storage";
import { useDataStore } from "@/stores/dataStore";

interface LoginResult {
  success: boolean;
  message: string;
  user?: User;
}

interface AuthState {
  session: AuthSession | null;
  setSession: (session: AuthSession | null) => void;
  login: (identifier: string, password: string) => LoginResult;
  logout: () => void;
}

const normalizePhone = (phone: string) => phone.replace(/\D/g, "").slice(-10);

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      login: (identifier, password) => {
        const users = readCollection<User>("users", []);
        const needle = identifier.trim().toLowerCase();
        const phoneNeedle = normalizePhone(identifier);
        const user = users.find(
          (candidate) =>
            candidate.email.toLowerCase() === needle ||
            (phoneNeedle.length === 10 && normalizePhone(candidate.phone) === phoneNeedle),
        );
        if (!user) {
          return { success: false, message: "No account found with that email or mobile number." };
        }
        if (user.passwordHash !== hashPassword(password)) {
          return { success: false, message: "Incorrect password. Please try again." };
        }
        const session: AuthSession = { userId: user.id, loggedInAt: new Date().toISOString() };
        set({ session });
        return { success: true, message: `Welcome back, ${user.fullName.split(" ")[0]}!`, user };
      },
      logout: () => set({ session: null }),
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ session: state.session }),
    },
  ),
);

export const useCurrentUser = () => {
  const session = useAuthStore((state) => state.session);
  const users = useDataStore((state) => state.users);
  return session ? users.find((user) => user.id === session.userId) ?? null : null;
};

export const isAdmin = (user: User | null) => user?.role === "admin";
export const isShopOwner = (user: User | null) => user?.role === "shop_owner";
export const isCustomer = (user: User | null) => user?.role === "customer";
