"use client";

import { useLanguage } from "@/context/LanguageContext";

type Props = {
  value: "online" | "offline";
  onChange: (value: "online" | "offline") => void;
  className?: string;
};

export function ConsultationModeToggle({ value, onChange, className = "" }: Props) {
  const { t } = useLanguage();

  return (
    <div className={`inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 sm:w-auto ${className}`}>
      <button
        type="button"
        onClick={() => onChange("online")}
        className={`flex-1 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition sm:flex-none ${
          value === "online" ? "bg-white text-[var(--maroon)] shadow-sm" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        {t("modeOnline")}
      </button>
      <button
        type="button"
        onClick={() => onChange("offline")}
        className={`flex-1 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition sm:flex-none ${
          value === "offline" ? "bg-white text-[var(--maroon)] shadow-sm" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        {t("modeOffline")}
      </button>
    </div>
  );
}
