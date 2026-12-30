"use client";

import { useLanguage } from "@/context/LanguageContext";
import { scrollToBookConsultation, scrollToHomeSection } from "@/components/HomeSectionLink";
import type { TranslationKey } from "@/i18n/translations";

type ServiceCard = {
  letter: string;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  tint: string;
  dot: string;
  sectionId?: string;
  topic?: string;
  href?: string;
};

const SERVICES: ServiceCard[] = [
  {
    letter: "K",
    titleKey: "heroCardKundli",
    bodyKey: "heroCardKundliBody",
    tint: "tint-cream",
    dot: "#f59e0b",
    sectionId: "kundli",
  },
  {
    letter: "M",
    titleKey: "heroCardMatch",
    bodyKey: "heroCardMatchBody",
    tint: "tint-pink",
    dot: "#d6246e",
    sectionId: "matchmaking",
  },
  {
    letter: "N",
    titleKey: "mainSvcNumerology",
    bodyKey: "mainSvcNumerologyBody",
    tint: "tint-teal",
    dot: "#0f8b8d",
    topic: "Numerology",
  },
  {
    letter: "B",
    titleKey: "heroBookSession",
    bodyKey: "svcBookBody",
    tint: "tint-indigo",
    dot: "#3949ab",
    sectionId: "book",
  },
  {
    letter: "S",
    titleKey: "navShop",
    bodyKey: "svcShopBody",
    tint: "tint-green",
    dot: "#2e9e5b",
    href: "/shop",
  },
  {
    letter: "H",
    titleKey: "navHoroscope",
    bodyKey: "svcHoroBody",
    tint: "tint-lav",
    dot: "#8e44ad",
    sectionId: "horoscope",
  },
  {
    letter: "V",
    titleKey: "mainSvcVastu",
    bodyKey: "mainSvcVastuBody",
    tint: "tint-cream",
    dot: "#c9a04a",
    topic: "Vastu Consultation",
  },
];

/** Demo plum — tinted service tiles (hashes / shop route; APIs unchanged). */
export function MainServicesGrid() {
  const { t } = useLanguage();

  return (
    <section id="services" className="cosmos-section relative py-14 sm:py-18 lg:py-20">
      <div className="relative site-container">
        <div className="mb-10">
          <h2 className="font-display h2-underline text-[clamp(1.6rem,3.5vw,2.25rem)] font-bold text-[var(--plum)]">
            {t("servicesTitle")}
          </h2>
        </div>

        <div className="svc-grid">
          {SERVICES.map((card) => (
            <button
              key={card.letter}
              type="button"
              className={`svc-card ${card.tint}`}
              onClick={() => {
                if (card.href) {
                  window.location.href = card.href;
                  return;
                }
                if (card.sectionId) {
                  if (!scrollToHomeSection(card.sectionId)) {
                    window.location.href = `/#${card.sectionId}`;
                  }
                  return;
                }
                scrollToBookConsultation(card.topic);
              }}
            >
              <span className="dot" style={{ background: card.dot }}>
                {card.letter}
              </span>
              <b>{t(card.titleKey)}</b>
              <span>{t(card.bodyKey)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
