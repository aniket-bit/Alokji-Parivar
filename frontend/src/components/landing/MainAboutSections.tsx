"use client";

import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { scrollToBookConsultation } from "@/components/HomeSectionLink";
import { BtnPrimary } from "@/components/landing/BrandUi";
import { brandImages } from "@/lib/brandAssets";
import type { TranslationKey } from "@/i18n/translations";

const STATS: { value: string; labelKey: TranslationKey }[] = [
  { value: "20+", labelKey: "successStatYears" },
  { value: "Personalised", labelKey: "successStatClients" },
  { value: "Private", labelKey: "successStatAccuracy" },
];

const CREDENTIALS: { icon: string; labelKey: TranslationKey }[] = [
  { icon: "/design/main/component-161.svg", labelKey: "meetCred1" },
  { icon: "/design/main/component-162.svg", labelKey: "meetCred2" },
  { icon: "/design/main/component-163.svg", labelKey: "meetCred3" },
  { icon: "/design/main/component-164.svg", labelKey: "meetCred4" },
];

function SectionEyebrow({ label, icon }: { label: string; icon: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      <Image src={icon} alt="" width={12} height={12} aria-hidden />
      <p className="text-[12px] uppercase tracking-[0.3em] text-[#B8492A]">{label}</p>
      <Image src={icon} alt="" width={12} height={12} aria-hidden />
    </div>
  );
}

/** Main Figma — Success Stories stats card */
export function SuccessStoriesSection() {
  const { t } = useLanguage();

  return (
    <section className="cosmos-section relative py-12 sm:py-16">
      <div className="site-container">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[26.4px] border border-[rgba(197,137,64,0.32)] bg-gradient-to-br from-white to-[#FFFAF1] px-6 py-10 text-center shadow-[0_20px_50px_-28px_rgba(162,59,30,0.22),inset_0_1px_0_1px_rgba(255,255,255,0.85)] sm:px-10 sm:py-12">
          <SectionEyebrow label={t("successEyebrow")} icon="/design/main/component-158.svg" />
          <h2 className="font-display mt-3 text-[clamp(1.5rem,3.5vw,2.25rem)] font-normal leading-tight tracking-[0.01em] text-[#A23B1E]">
            {t("successTitle")}
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3 lg:gap-6">
            {STATS.map((s) => (
              <div key={s.labelKey} className="flex flex-col items-center gap-2">
                <p className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-gold-gradient">
                  {s.value}
                </p>
                <p className="text-[12px] uppercase tracking-[0.1em] text-[rgba(61,37,32,0.7)]">
                  {t(s.labelKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Main Figma — Meet Alok Ji Parivar */
export function MeetAstroAlokSection() {
  const { t } = useLanguage();

  return (
    <section id="about" className="cosmos-section relative py-16 sm:py-20 lg:py-24">
      <div className="site-container">
        <div className="mb-12 text-center">
          <SectionEyebrow label={t("meetEyebrow")} icon="/design/main/component-159.svg" />
          <h2 className="font-display mt-3 text-[clamp(1.75rem,4vw,3rem)] font-normal leading-none tracking-[0.01em] text-[#A23B1E]">
            {t("meetTitleLead")} <span className="text-[#C58940]">{t("meetTitleAccent")}</span>
          </h2>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-[362px_minmax(0,1fr)] lg:gap-16">
          <div className="relative mx-auto w-full max-w-[362px]">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 rounded-[26.4px] bg-[rgba(197,137,64,0.15)] blur-[20px]"
            />
            <div className="relative overflow-hidden rounded-[26.4px] border border-[rgba(197,137,64,0.45)]">
              <Image
                src={brandImages.astroAlokPortraitAlt}
                alt={t("meetTitleLead") + " " + t("meetTitleAccent")}
                width={768}
                height={768}
                className="h-auto w-full object-cover"
                sizes="362px"
              />
            </div>
            <div className="absolute -bottom-5 -right-4 rounded-[22.4px] border border-[rgba(197,137,64,0.32)] bg-gradient-to-br from-white to-[#FFFAF1] px-5 py-3 shadow-[0_20px_50px_-28px_rgba(162,59,30,0.22),inset_0_1px_0_1px_rgba(255,255,255,0.85)]">
              <p className="font-display text-[24px] leading-8 text-gold-gradient">{t("meetBadgeYears")}</p>
              <p className="text-[10px] uppercase tracking-[0.1em] text-[rgba(61,37,32,0.7)]">
                {t("meetBadgeLabel")}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <p className="font-serif text-[clamp(1.15rem,2.2vw,1.5rem)] leading-[1.6] text-[#A23B1E]">
              {t("meetLead")}
            </p>
            <p className="text-[16px] leading-[1.6] text-[rgba(61,37,32,0.75)]">{t("meetBody")}</p>

            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {CREDENTIALS.map((c) => (
                <li key={c.labelKey} className="flex items-center gap-2">
                  <Image src={c.icon} alt="" width={16} height={16} className="h-4 w-4 shrink-0" />
                  <span className="text-[14px] text-[rgba(61,37,32,0.85)]">{t(c.labelKey)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-2">
              <BtnPrimary type="button" onClick={() => scrollToBookConsultation()}>
                {t("meetCta")}
              </BtnPrimary>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
