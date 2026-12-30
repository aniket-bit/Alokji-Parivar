"use client";

import Link from "next/link";
import { siteBrand } from "@/config/site";
import { useLanguage } from "@/context/LanguageContext";

const WHATSAPP_HREF = `https://wa.me/${siteBrand.phoneTel.replace(/\D/g, "").slice(-10)}`;

type Section = {
  titleKey:
    | "refundShopTitle"
    | "refundConsultTitle"
    | "refundDigitalTitle"
    | "refundHowTitle"
    | "refundTimelineTitle"
    | "refundContactTitle";
  bodyKey:
    | "refundShopBody"
    | "refundConsultBody"
    | "refundDigitalBody"
    | "refundHowBody"
    | "refundTimelineBody"
    | "refundContactBody";
};

const SECTIONS: Section[] = [
  { titleKey: "refundShopTitle", bodyKey: "refundShopBody" },
  { titleKey: "refundConsultTitle", bodyKey: "refundConsultBody" },
  { titleKey: "refundDigitalTitle", bodyKey: "refundDigitalBody" },
  { titleKey: "refundHowTitle", bodyKey: "refundHowBody" },
  { titleKey: "refundTimelineTitle", bodyKey: "refundTimelineBody" },
  { titleKey: "refundContactTitle", bodyKey: "refundContactBody" },
];

export function RefundPolicyContent() {
  const { t } = useLanguage();

  return (
    <article className="site-container max-w-3xl py-10 sm:py-14">
      <p className="font-display text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--gold-dark)]">
        {t("refundEyebrow")}
      </p>
      <h1 className="mt-2 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-semibold text-[var(--maroon)]">
        {t("refundTitle")}
      </h1>
      <p className="mt-3 font-serif text-[18px] leading-relaxed text-[var(--text-secondary)]">{t("refundIntro")}</p>
      <p className="mt-2 text-[13px] text-[var(--text-muted)]">{t("refundUpdated")}</p>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.titleKey} className="cosmos-glass rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-[18px] font-semibold text-[var(--maroon)]">{t(section.titleKey)}</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {t(section.bodyKey)
                .replaceAll("{phone}", siteBrand.phone)
                .replaceAll("{email}", siteBrand.email)
                .replaceAll("{brand}", siteBrand.name)}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold inline-flex rounded-full px-6 py-3 text-[14px] font-bold"
        >
          {t("refundWhatsAppCta")}
        </a>
        <a
          href={`mailto:${siteBrand.email}?subject=${encodeURIComponent("Refund request")}`}
          className="btn-ghost-gold inline-flex rounded-full px-6 py-3 text-[14px] font-bold"
        >
          {t("refundEmailCta")}
        </a>
        <Link href="/shop" className="btn-ghost-gold inline-flex rounded-full px-6 py-3 text-[14px] font-bold">
          {t("refundBackShop")}
        </Link>
      </div>
    </article>
  );
}
