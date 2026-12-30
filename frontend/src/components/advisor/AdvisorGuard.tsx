"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

export function AdvisorGuard({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const hydrate = useAuthStore((s) => s.hydrateFromStorage);
  const router = useRouter();
  const pathname = usePathname();
  const isLogin = pathname === "/advisor/login";

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isLogin) {
      if (user?.role === "astrologer") router.replace("/advisor/dashboard");
      return;
    }
    if (!user) {
      router.replace("/advisor/login");
      return;
    }
    if (user.role !== "astrologer") {
      router.replace("/");
    }
  }, [user, router, isLogin]);

  if (isLogin) return <>{children}</>;
  if (!user || user.role !== "astrologer") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[15px] text-[#6e6e73]">
        Loading your workspace…
      </div>
    );
  }

  return <>{children}</>;
}
