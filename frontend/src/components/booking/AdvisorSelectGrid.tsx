"use client";

import { AvatarBubble } from "@/components/chat/AvatarBubble";
import { useLanguage } from "@/context/LanguageContext";
import type { AdvisorOption } from "@/components/booking/AdvisorPicker";

type Props = {
  advisors: AdvisorOption[];
  value: string;
  onChange: (id: string) => void;
  loading?: boolean;
  variant?: "light" | "dark";
};

export function AdvisorSelectGrid({ advisors, value, onChange, loading, variant = "light" }: Props) {
  const { t } = useLanguage();
  const isDark = variant === "dark";

  if (loading) {
    return <p className={`text-[14px] ${isDark ? "text-white/70" : "text-gray-600"}`}>{t("bookLoadingAdvisors")}</p>;
  }

  if (advisors.length === 0) {
    return <p className={`text-[14px] ${isDark ? "text-white/70" : "text-gray-600"}`}>{t("bookNoAdvisors")}</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {advisors.map((a) => {
        const selected = a.id === value;
        const disabled = !a.bookable;
        return (
          <button
            key={a.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(a.id)}
            className={`flex flex-col items-center rounded-2xl border p-5 text-center transition ${
              disabled
                ? "cursor-not-allowed opacity-50"
                : isDark
                  ? "hover:border-[var(--at-yellow)]/50 hover:bg-white/5"
                  : "hover:border-[var(--maroon)]/40 hover:shadow-md"
            } ${
              selected
                ? isDark
                  ? "border-[var(--at-yellow)] bg-[var(--at-yellow)]/10 ring-2 ring-[var(--at-yellow)]/50"
                  : "border-[var(--maroon)] bg-[var(--at-yellow)]/10 ring-2 ring-[var(--at-yellow)]/60"
                : isDark
                  ? "border-white/15 bg-white/5"
                  : "border-gray-200 bg-white"
            }`}
          >
            <div className="flex h-[104px] w-[104px] shrink-0 items-center justify-center">
              <AvatarBubble name={a.full_name} email={a.email} imageUrl={a.avatar_url} size={96} ring />
            </div>
            <p className={`mt-4 font-serif text-[17px] font-bold ${isDark ? "text-[#faf8f5]" : "text-gray-900"}`}>
              {a.full_name ?? a.email}
            </p>
            {a.astrologer_bio?.trim() ? (
              <p className={`mt-2 line-clamp-3 text-[13px] leading-relaxed ${isDark ? "text-white/75" : "text-gray-600"}`}>
                {a.astrologer_bio.trim()}
              </p>
            ) : null}
            <p
              className={`mt-4 rounded-full px-3 py-1 text-[12px] font-bold leading-snug ${
                a.bookable
                  ? "bg-[var(--at-yellow)] text-[var(--at-nav-text)]"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {a.bookable
                ? [
                    (a.online_consultation_fee_inr ?? a.consultation_fee_inr)
                      ? `Online ₹${(a.online_consultation_fee_inr ?? a.consultation_fee_inr)!.toLocaleString("en-IN")}`
                      : null,
                    (a.offline_consultation_fee_inr ?? a.consultation_fee_inr)
                      ? `Offline ₹${(a.offline_consultation_fee_inr ?? a.consultation_fee_inr)!.toLocaleString("en-IN")}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : t("bookFeeNotSet")}
            </p>
            {selected && (
              <p className={`mt-2 text-[12px] font-semibold uppercase tracking-wide ${isDark ? "text-[var(--at-yellow)]" : "text-[var(--maroon)]"}`}>
                {t("bookAdvisorSelected")}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
