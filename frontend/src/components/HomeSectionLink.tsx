"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { homeFooterSections } from "@/config/site";

export const HOME_SECTIONS = homeFooterSections;

export type ScrollSectionOptions = {
  /** Horoscope period tab: today | weekly | monthly */
  period?: string;
  smooth?: boolean;
};

/** Sticky header + announcement + homepage logo strip. */
export function getSiteScrollOffset(): number {
  if (typeof window === "undefined") return 96;
  let offset = 0;
  const header = document.querySelector("header");
  if (header) offset += header.getBoundingClientRect().height;
  const announcement = document.querySelector("[data-announcement-bar]");
  if (announcement) offset += announcement.getBoundingClientRect().height;
  const brandBar = document.querySelector("[data-home-brand-bar]");
  if (brandBar && window.location.pathname === "/") {
    offset += brandBar.getBoundingClientRect().height;
  }
  return offset + 12;
}

export function scrollToHomeSection(id: string, options?: ScrollSectionOptions): boolean {
  const el = document.getElementById(id);
  if (!el) return false;

  const offset = getSiteScrollOffset();
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: options?.smooth === false ? "instant" : "smooth" });

  const hash = options?.period ? `${id}?period=${encodeURIComponent(options.period)}` : id;
  if (window.location.hash !== `#${hash}`) {
    window.history.pushState(null, "", `/#${hash}`);
  }

  if (options?.period) {
    window.dispatchEvent(
      new CustomEvent("astro-section-period", {
        detail: { sectionId: id, period: options.period },
      }),
    );
  }

  return true;
}

export function parseSectionHash(): { id: string; period?: string } {
  if (typeof window === "undefined") return { id: "" };
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw) return { id: "" };
  const [id, query] = raw.split("?");
  const period = query ? new URLSearchParams(query).get("period") ?? undefined : undefined;
  return { id, period: period || undefined };
}

const BOOKING_TOPIC_KEY = "astroBookingTopic";
const BOOKING_PACKAGE_KEY = "astroBookingPackage";
const BOOKING_RETURN_KEY = "astroReturnToBook";

export function scrollToBookConsultation(serviceTopic?: string, packageId?: string) {
  if (typeof window !== "undefined") {
    if (serviceTopic) sessionStorage.setItem(BOOKING_TOPIC_KEY, serviceTopic);
    if (packageId) sessionStorage.setItem(BOOKING_PACKAGE_KEY, packageId);
    else sessionStorage.removeItem(BOOKING_PACKAGE_KEY);
    window.dispatchEvent(
      new CustomEvent("astro-booking-topic", {
        detail: { topic: serviceTopic ?? null, packageId: packageId ?? null },
      }),
    );
  }
  if (!scrollToHomeSection("book") && typeof window !== "undefined") {
    window.location.href = "/#book";
  }
}

export function consumeBookingPackage(): string | null {
  if (typeof window === "undefined") return null;
  const packageId = sessionStorage.getItem(BOOKING_PACKAGE_KEY);
  if (packageId) sessionStorage.removeItem(BOOKING_PACKAGE_KEY);
  return packageId;
}

export function consumeBookingTopic(): string | null {
  if (typeof window === "undefined") return null;
  const topic = sessionStorage.getItem(BOOKING_TOPIC_KEY);
  if (topic) sessionStorage.removeItem(BOOKING_TOPIC_KEY);
  return topic;
}

export function markBookingReturn() {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(BOOKING_RETURN_KEY, "1");
  }
}

export function consumeBookingReturn(): boolean {
  if (typeof window === "undefined") return false;
  const flag = sessionStorage.getItem(BOOKING_RETURN_KEY);
  if (flag) sessionStorage.removeItem(BOOKING_RETURN_KEY);
  return Boolean(flag);
}

type HomeSectionLinkProps = {
  sectionId: string;
  label: string;
  className?: string;
  period?: string;
};

export function HomeSectionLink({ sectionId, label, className, period }: HomeSectionLinkProps) {
  const pathname = usePathname();
  const href = period ? `/#${sectionId}?period=${period}` : `/#${sectionId}`;

  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (pathname === "/") {
          e.preventDefault();
          scrollToHomeSection(sectionId, period ? { period } : undefined);
        }
      }}
    >
      {label}
    </Link>
  );
}
