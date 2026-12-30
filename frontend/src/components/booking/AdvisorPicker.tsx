"use client";

import { useEffect, useRef, useState } from "react";
import { AvatarBubble } from "@/components/chat/AvatarBubble";
import { useLanguage } from "@/context/LanguageContext";

export type AdvisorOption = {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url?: string | null;
  astrologer_bio?: string | null;
  consultation_fee_inr?: number | null;
  online_consultation_fee_inr?: number | null;
  offline_consultation_fee_inr?: number | null;
  bookable?: boolean;
};

type Props = {
  advisors: AdvisorOption[];
  value: string;
  onChange: (id: string) => void;
  loading?: boolean;
  variant?: "light" | "dark";
};

function feeLabel(fee: number | null | undefined, t: (key: "perSession" | "feeRequired" | "bookFeeNotSet") => string) {
  if (fee && fee > 0) {
    return `₹${fee.toLocaleString("en-IN")} ${t("perSession")}`;
  }
  return t("bookFeeNotSet");
}

function advisorDisplayName(advisor: AdvisorOption, advisors: AdvisorOption[]) {
  const base = advisor.full_name?.trim() || advisor.email;
  const dupes = advisors.filter((a) => (a.full_name?.trim() || a.email) === base);
  if (dupes.length <= 1) return base;
  const local = advisor.email.split("@")[0];
  return `${base} (${local})`;
}

export function AdvisorPicker({ advisors, value, onChange, loading, variant = "light" }: Props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = advisors.find((a) => a.id === value);
  const isDark = variant === "dark";

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const triggerClass = isDark
    ? "border-white/20 bg-white/10 text-[#faf8f5] hover:border-[var(--at-yellow)]/60"
    : "border-gray-300 bg-white text-gray-900 hover:border-[var(--maroon)]";

  const panelClass = isDark
    ? "border-white/15 bg-[#1a1f3a] shadow-2xl ring-1 ring-white/10"
    : "border-gray-200 bg-white shadow-xl ring-1 ring-black/5";

  const rowHover = isDark ? "hover:bg-white/10" : "hover:bg-gray-50";
  const rowSelected = isDark ? "bg-[var(--at-yellow)]/15 ring-1 ring-[var(--at-yellow)]/40" : "bg-[var(--at-yellow)]/10 ring-1 ring-[var(--at-yellow)]/50";
  const mutedText = isDark ? "text-white/70" : "text-gray-600";
  const nameText = isDark ? "text-[#faf8f5]" : "text-gray-900";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${triggerClass}`}
      >
        {selected ? (
          <>
            <AvatarBubble
              name={selected.full_name}
              email={selected.email}
              imageUrl={selected.avatar_url}
              size={52}
            />
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[15px] font-semibold ${nameText}`}>
                {advisorDisplayName(selected, advisors)}
              </span>
              <span className={`mt-0.5 block text-[13px] font-medium ${isDark ? "text-[var(--at-yellow)]" : "text-[var(--maroon)]"}`}>
                {feeLabel(selected.consultation_fee_inr, t)}
              </span>
            </span>
          </>
        ) : (
          <span className={`flex-1 text-[15px] ${mutedText}`}>
            {loading ? t("bookLoadingAdvisors") : advisors.length ? t("bookSelectAdvisor") : t("bookNoAdvisors")}
          </span>
        )}
        <span className={`shrink-0 text-[18px] transition ${open ? "rotate-180" : ""} ${mutedText}`} aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-30 mt-2 max-h-[min(420px,70vh)] w-full overflow-y-auto rounded-2xl ${panelClass}`}
        >
          {advisors.length === 0 && (
            <p className={`px-4 py-6 text-center text-[14px] ${mutedText}`}>{t("bookNoAdvisors")}</p>
          )}
          {advisors.map((a) => {
            const isSelected = a.id === value;
            const disabled = !a.bookable;
            return (
              <button
                key={a.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={disabled}
                onClick={() => {
                  if (!disabled) {
                    onChange(a.id);
                    setOpen(false);
                  }
                }}
                className={`flex w-full items-start gap-3 border-b px-4 py-4 text-left last:border-b-0 ${
                  isDark ? "border-white/10" : "border-gray-100"
                } ${disabled ? "cursor-not-allowed opacity-50" : rowHover} ${isSelected ? rowSelected : ""}`}
              >
                <AvatarBubble name={a.full_name} email={a.email} imageUrl={a.avatar_url} size={56} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-[15px] font-semibold ${nameText}`}>{advisorDisplayName(a, advisors)}</span>
                  {a.astrologer_bio?.trim() ? (
                    <span className={`mt-1 block line-clamp-2 text-[13px] leading-relaxed ${mutedText}`}>
                      {a.astrologer_bio.trim()}
                    </span>
                  ) : null}
                  <span
                    className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                      a.bookable
                        ? isDark
                          ? "bg-[var(--at-yellow)]/20 text-[var(--at-yellow)]"
                          : "bg-[var(--at-yellow)]/25 text-[var(--maroon)]"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {feeLabel(a.consultation_fee_inr, t)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
