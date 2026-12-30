"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { partnerApi } from "@/lib/partnerApiClient";
import { usePartnerAuthStore } from "@/store/usePartnerAuthStore";

type MeSummary = {
  user: { full_name: string | null; email: string; avatar_url?: string | null };
  login_code: string | null;
  partner_type: string;
};

function initials(name: string | null | undefined, email?: string) {
  const base = (name || email || "?").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

export function PartnerHeader() {
  const pathname = usePathname();
  const accessToken = usePartnerAuthStore((s) => s.accessToken);
  const user = usePartnerAuthStore((s) => s.user);
  const clearSession = usePartnerAuthStore((s) => s.clearSession);
  const [me, setMe] = useState<MeSummary | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isAuthPage =
    pathname === "/partners/login" ||
    pathname === "/partners/forgot-password" ||
    pathname?.startsWith("/partners/reset-password");

  const loggedIn =
    !isAuthPage &&
    Boolean(accessToken ?? (typeof window !== "undefined" ? window.localStorage.getItem("partnerAccessToken") : null));

  const loadMe = useCallback(() => {
    if (!loggedIn) return;
    partnerApi
      .get("/api/v1/partners/me")
      .then((res) => setMe(res.data.data as MeSummary))
      .catch(() => setMe(null));
  }, [loggedIn]);

  useEffect(() => {
    loadMe();
  }, [loadMe, pathname]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  async function onAvatarSelected(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await partnerApi.post("/api/v1/partners/me/avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      loadMe();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function signOut() {
    clearSession();
    window.location.href = "/partners/login";
  }

  const displayName = me?.user.full_name ?? user?.full_name ?? user?.email ?? "Partner";
  const avatarUrl = me?.user.avatar_url ?? null;

  return (
    <header className="border-b border-black/[0.06] bg-white">
      <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link href={loggedIn ? "/partners/dashboard" : "/partners"} className="text-[18px] font-semibold tracking-tight">
          Alok Ji Parivar <span className="text-[#FF9500]">Partners</span>
        </Link>

        {loggedIn && me?.login_code && (
          <div className="order-3 w-full rounded-xl border border-[#FF9500]/25 bg-[#FFF9E6] px-4 py-2 sm:order-none sm:w-auto">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#86868b]">
              {me.partner_type === "cp" ? "CP code" : "RF code"}
            </p>
            <p className="font-mono text-[15px] font-bold text-[#FF9500]">{me.login_code}</p>
          </div>
        )}

        <nav className="flex items-center gap-4 text-[14px]">
          {loggedIn && (
            <Link href="/partners/shop" className="text-[#6e6e73] hover:text-[#1d1d1f]">
              Shop
            </Link>
          )}
          <Link href="/" className="text-[#6e6e73] hover:text-[#1d1d1f]">
            Main site
          </Link>

          {loggedIn ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-black/[0.1] bg-[#f5f5f7] hover:border-[#FF9500]/40"
                aria-label="Partner profile"
              >
                {avatarUrl ? (
                  <Image src={avatarUrl} alt={displayName} fill className="object-cover" unoptimized />
                ) : (
                  <span className="text-[12px] font-semibold text-[#6e6e73]">{initials(displayName, user?.email)}</span>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-black/[0.08] bg-white py-2 shadow-lg">
                  <p className="truncate px-4 py-2 text-[13px] font-medium">{displayName}</p>
                  {me?.login_code && (
                    <p className="border-t border-black/[0.06] px-4 py-2 font-mono text-[12px] text-[#FF9500]">{me.login_code}</p>
                  )}
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="block w-full px-4 py-2 text-left text-[13px] text-[#0071e3] hover:bg-black/[0.03] disabled:opacity-50"
                  >
                    {uploading ? "Uploading…" : "Upload profile photo"}
                  </button>
                  <Link
                    href="/partners/dashboard"
                    className="block px-4 py-2 text-[13px] hover:bg-black/[0.03]"
                    onClick={() => setMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="block w-full border-t border-black/[0.06] px-4 py-2 text-left text-[13px] text-red-600 hover:bg-black/[0.03]"
                  >
                    Sign out
                  </button>
                </div>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void onAvatarSelected(e.target.files?.[0])}
              />
            </div>
          ) : (
            <Link href="/partners/login" className="text-[#0071e3] hover:underline">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
