"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { usePartnerAuthStore } from "@/store/usePartnerAuthStore";

export function PartnerAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const accessToken = usePartnerAuthStore((s) => s.accessToken);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = accessToken ?? (typeof window !== "undefined" ? window.localStorage.getItem("partnerAccessToken") : null);
    if (!token) {
      router.replace("/partners/login");
      return;
    }
    setReady(true);
  }, [accessToken, router]);

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#6e6e73]">
        Loading partner portal…
      </div>
    );
  }

  return <>{children}</>;
}
