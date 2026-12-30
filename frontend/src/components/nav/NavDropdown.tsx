"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { scrollToHomeSection } from "@/components/HomeSectionLink";

export type NavDropdownItem = {
  label: string;
  href: string;
  description?: string;
  sectionId?: string;
  period?: string;
};

type NavDropdownProps = {
  label: string;
  items: NavDropdownItem[];
  className?: string;
};

function NavTarget({ item, onNavigate }: { item: NavDropdownItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isHash = item.href.startsWith("/#");
  const sectionId = item.sectionId ?? (isHash ? item.href.replace("/#", "") : "");

  const className =
    "block rounded-lg px-3 py-2.5 transition hover:bg-[var(--at-nav-hover)]";

  if (isHash && sectionId) {
    return (
      <Link
        href={item.href}
        className={className}
        onClick={(e) => {
          if (pathname === "/") {
            e.preventDefault();
            scrollToHomeSection(sectionId, item.period ? { period: item.period } : undefined);
          }
          onNavigate?.();
        }}
      >
        <span className="block text-[14px] font-medium text-[var(--at-nav-text)]">{item.label}</span>
        {item.description && <span className="mt-0.5 block text-[12px] text-[var(--at-nav-muted)]">{item.description}</span>}
      </Link>
    );
  }

  return (
    <Link href={item.href} className={className} onClick={() => onNavigate?.()}>
      <span className="block text-[14px] font-medium text-[var(--at-nav-text)]">{item.label}</span>
      {item.description && <span className="mt-0.5 block text-[12px] text-[var(--at-nav-muted)]">{item.description}</span>}
    </Link>
  );
}

export function NavDropdown({ label, items, className = "" }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-[14px] font-medium text-[var(--at-nav-text)] transition hover:bg-[var(--at-nav-hover)]"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {label}
        <Chevron open={open} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-[60] mt-1 min-w-[220px] rounded-xl border border-[var(--at-nav-border)] bg-white py-2 shadow-[var(--at-nav-shadow)]">
          {items.map((item) => (
            <NavTarget key={item.label} item={item} onNavigate={() => setOpen(false)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className={`text-[var(--at-nav-muted)] transition ${open ? "rotate-180" : ""}`}
      aria-hidden
    >
      <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NavLink({
  href,
  children,
  sectionId,
  onNavigate,
  highlight,
}: {
  href: string;
  children: ReactNode;
  sectionId?: string;
  onNavigate?: () => void;
  highlight?: boolean;
}) {
  const pathname = usePathname();
  const id = sectionId ?? (href.startsWith("/#") ? href.replace("/#", "") : "");

  if (href.startsWith("/#") && id) {
    return (
      <Link
        href={href}
        onClick={(e) => {
          if (pathname === "/") {
            e.preventDefault();
            scrollToHomeSection(id);
          }
          onNavigate?.();
        }}
        className={`rounded-lg px-3 py-2 text-[14px] font-medium transition ${
          highlight
            ? "text-[var(--at-yellow-dark)] hover:bg-[var(--at-nav-hover)]"
            : "text-[var(--at-nav-text)] hover:bg-[var(--at-nav-hover)]"
        }`}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={() => onNavigate?.()}
      className={`rounded-lg px-3 py-2 text-[14px] font-medium transition ${
        highlight
          ? "text-[var(--at-yellow-dark)] hover:bg-[var(--at-nav-hover)]"
          : "text-[var(--at-nav-text)] hover:bg-[var(--at-nav-hover)]"
      }`}
    >
      {children}
    </Link>
  );
}
