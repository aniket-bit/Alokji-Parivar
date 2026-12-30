"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { extractApiErrorCode } from "@/lib/syncCartStock";
import { brandImages } from "@/lib/brandAssets";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { useCartStore } from "@/store/useCartStore";
import { HomeSectionLink, scrollToBookConsultation, scrollToHomeSection, consumeBookingTopic, consumeBookingPackage, markBookingReturn } from "@/components/HomeSectionLink";
import { directConsultationById } from "@/lib/directConsultations";
import { groupStoreProducts, StoreProductCard, type StoreProduct } from "@/components/store/StoreProductCard";
import { BirthDetailsFields, emptyBirthDetails } from "@/components/landing/BirthDetailsFields";
import { ConsultationModeToggle } from "@/components/booking/ConsultationModeToggle";
import { SlotPickerGrid, type CalendarSlot } from "@/components/booking/SlotPickerGrid";
import { BtnOutline, BtnPrimary, CardShell, CosmosGlass, Eyebrow, GoldRule, SectionHeading } from "@/components/landing/BrandUi";
import { MainServicesGrid } from "@/components/landing/MainServicesGrid";
import { FaqSection } from "@/components/landing/FaqSection";
import { MeetAstroAlokSection, SuccessStoriesSection } from "@/components/landing/MainAboutSections";
import { ServicesOrbitVisual } from "@/components/landing/ServicesOrbit3D";
import { KundliOrderModal } from "@/components/landing/KundliOrderModal";
import { GetInTouchSection } from "@/components/landing/GetInTouchSection";
import {
  ConsultationExpectationsSection,
  ConsultationPricingSection,
  ConsultationPrivacySection,
  ConsultationTypesSection,
} from "@/components/landing/ConsultationInfoSections";
import { IntroGate } from "@/components/landing/IntroGate";
import {
  HowItWorksSection,
  TestimonialsSection,
  WhyAstroAlokSection,
} from "@/components/landing/MainMarketingSections";
import type { HoroscopeDaily, KundliChartResult, MatchmakingResult } from "@/lib/astrologyTypes";
import { formatAstrologyProvider } from "@/lib/astrologyTypes";
import { NorthIndianChart } from "@/components/kundli/NorthIndianChart";
import {
  pickResponsiveText,
  siteBrand,
  siteHero,
  siteKundliAudience,
  siteMission,
} from "@/config/site";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useWhatsAppContactStore } from "@/store/useWhatsAppContactStore";
import { advisorWhatsAppUrl } from "@/lib/advisorWhatsApp";
import { ConsultationPayment } from "@/components/booking/ConsultationPayment";
import { ChatPayModal } from "@/components/chat/ChatPayModal";
import { AdvisorSelectGrid } from "@/components/booking/AdvisorSelectGrid";
import { AvatarBubble } from "@/components/chat/AvatarBubble";
import { formatBookingWhen } from "@/lib/formatDateTime";
import { useLanguage } from "@/context/LanguageContext";
import { localizeFooterSections } from "@/i18n/siteI18n";

type Astro = {
  id: string;
  full_name: string | null;
  email: string;
  phone?: string | null;
  whatsapp_url?: string | null;
  avatar_url?: string | null;
  astrologer_bio?: string | null;
  consultation_fee_inr?: number | null;
  online_consultation_fee_inr?: number | null;
  offline_consultation_fee_inr?: number | null;
  bookable?: boolean;
  is_online?: boolean;
};

function advisorFeeForMode(a: Astro | undefined, mode: "online" | "offline"): number | null {
  if (!a) return null;
  const fee =
    mode === "offline"
      ? a.offline_consultation_fee_inr ?? a.consultation_fee_inr
      : a.online_consultation_fee_inr ?? a.consultation_fee_inr;
  return fee != null && fee > 0 ? fee : null;
}

const ZODIAC_SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

const SIGN_LABELS: Record<(typeof ZODIAC_SIGNS)[number], { en: string; hi: string }> = {
  aries: { en: "Aries", hi: "मेष" },
  taurus: { en: "Taurus", hi: "वृषभ" },
  gemini: { en: "Gemini", hi: "मिथुन" },
  cancer: { en: "Cancer", hi: "कर्क" },
  leo: { en: "Leo", hi: "सिंह" },
  virgo: { en: "Virgo", hi: "कन्या" },
  libra: { en: "Libra", hi: "तुला" },
  scorpio: { en: "Scorpio", hi: "वृश्चिक" },
  sagittarius: { en: "Sagittarius", hi: "धनु" },
  capricorn: { en: "Capricorn", hi: "मकर" },
  aquarius: { en: "Aquarius", hi: "कुंभ" },
  pisces: { en: "Pisces", hi: "मीन" },
};

function HeroArchPortrait({ priority = false }: { priority?: boolean }) {
  const { t } = useLanguage();

  return (
    <div className="demo-arch">
      <Image
        src={brandImages.astroAlokPortrait}
        alt={siteHero.portraitAlt}
        width={480}
        height={640}
        priority={priority}
        quality={92}
        sizes="(max-width: 900px) 68vw, 300px"
        className="demo-arch-media"
      />
      <span className="demo-arch-chip">
        <i aria-hidden />
        {t("brandName")}
      </span>
    </div>
  );
}

const MARQUEE_TOPICS = [
  { en: "Career", hi: "करियर" },
  { en: "Marriage", hi: "विवाह" },
  { en: "Love", hi: "प्रेम" },
  { en: "Money", hi: "धन" },
  { en: "Health", hi: "स्वास्थ्य" },
  { en: "Vastu", hi: "वास्तु" },
  { en: "Numerology", hi: "अंकशास्त्र" },
  { en: "Business", hi: "व्यापार" },
  { en: "Education", hi: "शिक्षा" },
  { en: "Remedies", hi: "उपाय" },
  { en: "Gemstones", hi: "रत्न" },
  { en: "Muhurat", hi: "मुहूर्त" },
] as const;

function ServicesMarquee() {
  const { lang } = useLanguage();
  const pills = MARQUEE_TOPICS.map((p) => p[lang]);
  const loop = [...pills, ...pills];
  const colors = ["#d6246e", "#0f8b8d", "#3949ab", "#2e9e5b", "#8e44ad", "#f59e0b"];
  return (
    <div className="demo-marquee" aria-hidden>
      <div className="demo-marquee-track">
        {loop.map((label, i) => (
          <span
            key={`${label}-${i}`}
            className="demo-pill"
            style={{ background: colors[i % colors.length], borderColor: "transparent" }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useLanguage();

  return (
    <section id="top" className="demo-hero cosmos-section relative scroll-mt-[60px]">
      <div className="demo-hero-mandala" aria-hidden />
      <div className="site-container relative py-10 sm:py-12 lg:py-14">
        <div className="demo-hero-row">
          <div className="hero-fade-up w-full text-center lg:max-w-none lg:text-left">
            <div className="hero-orb mx-auto lg:mx-0">
              <span className="orb-ring" aria-hidden />
              <Image src="/img/orb.jpg" alt="" width={190} height={190} priority className="rounded-full object-cover" />
            </div>
            <p className="demo-hero-kicker">{t("heroTrusted")}</p>
            <h1 className="demo-hero-title">
              {t("heroTitleLine1")}
              <em>{t("heroTitleLine2")}</em>
            </h1>
            <p className="demo-hero-sub mx-auto lg:mx-0">{t("heroLead")}</p>
            <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <button
                type="button"
                onClick={() => scrollToBookConsultation()}
                className="demo-btn-amber inline-flex items-center justify-center rounded-full px-6 py-3 text-[14px] font-semibold transition hover:-translate-y-0.5"
              >
                {t("heroCta")}
              </button>
              <a
                href={`https://wa.me/${siteBrand.phoneTel.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="demo-btn-ghost inline-flex items-center justify-center rounded-full px-6 py-3 text-[14px] font-semibold transition hover:-translate-y-0.5"
              >
                {t("heroWhatsApp")}
              </a>
            </div>
            <div className="demo-stats mx-auto max-w-[440px] lg:mx-0">
              <div>
                <b>{t("heroStatClients")}</b>
                <span>{t("heroStatClientsLabel")}</span>
              </div>
              <div>
                <b>{t("heroStatGuidance")}</b>
                <span>{t("heroStatGuidanceLabel")}</span>
              </div>
              <div>
                <b>{t("heroStatConsult")}</b>
                <span>{t("heroStatConsultLabel")}</span>
              </div>
            </div>
            <p className="mt-4 text-[13px] text-[#e8c8e8]">{t("heroSubtitle")}</p>
          </div>

          <div className="hero-fade-up relative flex w-full justify-center lg:justify-end">
            <HeroArchPortrait priority />
          </div>
        </div>
      </div>
    </section>
  );
}

function MantraCtaBand() {
  const { t } = useLanguage();
  return (
    <div className="mantra-cta rv">
      <Image src="/img/meditation.jpg" alt="" width={190} height={190} className="cta-img" />
      <div className="min-w-0">
        <h2 lang="hi">{t("introMantra")}</h2>
        <p>{t("introMeaning")}</p>
        <button
          type="button"
          onClick={() => scrollToHomeSection("advisors")}
          className="demo-btn-amber inline-flex items-center justify-center rounded-full px-6 py-3 text-[14px] font-semibold"
        >
          {t("heroCta")}
        </button>
      </div>
    </div>
  );
}

function PathQuote() {
  const { t } = useLanguage();
  return (
    <section className="cosmos-section relative py-20 sm:py-28">
      <div className="relative mx-auto max-w-[800px] px-6 py-14 text-center sm:px-10">
        <GoldRule className="mx-auto" />
        <h2 className="cosmos-heading mt-8 font-serif text-[clamp(1.75rem,4vw,2.75rem)] font-bold">{t("pathQuoteTitle")}</h2>
        <p className="cosmos-body mt-6 text-[16px] leading-relaxed tracking-wide sm:text-[18px]">{t("pathQuoteBody")}</p>
      </div>
    </section>
  );
}

function SpiritualPillars() {
  const { t } = useLanguage();
  const pillars = [
    { icon: "☀", title: "pillar1Title", body: "pillar1Body" },
    { icon: "♥", title: "pillar2Title", body: "pillar2Body" },
    { icon: "◎", title: "pillar3Title", body: "pillar3Body" },
  ] as const;
  return (
    <section className="cosmos-section relative py-20 sm:py-28">
      <div className="relative site-container py-12 lg:py-14">
        <SectionHeading title={t("pillarsTitle")} />
        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {pillars.map((p) => (
            <CardShell key={p.title} className="p-8 text-center">
              <span className="text-3xl text-[var(--maroon)]" aria-hidden>
                {p.icon}
              </span>
              <h3 className="cosmos-heading mt-5 font-serif text-[22px] font-bold">{t(p.title)}</h3>
              <p className="cosmos-body mt-3 text-[14px] leading-relaxed">{t(p.body)}</p>
            </CardShell>
          ))}
        </div>
      </div>
    </section>
  );
}

function VedicBanner() {
  const { t } = useLanguage();
  const chips = [
    { key: "vedicZodiac" as const, topic: "12 Zodiac Signs" },
    { key: "vedicNakshatra" as const, topic: "27 Nakshatras" },
    { key: "vedicNavagraha" as const, topic: "9 Navagrahas" },
  ];
  return (
    <section className="relative min-h-[420px] overflow-hidden">
      <Image src={brandImages.vedicFloor} alt="" fill className="object-cover" sizes="100vw" aria-hidden />
      <div className="absolute inset-0 bg-[var(--maroon)]/88" />
      <div className="relative mx-auto flex min-h-[420px] max-w-[800px] flex-col items-center justify-center px-5 py-16 text-center text-white">
        <h2 className="font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-bold">{t("vedicTitle")}</h2>
        <p className="mt-5 max-w-[600px] text-[15px] leading-relaxed text-white/90 sm:text-[16px]">{t("vedicBody")}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => scrollToBookConsultation(chip.topic)}
              className="rounded-full border border-white/60 px-5 py-2 text-[13px] font-medium transition hover:border-[var(--at-yellow)] hover:bg-white/10 hover:text-[var(--at-yellow)]"
            >
              {t(chip.key)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function CoreExpertise() {
  const { t } = useLanguage();
  const items = [
    { icon: "✋", title: "palmTitle", body: "palmBody" },
    { icon: "#", title: "numerologyTitle", body: "numerologyBody" },
    { icon: "📜", title: "kundliMatchTitle", body: "kundliMatchBody" },
    { icon: "🧭", title: "vastuTitle", body: "vastuBody" },
  ] as const;
  return (
    <section className="cosmos-section py-20 sm:py-28">
      <div className="site-container py-12 lg:py-14">
        <SectionHeading title={t("coreTitle")} />
        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.title} className="cosmos-glass flex gap-5 rounded-2xl p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--at-yellow)]/15 text-xl text-[var(--at-yellow)]">
                {item.icon}
              </span>
              <div>
                <h3 className="cosmos-heading font-serif text-[20px] font-bold">{t(item.title)}</h3>
                <p className="cosmos-body mt-2 text-[14px] leading-relaxed">{t(item.body)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LifeGuidance() {
  const { t } = useLanguage();
  const cards = [
    { title: "familyTitle", body: "familyBody", image: brandImages.familyHarmony },
    { title: "careerEduTitle", body: "careerEduBody", image: brandImages.careerEducation },
    { title: "wealthTitle", body: "wealthBody", image: brandImages.wealthFinance },
  ] as const;
  return (
    <section className="cosmos-section py-20 sm:py-28">
      <div className="site-container py-12 lg:py-14">
        <SectionHeading title={t("lifeTitle")} />
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {cards.map((c) => (
            <div key={c.title} className="cosmos-glass overflow-hidden rounded-2xl">
              <div className="relative aspect-[4/3]">
                <Image src={c.image} alt={t(c.title)} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div className="p-6">
                <h3 className="cosmos-heading font-serif text-[20px] font-bold">{t(c.title)}</h3>
                <p className="cosmos-body mt-2 text-[14px] leading-relaxed">{t(c.body)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RitualsSection() {
  const { t } = useLanguage();
  const items = [
    { icon: "🔥", title: "pujaTitle", body: "pujaBody" },
    { icon: "💎", title: "gemTitle", body: "gemBody" },
    { icon: "🙏", title: "remediesTitle", body: "remediesBody" },
    { icon: "🌙", title: "tithiTitle", body: "tithiBody" },
  ] as const;
  return (
    <section className="cosmos-section py-20 sm:py-28">
      <div className="site-container grid gap-12 py-12 lg:grid-cols-2 lg:items-center lg:py-14">
        <div>
          <SectionHeading title={t("ritualsTitle")} />
          <ul className="ml-5 mt-8 space-y-6">
            {items.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="text-xl text-[var(--gold-dark)]">{item.icon}</span>
                <div>
                  <h3 className="cosmos-heading font-serif text-[18px] font-bold">{t(item.title)}</h3>
                  <p className="cosmos-body mt-1 text-[14px]">{t(item.body)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-hidden rounded-2xl border-2 border-[var(--gold)] shadow-[var(--shadow-lift)]">
          <div className="relative aspect-[4/3]">
            <Image src={brandImages.pujaRituals} alt="Puja rituals" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

function MissionQuote() {
  const { t } = useLanguage();

  return (
    <section className="cosmos-section relative py-24 sm:py-32">
      <blockquote className="relative mx-auto max-w-[800px] px-5 text-center">
        <span className="font-serif text-[72px] leading-none text-[var(--at-yellow)]/40" aria-hidden>
          &ldquo;
        </span>
        <p className="cosmos-hero-text -mt-8 font-serif text-[clamp(1.25rem,3vw,1.75rem)] italic leading-relaxed">
          {t("missionQuote")}
        </p>
        <footer className="cosmos-hero-muted mt-8 text-[15px] font-medium">{siteBrand.quoteAttribution}</footer>
      </blockquote>
    </section>
  );
}

function DiscoverSection() {
  const { t } = useLanguage();
  const items = [
    { title: "discover1Title", body: "discover1Body" },
    { title: "discover2Title", body: "discover2Body" },
    { title: "discover3Title", body: "discover3Body" },
  ] as const;
  return (
    <section id="discover" className="cosmos-section py-20 sm:py-28">
      <div className="site-container py-12 lg:py-14">
        <Eyebrow>{t("discoverEyebrow")}</Eyebrow>
        <SectionHeading title={t("discoverTitle")} subtitle={t("discoverSubtitle")} align="center" />
        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {items.map((item) => (
            <CardShell key={item.title} className="p-8">
              <h3 className="cosmos-heading font-serif text-[21px] font-bold">{t(item.title)}</h3>
              <p className="cosmos-body mt-3 text-[15px] leading-relaxed">{t(item.body)}</p>
            </CardShell>
          ))}
        </div>
      </div>
    </section>
  );
}

function HoroscopeStrip() {
  const { lang, t } = useLanguage();
  const [horoscope, setHoroscope] = useState<HoroscopeDaily | null>(null);
  const [loading, setLoading] = useState(false);
  const [sign, setSign] = useState<(typeof ZODIAC_SIGNS)[number]>("leo");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiClient
      .get(`/api/v1/rashifal/daily/${sign}`, { params: { lang } })
      .then((res) => {
        if (!cancelled) setHoroscope(res.data.data as HoroscopeDaily);
      })
      .catch(() => {
        if (!cancelled) setHoroscope({ sign, summary: t("horoscopeError") });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sign, lang, t]);

  return (
    <section id="horoscope" className="cosmos-section scroll-mt-28 py-10 sm:py-12">
      <div className="horo-sec demo-horo">
        <h2 className="font-display h2-underline text-[26px] font-bold text-white">
          {t("horoscopeTitle")}
        </h2>
        <p className="mt-3 text-[14px] text-[#e7d3ef]">{t("horoscopeSubtitle")}</p>
        <div className="signs mt-6 flex flex-wrap gap-2">
          {ZODIAC_SIGNS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSign(s)}
              className={`sign${sign === s ? " on" : ""}`}
            >
              {SIGN_LABELS[s][lang]}
            </button>
          ))}
        </div>
        <div className="horo-box mt-5" translate="no">
          <p className="text-[13px] font-semibold text-[var(--plum)]">
            {SIGN_LABELS[sign][lang]} · {loading ? t("horoscopeLoading") : horoscope?.summary ?? "…"}
          </p>
          {horoscope && !loading && (horoscope.mood || horoscope.color || horoscope.lucky_number) && (
            <div className="mt-3 flex flex-wrap gap-4 text-[13px] text-[var(--demo-muted)]">
              {horoscope.mood && (
                <span>
                  <strong className="text-[var(--plum)]">{t("horoscopeMood")}:</strong> {horoscope.mood}
                </span>
              )}
              {horoscope.color && (
                <span>
                  <strong className="text-[var(--plum)]">{t("horoscopeColor")}:</strong> {horoscope.color}
                </span>
              )}
              {horoscope.lucky_number && (
                <span>
                  <strong className="text-[var(--plum)]">{t("horoscopeLuckyNumber")}:</strong> {horoscope.lucky_number}
                </span>
              )}
              {horoscope.compatibility && (
                <span>
                  <strong className="text-[var(--plum)]">{t("horoscopeCompatibility")}:</strong> {horoscope.compatibility}
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            className="more mt-3 text-[13px] font-semibold text-[var(--plum-2)]"
            onClick={() => scrollToHomeSection("kundli")}
          >
            {t("fullHoro")}
          </button>
        </div>
      </div>
    </section>
  );
}

function KundliAudienceSection() {
  const { t } = useLanguage();
  const [orderOpen, setOrderOpen] = useState(false);
  const items = [
    { title: "kundliAud1Title", body: "kundliAud1Body" },
    { title: "kundliAud2Title", body: "kundliAud2Body" },
    { title: "kundliAud3Title", body: "kundliAud3Body" },
    { title: "kundliAud4Title", body: "kundliAud4Body" },
    { title: "kundliAud5Title", body: "kundliAud5Body" },
  ] as const;

  return (
    <section
      id="kundli"
      className="relative scroll-mt-[60px] border-y border-[var(--demo-line)] bg-[var(--t-lav)] py-14 text-[var(--text-primary)] sm:py-20"
    >
      <div className="site-container w-full">
        <h2 className="font-display h2-underline center mx-auto text-center text-[clamp(1.5rem,3.5vw,2.1rem)] font-bold leading-tight text-[var(--plum)]">
          {t("kundliAudienceTitle")}
        </h2>
        <p className="mx-auto mt-5 max-w-[820px] text-center text-[15px] leading-relaxed text-[var(--demo-muted)] sm:text-[16px]">
          {t("kundliAudienceIntro")}
        </p>

        <div className="mt-12 grid items-center gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-10 xl:gap-14">
          <div className="relative w-full overflow-hidden rounded-[16px] border border-[rgba(201,160,74,0.25)] bg-white shadow-[0_8px_32px_rgba(75,15,79,0.1)]">
            <ServicesOrbitVisual compact />
          </div>

          <div className="flex h-full min-h-0 flex-col">
            <ol className="relative flex flex-1 flex-col justify-between pl-2 lg:min-h-0 lg:py-1">
              <span
                className="absolute left-[15px] top-4 bottom-4 hidden w-0 border-l-2 border-dashed border-[var(--maroon)]/30 lg:block"
                aria-hidden
              />
              {items.map((item, index) => (
                <li
                  key={item.title}
                  className="relative flex flex-1 gap-5 py-3 first:pt-0 last:pb-0 lg:items-start lg:py-4"
                >
                  {index < items.length - 1 && (
                    <span
                      className="absolute left-[15px] top-8 bottom-0 w-0 border-l-2 border-dashed border-[var(--maroon)]/25 lg:hidden"
                      aria-hidden
                    />
                  )}
                  <span
                    className="relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--plum)] text-[14px] font-bold text-white"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="font-display text-[17px] font-bold text-[var(--plum)] sm:text-[18px]">{t(item.title)}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--demo-muted)] sm:text-[15px]">{t(item.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setOrderOpen(true)}
              className="demo-btn-amber mt-8 w-full max-w-[320px] shrink-0 self-center rounded-full px-8 py-3.5 text-[15px] font-bold transition hover:-translate-y-0.5 lg:mt-auto lg:self-start"
            >
              {t("kundliAudienceCta")}
            </button>
          </div>
        </div>
      </div>
      {orderOpen && <KundliOrderModal onClose={() => setOrderOpen(false)} />}
    </section>
  );
}

function KundliSection() {
  const user = useAuthStore((s) => s.user);
  const { openSignUp } = useAuthUi();
  const { t } = useLanguage();
  const [birth, setBirth] = useState(emptyBirthDetails);
  const [chart, setChart] = useState<KundliChartResult | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!birth.date || !birth.place) {
      setStatus(t("kundliDatePlaceRequired"));
      return;
    }
    setBusy(true);
    setStatus(null);
    setChart(null);
    try {
      const { data } = await apiClient.post("/api/v1/kundli/chart", {
        name: birth.name,
        date: birth.date,
        time: birth.time || "12:00",
        place: birth.place,
      });
      setChart(data.data as KundliChartResult);
      setStatus(null);
      if (user) {
        await apiClient.post("/api/v1/kundli/requests", {
          name: birth.name,
          dob: birth.date,
          place: birth.place,
          time: birth.time,
        });
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("kundliChartError");
      setStatus(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="kundli-chart" className="cosmos-section scroll-mt-28 py-20 sm:py-28">
      <div className="site-container grid gap-14 py-12 lg:grid-cols-2 lg:items-start lg:py-14">
        <div>
          <Eyebrow>{t("kundliEyebrow")}</Eyebrow>
          <h2 className="cosmos-heading mt-3 font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-bold">{t("kundliTitle")}</h2>
          <p className="cosmos-body mt-4 text-[16px] leading-relaxed">{t("kundliBody")}</p>
          <p className="cosmos-body mt-3 text-[14px] leading-relaxed">
            Looking for a deeper interpretation? Book a personal Kundli analysis consultation with Alok Ji Parivar to discuss your birth chart and individual questions.
          </p>
          <BtnOutline type="button" className="mt-5" onClick={() => scrollToBookConsultation("Personal Kundli Consultation")}>
            Book Personal Kundli Analysis
          </BtnOutline>
          {chart && (
            <CosmosGlass className="mt-8 p-6">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--at-yellow)]">{t("kundliChartLabel")}</p>
              <p className="cosmos-heading mt-2 font-serif text-[18px]">
                {t("kundliMoon")}: {chart.highlights.moon_sign ?? "—"} · {t("kundliLagna")}: {chart.highlights.ascendant ?? "—"}
              </p>
              {chart.sandbox ? (
                <p className="cosmos-body mt-2 text-[12px] text-amber-200/80">{t("kundliDemo")}</p>
              ) : (
                <p className="cosmos-body mt-2 text-[12px] text-emerald-200/80">
                  {t("kundliLive")}
                  {formatAstrologyProvider(chart.provider)
                    ? ` · ${formatAstrologyProvider(chart.provider)}`
                    : ""}
                </p>
              )}
              <div className="mt-5 flex justify-center rounded-xl bg-[var(--cream-pill)] p-4">
                <NorthIndianChart
                  planets={chart.planets}
                  lagnaSign={chart.highlights.ascendant}
                  location={chart.location}
                />
              </div>
              <details className="mt-5 group">
                <summary className="cursor-pointer text-[13px] font-medium text-[var(--at-yellow)]/90 hover:text-[var(--at-yellow)]">
                  {t("kundliViewTable")}
                </summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[280px] text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[var(--separator)] text-[var(--at-yellow)]/80">
                        <th className="py-2 pr-4">{t("kundliPlanet")}</th>
                        <th className="py-2 pr-4">{t("kundliSign")}</th>
                        <th className="py-2">{t("kundliDegree")}</th>
                      </tr>
                    </thead>
                    <tbody className="cosmos-body">
                      {chart.planets.map((p) => (
                        <tr key={p.name} className="border-b border-[var(--separator)]">
                          <td className="py-2 pr-4 font-medium">
                            {p.name}
                            {p.retrograde ? " ℞" : ""}
                          </td>
                          <td className="py-2 pr-4">{p.sign}</td>
                          <td className="py-2 tabular-nums">{p.degree}°</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </CosmosGlass>
          )}
        </div>
        <CosmosGlass>
          <form onSubmit={onSubmit} className="p-8 sm:p-10">
            <BirthDetailsFields value={birth} onChange={setBirth} idPrefix="kundli" />
            {status && <p className="cosmos-body mt-5 text-[14px] text-amber-200/90">{status}</p>}
            <BtnPrimary type="submit" disabled={busy} className="mt-8 w-full normal-case tracking-normal">
              {busy ? t("kundliGenerating") : t("kundliGenerate")}
            </BtnPrimary>
            {!user && (
              <button
                type="button"
                className="cosmos-body mt-4 w-full text-center text-[13px] underline hover:text-[var(--at-yellow)]"
                onClick={() => openSignUp()}
              >
                {t("kundliSavePrompt")}
              </button>
            )}
          </form>
        </CosmosGlass>
      </div>
    </section>
  );
}

function MatchSection() {
  const { t } = useLanguage();
  const [personA, setPersonA] = useState(emptyBirthDetails);
  const [personB, setPersonB] = useState(emptyBirthDetails);
  const [result, setResult] = useState<MatchmakingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!personA.date || !personA.place || !personB.date || !personB.place) {
      setError(t("matchBothRequired"));
      return;
    }
    setBusy(true);
    setResult(null);
    setError(null);
    try {
      const { data } = await apiClient.post("/api/v1/matchmaking/score", {
        person_a: {
          name: personA.name,
          date: personA.date,
          time: personA.time || "12:00",
          place: personA.place,
        },
        person_b: {
          name: personB.name,
          date: personB.date,
          time: personB.time || "12:00",
          place: personB.place,
        },
      });
      setResult(data.data as MatchmakingResult);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("matchChartError");
      setError(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="matchmaking" className="cosmos-section scroll-mt-28 py-20 sm:py-28">
      <div className="site-container py-12 lg:py-14">
        <div className="mx-auto max-w-3xl text-center lg:max-w-none lg:text-left">
          <Eyebrow>{t("matchEyebrow")}</Eyebrow>
          <h2 className="cosmos-heading mt-3 font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-bold">{t("matchTitle")}</h2>
          <p className="cosmos-body mt-4 text-[16px]">{t("matchBody")}</p>
          <p className="cosmos-body mt-3 text-[14px]">
            A Guna Milan score is only one component of traditional marriage astrology. Book a personal consultation to discuss planetary placements and compatibility considerations in both birth charts.
          </p>
          <BtnOutline type="button" className="mt-5" onClick={() => scrollToBookConsultation("Marriage Astrology Consultation")}>
            Book Marriage Astrology Consultation
          </BtnOutline>
          <div className="mt-8 flex justify-center gap-8 text-center">
            {[
              ["18+", "matchMinHarmony"],
              ["25+", "matchIdeal"],
              ["30+", "matchExceptional"],
            ].map(([n, labelKey]) => (
              <div key={n}>
                <p className="font-serif text-[28px] font-bold text-[var(--accent-blue)]">{n}</p>
                <p className="cosmos-body text-[12px]">{t(labelKey as "matchMinHarmony")}</p>
              </div>
            ))}
          </div>
        </div>
        <CosmosGlass className="mt-14 w-full">
          <form onSubmit={onSubmit} className="p-8 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <p className="mb-4 font-serif text-[18px] font-bold text-[var(--at-yellow)]">{t("matchPersonA")}</p>
                <BirthDetailsFields value={personA} onChange={setPersonA} idPrefix="match-a" />
              </div>
              <div>
                <p className="mb-4 font-serif text-[18px] font-bold text-[var(--at-yellow)]">{t("matchPersonB")}</p>
                <BirthDetailsFields value={personB} onChange={setPersonB} idPrefix="match-b" />
              </div>
            </div>
            {error && <p className="cosmos-body mt-6 text-[14px] text-amber-200/90">{error}</p>}
            <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
              <BtnPrimary type="submit" disabled={busy} className="w-full normal-case tracking-normal sm:w-auto">
                {busy ? t("matchCalculating") : t("matchCalculate")}
              </BtnPrimary>
              {result && (
                <div className="text-center sm:text-right">
                  <p className="cosmos-heading font-serif text-[32px] font-bold tabular-nums">
                    {result.total_score}
                    <span className="cosmos-body ml-1 text-[18px] font-normal">/ {result.out_of}</span>
                  </p>
                  <p className="cosmos-body text-[13px]">{result.percentage}% · {result.interpretation}</p>
                  {result.sandbox ? (
                    <p className="mt-1 text-[12px] text-amber-200/80">{t("matchDemo")}</p>
                  ) : (
                    <p className="mt-1 text-[12px] text-emerald-200/80">
                      {t("matchLive")}
                      {formatAstrologyProvider(result.provider)
                        ? ` · ${formatAstrologyProvider(result.provider)}`
                        : ""}
                    </p>
                  )}
                </div>
              )}
            </div>
            {result && result.kootas.length > 0 && (
              <div className="mt-8 overflow-x-auto border-t border-[var(--separator)] pt-8">
                <table className="w-full min-w-[320px] text-left text-[13px]">
                  <thead>
                    <tr className="text-[var(--at-yellow)]/80">
                      <th className="pb-2 pr-4">{t("matchKoota")}</th>
                      <th className="pb-2">{t("matchScore")}</th>
                    </tr>
                  </thead>
                  <tbody className="cosmos-body">
                    {result.kootas.map((k) => (
                      <tr key={k.name} className="border-t border-[var(--separator)]">
                        <td className="py-2 pr-4">{k.name}</td>
                        <td className="py-2 tabular-nums">
                          {k.score} / {k.out_of}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </form>
        </CosmosGlass>
      </div>
    </section>
  );
}


function StoreSection() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  useEffect(() => {
    apiClient
      .get("/api/v1/ecommerce/products/filters")
      .then((res) => {
        const data = res.data.data as { products: StoreProduct[] };
        setProducts(
          (data.products ?? []).map((r) => ({
            ...r,
            stock: Number(r.stock) || 0,
          })),
        );
      })
      .catch(() => setProducts([]));
  }, []);

  const grouped = groupStoreProducts(products).slice(0, 12);

  const cardLabels = {
    viewProduct: t("storeOpenShop"),
    inStock: t("storeInStock"),
    outOfStock: t("storeOutOfStock"),
    notify: t("storeNotify"),
  };

  return (
    <section id="store" className="cosmos-section py-20 sm:py-28">
      <div className="site-container py-12 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionHeading title={t("storeTitle")} subtitle={t("storeSubtitle")} />
          </div>
          <div className="flex flex-wrap gap-2">
            {cartCount > 0 && (
              <>
                <Link href="/store/cart" className="btn-ghost-gold rounded-full px-5 py-2.5 text-[14px] font-medium">
                  {t("storeViewCart")} ({cartCount})
                </Link>
                <Link href="/store/checkout?from=cart" className="btn-gold rounded-full px-5 py-2.5 text-[14px] font-bold">
                  {t("storeCheckout")}
                </Link>
              </>
            )}
            <Link href="/shop" className="btn-gold rounded-full px-5 py-2.5 text-[14px] font-bold">
              {t("storeViewAll")}
            </Link>
          </div>
        </div>

        <div className="relative mt-10">
          <div
            className="shop-product-strip -mx-1 flex gap-4 overflow-x-auto px-1 pb-3 pt-1"
            style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
          >
            {grouped.length === 0 && (
              <p className="cosmos-body w-full py-8 text-center text-[15px]">{t("storeNoMatch")}</p>
            )}
            {grouped.map((variants) => (
              <div key={variants[0]?.product_group || variants[0]?.id} className="snap-start">
                <StoreProductCard
                  variants={variants}
                  labels={cardLabels}
                  hrefOverride="/shop"
                  compact
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AstrologersSection() {
  const [rows, setRows] = useState<Astro[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [payAdvisor, setPayAdvisor] = useState<Astro | null>(null);
  const [chatNotice, setChatNotice] = useState<string | null>(null);
  const user = useAuthStore((s) => s.user);
  const { openSignIn } = useAuthUi();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    const load = () => {
      apiClient
        .get("/api/v1/live-chat/astrologers")
        .then((res) => setRows(res.data.data as Astro[]))
        .catch(() => setRows([]));
    };
    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const setBookingContact = useWhatsAppContactStore((s) => s.setBookingContact);

  async function openConversation(astrologerId: string) {
    if (!user) {
      openSignIn();
      return;
    }
    const advisor = rows.find((r) => r.id === astrologerId);
    const wa = advisorWhatsAppUrl(advisor);
    if (wa) setBookingContact(wa, `WhatsApp ${advisor?.full_name ?? "advisor"}`);
    setChatNotice(null);
    if (advisor && advisor.is_online === false) {
      setChatNotice("This astrologer is busy right now.");
      return;
    }
    setOpeningId(astrologerId);
    try {
      const accessRes = await apiClient.get("/api/v1/live-chat/access", {
        params: { astrologer_id: astrologerId },
      });
      const access = accessRes.data.data as { has_access: boolean };
      if (!access.has_access) {
        setPayAdvisor(advisor ?? null);
        setOpeningId(null);
        return;
      }
      const { data } = await apiClient.post("/api/v1/live-chat/sessions", null, { params: { astrologer_id: astrologerId } });
      router.push(`/chat/${data.data.room_code as string}`);
    } catch (err) {
      setChatNotice(apiErrorMessage(err, "Could not start this conversation."));
      setOpeningId(null);
    }
  }

  async function onChatPaid() {
    if (!payAdvisor) return;
    const id = payAdvisor.id;
    setPayAdvisor(null);
    setOpeningId(id);
    try {
      const { data } = await apiClient.post("/api/v1/live-chat/sessions", null, { params: { astrologer_id: id } });
      router.push(`/chat/${data.data.room_code as string}`);
    } catch (err) {
      setChatNotice(apiErrorMessage(err, "Payment received but chat could not start. Please try again."));
      setOpeningId(null);
    }
  }

  const bandColors = ["#f59e0b", "#0f8b8d", "#3949ab", "#d6246e", "#8e44ad", "#2e9e5b"];

  return (
    <section id="advisors" className="cosmos-section py-14 sm:py-18">
      <div className="site-container">
        <h2 className="font-display h2-underline text-[clamp(1.5rem,3vw,2rem)] font-bold text-[var(--plum)]">
          {t("advisorsTitle")}
        </h2>
        <p className="mt-3 text-[14px] text-[var(--demo-muted)]">{t("advisorsSubtitle")}</p>
        <p className="mt-2 text-[13px] text-[var(--demo-muted)]">
          Conversation is ₹100 for 15 minutes. Pay ₹100 before each conversation. Every 15 minutes there is a break.
        </p>
        {chatNotice && <p className="mt-2 text-[13px] text-[#9a3412]">{chatNotice}</p>}
        {user && (
          <div className="mt-6">
            <Link href="/chat" className="demo-btn-amber inline-flex rounded-full px-6 py-2.5 text-[14px] font-semibold">
              {t("openChatWindow")}
            </Link>
          </div>
        )}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.length === 0 && (
            <div className="cosmos-glass rounded-[16px] p-8 text-center sm:col-span-2 lg:col-span-3">
              <p className="text-[15px] text-[var(--demo-muted)]">
                {user ? t("advisorsEmptySignedIn") : t("advisorsEmptyGuest")}
              </p>
              {user ? (
                <Link href="/chat" className="mt-4 inline-block text-[14px] font-semibold text-[var(--magenta)] underline">
                  {t("advisorsGoToMessages")}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openSignIn()}
                  className="mt-4 rounded-full bg-[var(--plum)] px-6 py-2.5 text-[14px] font-medium text-white"
                >
                  {t("signInToChat")}
                </button>
              )}
            </div>
          )}
          {rows.map((a, i) => (
            <article key={a.id} className="demo-adv">
              <div
                className="adv-band"
                style={{
                  background: `linear-gradient(90deg, ${bandColors[i % bandColors.length]}, ${bandColors[i % bandColors.length]}cc), url(/img/mandala.jpg) center / cover`,
                }}
              />
              <div className="adv-body">
                <div className="avatar-wrap" style={{ color: bandColors[i % bandColors.length] }}>
                  <AvatarBubble name={a.full_name} email={a.email} imageUrl={a.avatar_url} size={48} />
                </div>
                <div className="adv-txt min-w-0 flex-1">
                  <b>{a.full_name ?? t("advisorDefault")}</b>
                  <p className="muted">
                    {a.is_online ? (
                      <>
                        <span className="live-dot" aria-hidden /> Online
                      </>
                    ) : (
                      "Busy"
                    )}
                  </p>
                  {a.astrologer_bio ? <p className="muted line-clamp-2">{a.astrologer_bio}</p> : null}
                  {a.consultation_fee_inr || a.online_consultation_fee_inr || a.offline_consultation_fee_inr ? (
                    <p className="mt-1 text-[13px] font-semibold text-[var(--magenta)]">
                      {a.online_consultation_fee_inr || a.consultation_fee_inr
                        ? `Online ₹${(a.online_consultation_fee_inr ?? a.consultation_fee_inr)!.toLocaleString("en-IN")}`
                        : null}
                      {(a.online_consultation_fee_inr || a.consultation_fee_inr) &&
                      (a.offline_consultation_fee_inr || a.consultation_fee_inr)
                        ? " · "
                        : null}
                      {a.offline_consultation_fee_inr || a.consultation_fee_inr
                        ? `Offline ₹${(a.offline_consultation_fee_inr ?? a.consultation_fee_inr)!.toLocaleString("en-IN")}`
                        : null}
                    </p>
                  ) : (
                    <p className="muted mt-1 text-[12px]">{t("feeRequired")}</p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <BtnPrimary
                    disabled={openingId === a.id || !a.bookable || a.is_online === false}
                    onClick={() => void openConversation(a.id)}
                    className="btn-sm shrink-0 normal-case tracking-normal disabled:opacity-50"
                  >
                    {openingId === a.id
                      ? t("opening")
                      : a.is_online === false
                        ? "Busy"
                        : a.bookable
                          ? t("openConversation")
                          : t("chatDisabled")}
                  </BtnPrimary>
                  {advisorWhatsAppUrl(a) && (
                    <a
                      href={advisorWhatsAppUrl(a) ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        const wa = advisorWhatsAppUrl(a);
                        if (wa) setBookingContact(wa, `WhatsApp ${a.full_name ?? "advisor"}`);
                      }}
                      className="text-[12px] font-semibold text-[#128C7E] underline-offset-2 hover:underline"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {payAdvisor && (
          <ChatPayModal advisor={payAdvisor} onClose={() => setPayAdvisor(null)} onPaid={() => void onChatPaid()} />
        )}
      </div>
    </section>
  );
}

function PanchangSection() {
  const { t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);
  const [onDate, setOnDate] = useState(today);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);
    apiClient
      .get(`/api/v1/panchang/${onDate}`)
      .then((res) => {
        if (!cancelled) setData(res.data.data as Record<string, unknown>);
      })
      .catch(() => {
        if (!cancelled) {
          setData(null);
          setErr(t("panchangError"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [onDate]);

  return (
    <section id="panchang" className="cosmos-section py-20 sm:py-24">
      <div className="site-container py-12 lg:py-14">
        <SectionHeading title={t("panchangTitle")} subtitle={t("panchangSubtitle")} />
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <label className="cosmos-body text-[14px]">
            {t("panchangDate")}{" "}
            <input
              type="date"
              value={onDate}
              onChange={(e) => setOnDate(e.target.value)}
              className="ml-2 rounded-lg border border-[var(--gold-border)] bg-white/80 px-3 py-2 text-[var(--text-primary)]"
            />
          </label>
        </div>
        <CardShell className="mt-8 p-6 sm:p-8">
          {loading && <p className="cosmos-body text-[15px]">{t("panchangLoading")}</p>}
          {!loading && err && <p className="cosmos-body text-[15px] text-amber-200">{err}</p>}
          {!loading && data && (
            <div className="cosmos-body space-y-4 text-[15px]">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--at-yellow)]">{t("panchangTithi")}</p>
                <p className="mt-1 font-serif text-[20px] font-bold">{String(data.tithi ?? "—")}</p>
                {data.paksha ? <p className="text-[13px] text-[var(--text-muted)]">{String(data.paksha)} {t("panchangPaksha")}</p> : null}
                {data.tithi_detail ? <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">{String(data.tithi_detail)}</p> : null}
              </div>
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--at-yellow)]">{t("panchangNakshatra")}</p>
                <p className="mt-1 font-serif text-[20px] font-bold">{String(data.nakshatra ?? "—")}</p>
                {data.nakshatra_detail ? (
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">{String(data.nakshatra_detail)}</p>
                ) : null}
              </div>
              {data.sandbox ? (
                <p className="text-[12px] text-amber-200/80">{t("panchangDemo")}</p>
              ) : (
                <p className="text-[12px] text-emerald-200/80">
                  {t("panchangLive")}
                  {formatAstrologyProvider(
                    typeof data.provider === "string" ? data.provider : null,
                  )
                    ? ` · ${formatAstrologyProvider(
                        typeof data.provider === "string" ? data.provider : null,
                      )}`
                    : ""}
                </p>
              )}
            </div>
          )}
        </CardShell>
      </div>
    </section>
  );
}

type AvailSlot = CalendarSlot;

function BookSection() {
  const user = useAuthStore((s) => s.user);
  const { openSignIn, openSignUp } = useAuthUi();
  const { t, lang } = useLanguage();
  const [astrologers, setAstrologers] = useState<Astro[]>([]);
  const [astrologerId, setAstrologerId] = useState("");
  const [mode, setMode] = useState<"online" | "offline">("online");
  const [availSlots, setAvailSlots] = useState<AvailSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [availabilitySlotId, setAvailabilitySlotId] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [serviceTopic, setServiceTopic] = useState("");
  const [packageId, setPackageId] = useState<string | null>(null);
  const selectedPackage = directConsultationById(packageId);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<{ title: string; detail: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paidEntitlementId, setPaidEntitlementId] = useState<string | null>(null);
  const [canBookPaid, setCanBookPaid] = useState(false);
  const [autoBookAfterPay, setAutoBookAfterPay] = useState(false);
  const [advisorsLoading, setAdvisorsLoading] = useState(true);

  const fieldClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[15px] text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-[var(--maroon)] focus:outline-none focus:ring-1 focus:ring-[var(--maroon)]";

  useEffect(() => {
    const topic = consumeBookingTopic();
    if (topic) setServiceTopic(topic);
    const pkg = consumeBookingPackage();
    if (pkg) setPackageId(pkg);
    const onTopic = (event: Event) => {
      const detail = (event as CustomEvent<{ topic?: string | null; packageId?: string | null }>).detail;
      if (detail?.topic) setServiceTopic(detail.topic);
      setPackageId(detail?.packageId ?? null);
    };
    window.addEventListener("astro-booking-topic", onTopic);
    return () => window.removeEventListener("astro-booking-topic", onTopic);
  }, []);

  useEffect(() => {
    if (!user) {
      setCanBookPaid(false);
      setPaidEntitlementId(null);
    }
  }, [user]);

  const onConsultationPaid = useCallback((canBook: boolean, id: string | null) => {
    setCanBookPaid(canBook);
    setPaidEntitlementId(id);
  }, []);

  function scrollToPayment() {
    document.getElementById("consultation-pay")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  useEffect(() => {
    let cancelled = false;
    setAdvisorsLoading(true);
    apiClient
      .get("/api/v1/live-chat/astrologers")
      .then((res) => {
        if (cancelled) return;
        const list = res.data.data as Astro[];
        setAstrologers(list);
        setAstrologerId((prev) => {
          if (prev && list.some((a) => a.id === prev)) return prev;
          const first = list.find((a) => a.bookable) ?? list[0];
          return first?.id ?? "";
        });
      })
      .catch(() => {
        if (!cancelled) setAstrologers([]);
      })
      .finally(() => {
        if (!cancelled) setAdvisorsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user, phone]);

  useEffect(() => {
    if (!user || !astrologerId) {
      setAvailSlots([]);
      setAvailabilitySlotId("");
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    setAvailabilitySlotId("");
    apiClient
      .get("/api/v1/bookings/slot-calendar", { params: { astrologer_id: astrologerId, mode } })
      .then((res) => {
        if (!cancelled) {
          const list = res.data.data as AvailSlot[];
          setAvailSlots(list);
          setAvailabilitySlotId((prev) => {
            if (prev && list.some((s) => s.id === prev && s.status === "free")) return prev;
            return "";
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailSlots([]);
          setAvailabilitySlotId("");
        }
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, astrologerId, mode]);

  const slotsForMode = availSlots;
  const hasPublishedSlots = slotsForMode.length > 0;
  const hasFreeSlots = slotsForMode.some((s) => s.status === "free");
  const setBookingContact = useWhatsAppContactStore((s) => s.setBookingContact);
  const selectedAdvisor = astrologers.find((a) => a.id === astrologerId);

  useEffect(() => {
    if (selectedAdvisor?.whatsapp_url) {
      setBookingContact(
        selectedAdvisor.whatsapp_url,
        `WhatsApp ${selectedAdvisor.full_name ?? "advisor"}`,
      );
    } else {
      setBookingContact(null);
    }
    return () => setBookingContact(null);
  }, [selectedAdvisor?.id, selectedAdvisor?.whatsapp_url, selectedAdvisor?.full_name, setBookingContact]);

  function openAuthForBooking(kind: "signin" | "signup") {
    markBookingReturn();
    if (kind === "signup") openSignUp();
    else openSignIn();
  }

  async function refreshPaymentAccess() {
    try {
      const { data } = await apiClient.get("/api/v1/bookings/consultation/status", {
        params: packageId ? { package_code: packageId } : undefined,
      });
      const row = data.data as { can_book: boolean; entitlement_id: string | null };
      setCanBookPaid(row.can_book);
      setPaidEntitlementId(row.entitlement_id);
      return row;
    } catch {
      setCanBookPaid(false);
      setPaidEntitlementId(null);
      return null;
    }
  }

  useEffect(() => {
    if (!user) return;
    void refreshPaymentAccess();
    // Refresh booking access when the selected fixed-price package changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packageId, user?.id]);

  async function confirmBooking() {
    if (!user) {
      openAuthForBooking("signin");
      return;
    }
    if (!canBookPaid) {
      if (!hasFreeSlots) {
        setError(t("bookErrNoSlots"));
        return;
      }
      if (!availabilitySlotId) {
        setError(t("bookErrPickSlot"));
        return;
      }
      setError(t("bookErrPayFirst"));
      scrollToPayment();
      return;
    }
    if (!astrologerId || !phone.trim()) {
      setError(t("bookErrAdvisorPhone"));
      return;
    }
    if (!availabilitySlotId) {
      setError(hasPublishedSlots ? t("bookErrPickSlot") : t("bookErrNoSlots"));
      return;
    }
    const picked = slotsForMode.find((s) => s.id === availabilitySlotId);
    if (!picked || picked.status !== "free") {
      setError(t("bookErrSlotTaken"));
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const access = await refreshPaymentAccess();
      if (!access?.can_book) {
        setError(
          access?.entitlement_id
            ? t("bookErrPaymentUsed")
            : t("bookErrPayFirst"),
        );
        scrollToPayment();
        return;
      }
      const payload: Record<string, unknown> = {
        astrologer_id: astrologerId,
        mode,
        availability_slot_id: availabilitySlotId,
        customer_phone: phone.trim(),
        customer_notes: notes.trim() || undefined,
        service_topic: serviceTopic.trim() || undefined,
        duration_minutes: 30,
        package_code: packageId || undefined,
      };
      if (access.entitlement_id) payload.entitlement_id = access.entitlement_id;
      const { data } = await apiClient.post("/api/v1/bookings", payload);
      const row = data.data as {
        meeting_link?: string | null;
        mode: string;
        slot_start: string;
        service_topic?: string | null;
      };
      const when = formatBookingWhen(row.slot_start, lang === "hi" ? "hi-IN" : undefined);
      const topic = row.service_topic || serviceTopic || t("bookConsultationDefault");
      const detail =
        row.mode === "online" && row.meeting_link
          ? `${topic} — ${when}. ${row.meeting_link}`
          : `${topic} — ${when}`;

      setError(null);
      setSuccess({
        title: t("bookSuccessTitle"),
        detail,
      });
      window.dispatchEvent(new Event("astro-notifications-updated"));
      setNotes("");
      setAvailabilitySlotId("");
      document.getElementById("book-success")?.scrollIntoView({ behavior: "smooth", block: "center" });

      void refreshPaymentAccess().then(() => {
        window.dispatchEvent(new Event("astro-consultation-status-updated"));
      });
      void apiClient
        .get("/api/v1/bookings/slot-calendar", { params: { astrologer_id: astrologerId, mode } })
        .then((res) => setAvailSlots(res.data.data as AvailSlot[]))
        .catch(() => {});
    } catch (err) {
      const msg = apiErrorMessage(err, t("bookErrBookFailed"));
      const code = extractApiErrorCode(err);
      setError(code === "conflict" || msg.toLowerCase().includes("no longer available") ? t("bookErrSlotTaken") : msg);
      if (code === "conflict" || msg.toLowerCase().includes("no longer available") || msg.toLowerCase().includes("just booked")) {
        setAvailabilitySlotId("");
        void apiClient
          .get("/api/v1/bookings/slot-calendar", { params: { astrologer_id: astrologerId, mode } })
          .then((res) => setAvailSlots(res.data.data as AvailSlot[]))
          .catch(() => {});
      }
      if (msg.toLowerCase().includes("already used")) {
        await refreshPaymentAccess();
        window.dispatchEvent(new Event("astro-consultation-status-updated"));
      }
    } finally {
      setBusy(false);
    }
  }

  const confirmBookingRef = useRef(confirmBooking);
  confirmBookingRef.current = confirmBooking;

  useEffect(() => {
    function onJustPaid() {
      setAutoBookAfterPay(true);
    }
    window.addEventListener("astro-consultation-just-paid", onJustPaid);
    return () => window.removeEventListener("astro-consultation-just-paid", onJustPaid);
  }, []);

  useEffect(() => {
    if (!autoBookAfterPay || busy || success) return;
    if (!user || !canBookPaid || !astrologerId || !phone.trim() || !availabilitySlotId) return;
    setAutoBookAfterPay(false);
    void confirmBookingRef.current();
  }, [autoBookAfterPay, user, canBookPaid, astrologerId, phone, availabilitySlotId, busy, success]);

  async function submitBooking(e: FormEvent) {
    e.preventDefault();
    await confirmBooking();
  }

  return (
    <section id="book" className="cosmos-section py-20 sm:py-28">
      <div className="site-container relative py-12">
        <h2 className="cosmos-heading text-center font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-bold">{t("bookTitle")}</h2>
        <p className="cosmos-body mt-4 text-center text-[16px]">{t("bookSubtitle")}</p>

        {success && (
          <div className="mt-8 rounded-2xl border border-emerald-400/40 bg-emerald-950/40 px-5 py-4 text-center ring-1 ring-emerald-400/30">
            <p className="text-[18px] font-semibold text-emerald-200">{success.title}</p>
            <p className="cosmos-body mt-2 text-[14px] text-emerald-100/90">{success.detail}</p>
          </div>
        )}

        {!user ? (
          <CardShell className="relative mt-10 p-8 sm:p-10">
            <div className="text-left">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--at-yellow)]">{t("bookStepChooseAdvisor")}</p>
              <p className="cosmos-body mt-2 text-[14px] text-[var(--text-secondary)]">{t("bookStepChooseHint")}</p>
              <div className="mt-6">
                <AdvisorSelectGrid
                  advisors={astrologers}
                  value={astrologerId}
                  onChange={setAstrologerId}
                  loading={advisorsLoading}
                  variant="light"
                />
              </div>
            </div>
            <div className="mt-8 text-center">
              <p className="text-[18px] font-semibold text-[var(--text-primary)]">{t("signInToBook")}</p>
              <p className="cosmos-body mt-3 text-[15px]">{t("signInToBookBody")}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <BtnPrimary type="button" onClick={() => openAuthForBooking("signin")} className="normal-case tracking-normal">
                  {t("signIn")}
                </BtnPrimary>
                <BtnOutline type="button" onClick={() => openAuthForBooking("signup")} className="normal-case tracking-normal">
                  {t("createAccount")}
                </BtnOutline>
              </div>
            </div>
          </CardShell>
        ) : (
          <div className="relative mt-10">
            <p className="mb-6 text-center text-[14px] text-[var(--text-secondary)] lg:text-left">
              {t("bookSignedInAs")}{" "}
              <span className="font-semibold text-[var(--text-primary)]">{user.email}</span>
            </p>

            <div className="mb-8 rounded-2xl border border-[var(--gold-border)] bg-white/70 p-6 backdrop-blur-sm sm:p-8" id="book-advisor-grid">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--at-yellow)]">{t("bookStepChooseAdvisor")}</p>
              <p className="cosmos-body mt-2 text-[14px] text-[var(--text-secondary)]">{t("bookStepChooseHint")}</p>
              <div className="mt-6">
                <AdvisorSelectGrid
                  advisors={astrologers}
                  value={astrologerId}
                  onChange={setAstrologerId}
                  loading={advisorsLoading}
                  variant="light"
                />
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2 lg:items-start xl:gap-10">
              <form
                onSubmit={(e) => void submitBooking(e)}
                className={`order-1 space-y-5 rounded-2xl border border-[var(--gold-border)] bg-white p-6 text-left shadow-xl transition sm:p-8 ${
                  canBookPaid ? "" : "opacity-90"
                }`}
              >
            <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--maroon)]">{t("bookStepPickSlot")}</p>
            {!canBookPaid && hasFreeSlots && (
              <p className="rounded-lg bg-sky-50 px-3 py-2 text-[14px] text-sky-900">
                {t("bookPickSlotBeforePay")}
              </p>
            )}
            {!canBookPaid && !hasFreeSlots && !slotsLoading && astrologerId && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-[14px] text-amber-900">{t("payNoSlotsYet")}</p>
            )}
            {canBookPaid && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[14px] text-emerald-900">{t("bookPaidPickSlot")}</p>
            )}
            {serviceTopic && (
              <div className="rounded-xl border border-[var(--at-yellow)]/50 bg-[var(--at-yellow)]/15 px-4 py-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]">{t("bookConsultTopic")}</p>
                <p className="mt-1 text-[15px] text-gray-900">{serviceTopic}</p>
                {selectedPackage && (
                  <p className="mt-1 text-[14px] font-semibold text-[var(--maroon)]">₹{selectedPackage.price} only</p>
                )}
                {packageId && (
                  <button
                    type="button"
                    className="mt-2 text-[12px] font-semibold text-[var(--maroon)] underline"
                    onClick={() => {
                      setPackageId(null);
                      setServiceTopic("");
                    }}
                  >
                    Book a regular consultation instead
                  </button>
                )}
              </div>
            )}
            <div>
              {selectedAdvisor ? (
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <AvatarBubble
                    name={selectedAdvisor.full_name}
                    email={selectedAdvisor.email}
                    imageUrl={selectedAdvisor.avatar_url}
                    size={56}
                    ring
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-gray-500">{t("bookAdvisor")}</p>
                    <p className="truncate text-[15px] font-semibold text-gray-900">
                      {selectedAdvisor.full_name ?? selectedAdvisor.email}
                    </p>
                    {selectedPackage ? (
                      <p className="text-[13px] font-medium text-[var(--maroon)]">
                        ₹{selectedPackage.price} only
                      </p>
                    ) : advisorFeeForMode(selectedAdvisor, mode) ? (
                      <p className="text-[13px] font-medium text-[var(--maroon)]">
                        ₹{advisorFeeForMode(selectedAdvisor, mode)!.toLocaleString("en-IN")}{" "}
                        {mode === "offline" ? "offline" : "online"} {t("perSession")}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => document.getElementById("book-advisor-grid")?.scrollIntoView({ behavior: "smooth" })}
                    className="shrink-0 text-[12px] font-semibold text-[var(--maroon)] underline"
                  >
                    {t("bookChangeAdvisor")}
                  </button>
                </div>
              ) : null}
              {selectedAdvisor && !selectedAdvisor.bookable ? (
                <p className="mt-2 text-[13px] text-amber-800">{t("feeRequired")}</p>
              ) : null}
            </div>
            <div>
              <label className="mb-2 block text-[13px] font-medium text-gray-700">{t("bookConsultType")}</label>
              <ConsultationModeToggle value={mode} onChange={setMode} />
            </div>
            <div>
              <label className="mb-2 block text-[13px] font-medium text-gray-700">{t("bookPickTime")}</label>
              <SlotPickerGrid
                slots={slotsForMode}
                selectedId={availabilitySlotId}
                onSelect={setAvailabilitySlotId}
                loading={slotsLoading}
                mode={mode}
                onBookedDayOnly={() => setError(t("bookErrDayFullyBooked"))}
                onBookedSlot={() => setError(t("bookErrSlotBooked"))}
              />
            </div>
            <p className="text-center text-[13px] text-gray-600">
              <Link href="/bookings" className="font-semibold text-[var(--maroon)] underline">
                {t("bookViewBookings")}
              </Link>
              {" · "}
              {t("bookWhatsAppHint")}
            </p>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-gray-700">{t("bookPhone")}</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-gray-700">{t("bookNotes")}</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className={fieldClass}
                placeholder={t("bookNotesPlaceholder")}
              />
            </div>
            {success && (
              <div
                id="book-success"
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-4 text-center"
                role="status"
              >
                <p className="text-[17px] font-semibold text-emerald-900">{success.title}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-emerald-800">{success.detail}</p>
                <Link
                  href="/bookings"
                  className="mt-3 inline-block text-[14px] font-semibold text-[var(--maroon)] underline"
                >
                  {t("bookViewBookings")}
                </Link>
              </div>
            )}
            {error && !success && <p className="text-center text-[14px] text-red-600">{error}</p>}
            {canBookPaid && selectedAdvisor && (packageId || selectedAdvisor.bookable) ? (
              <BtnPrimary
                type="submit"
                disabled={busy || Boolean(success) || !availabilitySlotId || !hasFreeSlots}
                className="w-full normal-case tracking-normal disabled:opacity-70"
              >
                {busy ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--at-nav-text)] border-t-transparent"
                      aria-hidden
                    />
                    {t("bookConfirming")}
                  </span>
                ) : success ? (
                  t("bookSuccessTitle")
                ) : (
                  t("bookConfirm")
                )}
              </BtnPrimary>
            ) : (
              <button
                type="button"
                onClick={
                  selectedAdvisor && (packageId || selectedAdvisor.bookable) && hasFreeSlots && availabilitySlotId
                    ? scrollToPayment
                    : undefined
                }
                disabled={
                  !selectedAdvisor ||
                  (!packageId && !selectedAdvisor.bookable) ||
                  Boolean(selectedAdvisor && !hasFreeSlots) ||
                  !availabilitySlotId
                }
                className="w-full rounded-full bg-[var(--at-yellow)] py-3.5 text-[16px] font-bold text-[var(--at-nav-text)] shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!selectedAdvisor || (!packageId && !selectedAdvisor.bookable)
                  ? t("bookDisabled")
                  : !hasFreeSlots
                    ? t("bookErrNoSlots")
                    : !availabilitySlotId
                      ? t("bookErrPickSlot")
                      : canBookPaid
                        ? t("bookConfirm")
                        : selectedPackage
                          ? `${t("bookGoToStep1Pay")} — ₹${selectedPackage.price}`
                          : advisorFeeForMode(selectedAdvisor, mode)
                            ? `${t("bookGoToStep1Pay")} — ₹${advisorFeeForMode(selectedAdvisor, mode)!.toLocaleString("en-IN")} / ₹4,500`
                            : t("bookGoToStep1Pay")}
              </button>
            )}
              </form>
              <div className="order-2">
                <ConsultationPayment
                  astrologerId={astrologerId || undefined}
                  advisorFee={advisorFeeForMode(selectedAdvisor, mode) ?? undefined}
                  consultationMode={mode}
                  advisorBookable={Boolean(packageId || selectedAdvisor?.bookable)}
                  packageCode={packageId}
                  packagePrice={selectedPackage?.price ?? null}
                  packageName={selectedPackage?.title ?? null}
                  advisorName={selectedAdvisor?.full_name ?? selectedAdvisor?.email}
                  freeSlotsAvailable={hasFreeSlots}
                  slotsLoading={slotsLoading}
                  onReady={onConsultationPaid}
                  onRequireSignIn={() => openSignIn()}
                />
              </div>
            </div>
          </div>
        )}
        <p className="cosmos-body relative mt-8 text-center text-[14px]">
          {t("bookCallUs")}{" "}
          {siteBrand.phoneContacts.map((contact, index) => (
            <span key={contact.number}>
              {index > 0 && <span aria-hidden="true"> · </span>}
              <a href={`tel:${contact.tel}`} className="text-[var(--at-yellow)] hover:underline">
                {contact.display}
              </a>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

function AppFooter() {
  const { lang, t } = useLanguage();
  const footerSections = localizeFooterSections(lang);

  return (
    <footer className="site-footer-plum relative z-[1] py-14">
      <div className="site-container flex flex-col items-center justify-between gap-8 sm:flex-row sm:text-left">
        <div>
          <Image
            src={siteBrand.logoSrc}
            alt="Alok G Parivar — Align with the Universe"
            width={210}
            height={70}
            className="h-[56px] w-[168px] object-contain sm:h-[70px] sm:w-[210px]"
          />
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-[#e7d3ef]">{t("footerTagline")}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-[13px] font-medium text-[#e7d3ef]">
          {footerSections.map((s) =>
            "href" in s && s.href ? (
              <Link key={s.id} href={s.href} className="hover:text-[var(--gold-bright)]">
                {s.label}
              </Link>
            ) : (
              <HomeSectionLink key={s.id} sectionId={s.id} label={s.label} className="hover:text-[var(--gold-bright)]" />
            ),
          )}
        </div>
      </div>
      <p className="mt-10 text-center text-[11px] text-[#c9a8d4]">
        © {new Date().getFullYear()} {t("brandName")}. {t("footerRights")}
        {" · "}
        <Link href="/refund" className="underline-offset-2 hover:text-[var(--gold-bright)] hover:underline">
          {t("footerRefund")}
        </Link>
      </p>
    </footer>
  );
}

export default function LandingSpa() {
  return (
    <IntroGate>
      {/* Demo marketing order first — functional API sections kept below */}
      <Hero />
      <MainServicesGrid />
      <WhyAstroAlokSection />
      <ConsultationExpectationsSection />
      <HowItWorksSection />
      <MeetAstroAlokSection />
      <TestimonialsSection />
      <ConsultationTypesSection />
      <ConsultationPricingSection />
      <GetInTouchSection />
      <ConsultationPrivacySection />
      <MantraCtaBand />
      <KundliAudienceSection />
      <KundliSection />
      <MatchSection />
      <HoroscopeStrip />
      <PanchangSection />
      <AstrologersSection />
      <StoreSection />
      <FaqSection />
      <BookSection />
      <SuccessStoriesSection />
      <AppFooter />
    </IntroGate>
  );
}
