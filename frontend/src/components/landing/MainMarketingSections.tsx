"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";

const WHY_CARDS: { titleKey: TranslationKey; bodyKey: TranslationKey; icon: string }[] = [
  { titleKey: "whyCard1Title", bodyKey: "whyCard1Body", icon: "/design/main/component-118.svg" },
  { titleKey: "whyCard2Title", bodyKey: "whyCard2Body", icon: "/design/main/component-119.svg" },
  { titleKey: "whyCard3Title", bodyKey: "whyCard3Body", icon: "/design/main/component-120.svg" },
  { titleKey: "whyCard4Title", bodyKey: "whyCard4Body", icon: "/design/main/component-121.svg" },
  { titleKey: "whyCard5Title", bodyKey: "whyCard5Body", icon: "/design/main/component-122.svg" },
];

const STEPS: { num: string; titleKey: TranslationKey; bodyKey: TranslationKey; color: string }[] = [
  { num: "1", titleKey: "howStep1Title", bodyKey: "howStep1Body", color: "#f59e0b" },
  { num: "2", titleKey: "howStep2Title", bodyKey: "howStep2Body", color: "#d6246e" },
  { num: "3", titleKey: "howStep3Title", bodyKey: "howStep3Body", color: "#0f8b8d" },
  { num: "4", titleKey: "howStep4Title", bodyKey: "howStep4Body", color: "#3949ab" },
];

const TESTIMONIALS: {
  quoteKey: TranslationKey;
  nameKey: TranslationKey;
  placeKey: TranslationKey;
  tint: string;
}[] = [
  { quoteKey: "testimonial1Quote", nameKey: "testimonial1Name", placeKey: "testimonial1Place", tint: "tint-cream" },
  { quoteKey: "testimonial2Quote", nameKey: "testimonial2Name", placeKey: "testimonial2Place", tint: "tint-pink" },
  { quoteKey: "testimonial3Quote", nameKey: "testimonial3Name", placeKey: "testimonial3Place", tint: "tint-teal" },
];

export function WhyAstroAlokSection() {
  const { t } = useLanguage();

  return (
    <section className="cosmos-section relative py-14 sm:py-18">
      <div className="site-container">
        <h2 className="font-display h2-underline mb-8 text-[clamp(1.5rem,3vw,2rem)] font-bold text-[var(--plum)]">
          {t("whyTitleLead")} {t("whyTitleAccent")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CARDS.map((card) => (
            <div
              key={card.titleKey}
              className="rounded-[16px] border border-[rgba(201,160,74,0.22)] bg-white p-5 shadow-[0_8px_32px_rgba(75,15,79,0.08)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(75,15,79,0.16)]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[var(--t-lav)]">
                <Image src={card.icon} alt="" width={22} height={22} />
              </span>
              <h3 className="mt-4 font-display text-[17px] font-bold text-[var(--plum)]">{t(card.titleKey)}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--demo-muted)]">{t(card.bodyKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { t } = useLanguage();

  return (
    <section id="how" className="how-bg cosmos-section relative py-14 sm:py-18">
      <div className="site-container">
        <h2 className="font-display h2-underline mb-8 text-[26px] font-bold text-[var(--plum)] sm:text-[26px]">
          {t("howTitle")}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="demo-step flex items-center gap-3 rounded-[14px] bg-white/95 p-4 shadow-[0_4px_18px_rgba(75,15,79,0.08)] transition hover:-translate-y-1"
            >
              <span
                className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full text-[12px] font-bold text-white shadow"
                style={{ background: step.color }}
              >
                {step.num}
              </span>
              <div>
                <b className="block font-display text-[14px] leading-tight text-[var(--plum)]">{t(step.titleKey)}</b>
                <span className="text-[12px] text-[var(--demo-muted)]">{t(step.bodyKey)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { t } = useLanguage();

  return (
    <section id="testimonials" className="cosmos-section relative py-14 sm:py-18">
      <div className="site-container">
        <h2 className="font-display h2-underline mb-8 text-[26px] font-bold text-[var(--plum)]">
          {t("reviewsTitle")}
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.nameKey}
              className={`demo-quote relative overflow-hidden rounded-[16px] border border-[rgba(201,160,74,0.22)] p-5 ${item.tint}`}
            >
              <span
                className="pointer-events-none absolute right-3 top-0 font-[Georgia] text-[64px] font-extrabold leading-none text-[rgba(201,160,74,0.28)]"
                aria-hidden
              >
                “
              </span>
              <div className="text-[13px] tracking-[2px] text-[#e0a100]" aria-hidden>
                ★★★★★
              </div>
              <blockquote className="relative mt-2 text-[14px] font-medium leading-relaxed text-[var(--demo-ink)]">
                “{t(item.quoteKey)}”
              </blockquote>
              <figcaption className="mt-3 text-[12px] text-[var(--demo-muted)]">
                {t(item.nameKey)} · {t(item.placeKey)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
