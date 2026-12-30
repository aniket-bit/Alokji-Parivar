"use client";

import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

type Props = {
  compact?: boolean;
  className?: string;
};

/** Demo-style EN / हि pill toggle */
export function LanguageToggle({ compact = false, className = "" }: Props) {
  const { lang, setLang } = useLanguage();

  function select(next: Lang) {
    if (next !== lang) setLang(next);
  }

  return (
    <div
      className={`lang-toggle inline-flex items-center rounded-full border border-[var(--demo-line)] bg-[#efe2fa] p-0.5 ${className}`}
      role="switch"
      aria-label="Language: English / Hindi"
      aria-checked={lang === "en"}
    >
      {(
        [
          ["en", "EN"],
          ["hi", "हि"],
        ] as const
      ).map(([code, label]) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => select(code)}
            aria-pressed={active}
            className={`rounded-full font-bold transition ${
              compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-[12px]"
            } ${active ? "bg-[var(--plum)] text-white shadow-sm" : "text-[var(--plum)]"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
