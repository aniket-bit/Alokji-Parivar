"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";

const FAQ_ITEMS: { q: TranslationKey; a: TranslationKey }[] = [
  { q: "faqQ1", a: "faqA1" },
  { q: "faqQ2", a: "faqA2" },
  { q: "faqQ3", a: "faqA3" },
  { q: "faqQ4", a: "faqA4" },
  { q: "faqQ5", a: "faqA5" },
  { q: "faqQ6", a: "faqA6" },
  { q: "faqQ7", a: "faqA7" },
  { q: "faqQ8", a: "faqA8" },
  { q: "faqQ9", a: "faqA9" },
  { q: "faqQ10", a: "faqA10" },
  { q: "faqQ11", a: "faqA11" },
  { q: "faqQ12", a: "faqA12" },
];

/** Demo-plum FAQ accordion — same content keys, new styling */
export function FaqSection() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="cosmos-section relative py-16 sm:py-20 lg:py-24">
      <div className="relative site-container">
        <div className="mb-12 text-center">
          <p className="text-[12px] uppercase tracking-[0.3em] text-[var(--magenta)]">{t("faqSectionEyebrow")}</p>
          <h2 className="font-display h2-underline center mx-auto mt-3 inline-block text-[clamp(1.75rem,4vw,3rem)] font-bold leading-none tracking-[0.01em] text-[var(--plum)]">
            {t("faqSectionTitle")}
          </h2>
        </div>

        <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 xl:max-w-5xl">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`faq-item overflow-hidden rounded-[14px] border bg-white transition ${
                  isOpen
                    ? "border-[var(--demo-gold)] shadow-[0_18px_40px_rgba(75,15,79,0.16)]"
                    : "border-[rgba(201,160,74,0.25)]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-display text-[16px] font-semibold leading-7 text-[var(--plum)]">{t(item.q)}</span>
                  <span
                    aria-hidden
                    className={`shrink-0 text-[22px] leading-none text-[var(--gold-dark)] transition ${isOpen ? "rotate-45" : ""}`}
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4">
                    <p className="text-[14px] leading-[1.65] text-[var(--demo-muted)]">{t(item.a)}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
