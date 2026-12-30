import { create } from "zustand";

type AuthUser = {
  id: string;
  email: string;
  role: string;
  full_name?: string | null;
  phone?: string | null;
  pending_referral_code?: string | null;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  setSession: (payload: { accessToken: string; refreshToken: string; user: AuthUser }) => void;
  updateTokens: (accessToken: string, refreshToken: string) => void;
  clearSession: () => void;
  hydrateFromStorage: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  setSession: ({ accessToken, refreshToken, user }) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("accessToken", accessToken);
      window.localStorage.setItem("refreshToken", refreshToken);
      window.localStorage.setItem("user", JSON.stringify(user));
    }
    set({ accessToken, refreshToken, user });
  },
  updateTokens: (accessToken, refreshToken) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("accessToken", accessToken);
      window.localStorage.setItem("refreshToken", refreshToken);
    }
    set({ accessToken, refreshToken });
  },
  clearSession: () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("accessToken");
      window.localStorage.removeItem("refreshToken");
      window.localStorage.removeItem("user");
    }
    set({ accessToken: null, refreshToken: null, user: null });
  },
  hydrateFromStorage: () => {
    if (typeof window === "undefined") return;
    const accessToken = window.localStorage.getItem("accessToken");
    const refreshToken = window.localStorage.getItem("refreshToken");
    const raw = window.localStorage.getItem("user");
    let user: AuthUser | null = null;
    if (raw) {
      try {
        user = JSON.parse(raw) as AuthUser;
      } catch {
        user = null;
      }
    }
    if (user && !accessToken && !refreshToken) {
      window.localStorage.removeItem("user");
      set({ accessToken: null, refreshToken: null, user: null });
      return;
    }
    set({ accessToken, refreshToken, user });
  },
}));
