"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

const nav = [
  { href: "/advisor/dashboard", label: "Dashboard" },
  { href: "/advisor/bookings", label: "Bookings" },
  { href: "/advisor/chat", label: "Live chat" },
  { href: "/advisor/sessions", label: "History" },
];

export function AdvisorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const signedIn = Boolean(user?.role === "astrologer" && pathname !== "/advisor/login");

  useEffect(() => {
    if (!signedIn) return;
    const beat = () => {
      void apiClient.post("/api/v1/advisor/presence").catch(() => undefined);
    };
    beat();
    const timer = window.setInterval(beat, 25000);
    const onHide = () => {
      const token = window.localStorage.getItem("accessToken");
      if (!token) return;
      void fetch("/api/v1/advisor/presence/offline", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        keepalive: true,
      });
    };
    window.addEventListener("pagehide", onHide);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", onHide);
    };
  }, [signedIn]);

  if (pathname === "/advisor/login") {
    return <>{children}</>;
  }

  function signOut() {
    void apiClient
      .post("/api/v1/advisor/presence/offline")
      .catch(() => undefined)
      .finally(() => {
        clearSession();
        router.push("/advisor/login");
      });
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <header className="border-b border-black/[0.06] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#86868b]">Advisor workspace</p>
            <p className="text-[17px] font-semibold text-[#1d1d1f]">{user?.full_name ?? "Advisor"}</p>
            <p className="mt-0.5 text-[12px] font-medium text-emerald-700">Online</p>
          </div>
          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-[14px] font-medium ${
                    active ? "bg-[#1d1d1f] text-white" : "text-[#1d1d1f] hover:bg-black/[0.05]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={signOut}
            className="rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            Sign out
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-black/[0.06] px-5 py-2 sm:hidden">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-3 py-2 text-[13px] font-medium ${
                pathname === item.href ? "bg-[#1d1d1f] text-white" : "text-[#6e6e73]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">{children}</div>
    </div>
  );
}
