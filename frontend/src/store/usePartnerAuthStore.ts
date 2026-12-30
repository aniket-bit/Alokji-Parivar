import { create } from "zustand";
import { persist } from "zustand/middleware";

type PartnerUser = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
};

type PartnerAuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: PartnerUser | null;
  setSession: (payload: { accessToken: string; refreshToken: string; user: PartnerUser }) => void;
  clearSession: () => void;
};

export const usePartnerAuthStore = create<PartnerAuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setSession: ({ accessToken, refreshToken, user }) => {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("partnerAccessToken", accessToken);
          window.localStorage.setItem("partnerRefreshToken", refreshToken);
        }
        set({ accessToken, refreshToken, user });
      },
      clearSession: () => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("partnerAccessToken");
          window.localStorage.removeItem("partnerRefreshToken");
        }
        set({ accessToken: null, refreshToken: null, user: null });
      },
    }),
    { name: "partner-auth" },
  ),
);
