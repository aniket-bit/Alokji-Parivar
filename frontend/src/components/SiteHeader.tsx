"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { scrollToHomeSection } from "@/components/HomeSectionLink";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { useCartStore } from "@/store/useCartStore";
import { brandLogo } from "@/lib/brandAssets";

function Logo() {
  return (
    <Link href="/#top" className="flex shrink-0 items-center gap-2.5">
      <Image
        src={brandLogo.src}
        alt={brandLogo.alt}
        width={180}
        height={60}
        className="h-10 w-[132px] shrink-0 object-contain sm:h-[54px] sm:w-[164px]"
        priority
      />
    </Link>
  );
}

function goSection(sectionId: string, pathname: string, close?: () => void) {
  close?.();
  if (pathname === "/") scrollToHomeSection(sectionId);
  else window.location.href = `/#${sectionId}`;
}

export function SiteHeader() {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const { openSignIn } = useAuthUi();
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, lang } = useLanguage();
  const pathname = usePathname();

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <header className="site-topbar sticky top-0 z-50">
      <div className="site-container flex h-[60px] items-center justify-between gap-3 md:h-16">
        <Logo />

        <nav className="demo-nav hidden flex-1 items-center justify-center gap-7 lg:flex">
          <button type="button" className="demo-nav-link" onClick={() => goSection("services", pathname)}>
            {t("navServices")}
          </button>
          <button type="button" className="demo-nav-link" onClick={() => goSection("advisors", pathname)}>
            {t("navAstrologers")}
          </button>
          <button type="button" className="demo-nav-link" onClick={() => goSection("horoscope", pathname)}>
            {t("navHoroscope")}
          </button>
          <Link href="/shop" className="demo-nav-link">
            {t("navShop")}
          </Link>
          <Link href="/blogs" className="demo-nav-link">
            {lang === "hi" ? "ब्लॉग" : "Blog"}
          </Link>
          <button type="button" className="demo-nav-link" onClick={() => goSection("contact", pathname)}>
            {t("navContact")}
          </button>
          {user ? (
            <>
              <Link href="/chat" className="demo-nav-link">
                {t("navMessages")}
              </Link>
              <Link href="/bookings" className="demo-nav-link">
                {t("navMyBookings")}
              </Link>
            </>
          ) : (
            <button type="button" className="demo-nav-link" onClick={openSignIn}>
              {t("navLogin")}
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/store/cart"
            className="relative hidden rounded-lg p-2 text-[var(--plum)] transition hover:bg-[var(--at-nav-hover)] sm:inline-flex"
            aria-label={t("navCart")}
          >
            <CartIcon />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d6246e] px-1 text-[9px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {user && <NotificationBell />}
          <LanguageToggle />

          <button
            type="button"
            onClick={() => goSection("advisors", pathname)}
            className="demo-btn-amber hidden rounded-full px-4 py-2 text-[13px] font-semibold lg:inline-flex"
          >
            {t("heroCta")}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => clearSession()}
              className="hidden rounded-full border border-[var(--demo-line)] px-3 py-1.5 text-[12px] font-semibold text-[var(--plum)] hover:bg-[var(--at-nav-hover)] sm:inline-flex"
            >
              {t("navLogout")}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex rounded-lg p-2 text-[var(--plum)] hover:bg-[var(--at-nav-hover)] lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--demo-line)] bg-white px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--demo-muted)]">Language</span>
            <LanguageToggle compact />
          </div>
          <div className="flex flex-col">
            <button type="button" className="mobile-link" onClick={() => goSection("services", pathname, closeMobile)}>
              {t("navServices")}
            </button>
            <button type="button" className="mobile-link" onClick={() => goSection("advisors", pathname, closeMobile)}>
              {t("navAstrologers")}
            </button>
            <button type="button" className="mobile-link" onClick={() => goSection("horoscope", pathname, closeMobile)}>
              {t("navHoroscope")}
            </button>
            <Link href="/shop" className="mobile-link" onClick={closeMobile}>
              {t("navShop")}
            </Link>
            <Link href="/blogs" className="mobile-link" onClick={closeMobile}>
              {lang === "hi" ? "ब्लॉग" : "Blog"}
            </Link>
            <button type="button" className="mobile-link" onClick={() => goSection("contact", pathname, closeMobile)}>
              {t("navContact")}
            </button>
            <Link href="/store/cart" className="mobile-link" onClick={closeMobile}>
              {t("navCart")}
              {cartCount > 0 ? ` (${cartCount})` : ""}
            </Link>
            {user ? (
              <>
                <Link href="/chat" className="mobile-link" onClick={closeMobile}>
                  {t("navMessages")}
                </Link>
                <Link href="/bookings" className="mobile-link" onClick={closeMobile}>
                  {t("navMyBookings")}
                </Link>
              </>
            ) : null}
          </div>
          <div className="mt-4 flex gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  clearSession();
                  closeMobile();
                }}
                className="flex-1 rounded-full border border-[var(--demo-line)] py-2.5 text-[14px] font-semibold"
              >
                {t("navLogout")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  openSignIn();
                  closeMobile();
                }}
                className="flex-1 rounded-full border border-[var(--demo-line)] py-2.5 text-[14px] font-semibold"
              >
                {t("navLogin")}
              </button>
            )}
            <button
              type="button"
              onClick={() => goSection("advisors", pathname, closeMobile)}
              className="demo-btn-amber flex-1 rounded-full py-2.5 text-[14px] font-semibold"
            >
              {t("heroCta")}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
      <path d="M6 6L5 3H2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="20" r="1" fill="currentColor" />
      <circle cx="18" cy="20" r="1" fill="currentColor" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}
