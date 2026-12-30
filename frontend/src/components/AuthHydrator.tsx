"use client";

import { useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthHydrator({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((s) => s.hydrateFromStorage);
  const clearSession = useAuthStore((s) => s.clearSession);

  useEffect(() => {
    hydrate();
    const token = typeof window !== "undefined" ? window.localStorage.getItem("accessToken") : null;
    if (!token) return;
    apiClient.get("/api/v1/auth/me").catch(() => {
      clearSession();
    });
  }, [hydrate, clearSession]);

  useEffect(() => {
    const onExpired = () => clearSession();
    window.addEventListener("auth:session-expired", onExpired);
    return () => window.removeEventListener("auth:session-expired", onExpired);
  }, [clearSession]);

  return children;
}
