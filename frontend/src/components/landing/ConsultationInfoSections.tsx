"use client";

import { scrollToBookConsultation } from "@/components/HomeSectionLink";
import { BtnPrimary } from "@/components/landing/BrandUi";
import { DIRECT_CONSULTATIONS } from "@/lib/directConsultations";

export function ConsultationExpectationsSection() {
  return (
    <section className="cosmos-section relative py-16 sm:py-20">
      <div className="site-container">
        <h2 className="font-display h2-underline text-[clamp(1.6rem,3.5vw,2.25rem)] font-bold text-[var(--plum)]">
          What Can You Expect from a Personal Vedic Astrology Consultation?
        </h2>
        <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-[var(--demo-muted)]">
          A personal astrology consultation is an opportunity to discuss your individual questions through traditional principles of Vedic astrology. Depending on the service selected, your consultation may include:
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Birth chart interpretation and planetary analysis",
            "Discussion of relevant houses and planetary periods",
            "Career and professional direction insights",
            "Marriage compatibility and relationship considerations",
            "Business-related astrological perspectives",
            "Traditional remedies, where considered relevant",
          ].map((item) => (
            <div key={item} className="rounded-[14px] border border-[rgba(201,160,74,0.25)] bg-white p-5 text-[14px] text-[var(--demo-ink)]">
              {item}
            </div>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-[var(--demo-muted)]">
          Every consultation is based on your specific requirements and the birth details you provide.
        </p>
        <div className="mt-6">
          <BtnPrimary type="button" onClick={() => scrollToBookConsultation()}>
            Discuss Your Questions with Alok Ji Parivar
          </BtnPrimary>
        </div>
      </div>
    </section>
  );
}

export function ConsultationTypesSection() {
  const items = [
    ["Online Astrology Consultation", "Connect remotely with Alok Ji Parivar and discuss your individual questions."],
    ["Personal Kundli Consultation", "Get a detailed interpretation of your Vedic birth chart."],
    ["Marriage Astrology Consultation", "Discuss Kundli matching, marriage compatibility and related considerations."],
    ["Career Astrology Consultation", "Explore professional direction, career changes and work-related questions."],
    ["Business Astrology Consultation", "Discuss business questions and traditional astrological timing."],
  ];
  return (
    <section id="consultation-types" className="cosmos-section relative py-16 sm:py-20">
      <div className="site-container">
        <h2 className="font-display h2-underline text-[clamp(1.6rem,3.5vw,2.25rem)] font-bold text-[var(--plum)]">
          Choose Your Astrology Consultation
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([title, body]) => (
            <article key={title} className="rounded-[16px] border border-[rgba(201,160,74,0.25)] bg-white p-6 shadow-[0_8px_32px_rgba(75,15,79,0.08)]">
              <h3 className="font-display text-[17px] font-bold text-[var(--plum)]">{title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--demo-muted)]">{body}</p>
            </article>
          ))}
          {DIRECT_CONSULTATIONS.map((item) => (
            <article key={item.id} className="flex flex-col rounded-[16px] border border-[rgba(201,160,74,0.45)] bg-white p-6 shadow-[0_8px_32px_rgba(75,15,79,0.08)]">
              <h3 className="font-display text-[17px] font-bold text-[var(--plum)]">{item.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--demo-muted)]">{item.description}</p>
              <p className="mt-4 text-[20px] font-bold text-[var(--maroon)]">₹{item.price} only</p>
              <BtnPrimary
                type="button"
                className="mt-4"
                onClick={() => scrollToBookConsultation(item.topic, item.id)}
              >
                Book for ₹{item.price}
              </BtnPrimary>
            </article>
          ))}
        </div>
        <div className="mt-6">
          <BtnPrimary type="button" onClick={() => scrollToBookConsultation()}>
            Find the Right Consultation for You
          </BtnPrimary>
        </div>
      </div>
    </section>
  );
}

export function ConsultationPricingSection() {
  return (
    <section id="consultation-pricing" className="cosmos-section relative py-16 sm:py-20">
      <div className="site-container">
        <h2 className="font-display h2-underline text-[clamp(1.6rem,3.5vw,2.25rem)] font-bold text-[var(--plum)]">
          Astrology Consultation Plans &amp; Pricing
        </h2>
        <p className="mt-4 text-[14px] text-[var(--demo-muted)]">
          Choose a consultation option that suits your requirements and receive personalised Vedic astrology guidance from Alok Ji Parivar.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {DIRECT_CONSULTATIONS.map((item) => (
            <article key={item.id} className="rounded-[18px] border border-[rgba(201,160,74,0.35)] bg-white p-6">
              <h3 className="font-display text-[18px] font-bold text-[var(--plum)]">{item.title}</h3>
              <p className="mt-3 text-[14px] text-[var(--demo-muted)]">{item.description}</p>
              <p className="mt-4 text-[22px] font-bold text-[var(--maroon)]">₹{item.price} only</p>
              <BtnPrimary
                type="button"
                className="mt-5"
                onClick={() => scrollToBookConsultation(item.topic, item.id)}
              >
                Book for ₹{item.price}
              </BtnPrimary>
            </article>
          ))}
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-[18px] border border-[rgba(201,160,74,0.35)] bg-white p-6">
            <h3 className="font-display text-[20px] font-bold text-[var(--plum)]">Personal Astrology Consultation</h3>
            <ul className="mt-4 space-y-2 text-[14px] text-[var(--demo-muted)]">
              <li>One-to-one consultation with Alok Ji Parivar</li>
              <li>30-minute consultation session</li>
              <li>Discuss your individual astrology questions</li>
              <li>Personalised birth chart-based guidance</li>
              <li>Online consultation options</li>
            </ul>
            <BtnPrimary type="button" className="mt-6" onClick={() => scrollToBookConsultation()}>
              Book a 30-Minute Consultation
            </BtnPrimary>
          </article>
          <article className="rounded-[18px] border border-[rgba(201,160,74,0.35)] bg-white p-6">
            <h3 className="font-display text-[20px] font-bold text-[var(--plum)]">Annual Astrology Membership</h3>
            <ul className="mt-4 space-y-2 text-[14px] text-[var(--demo-muted)]">
              <li>Annual membership for eligible astrology services</li>
              <li>Access to services included in the membership</li>
              <li>Convenient account-based access</li>
              <li>Guidance according to membership terms</li>
            </ul>
            <BtnPrimary type="button" className="mt-6" onClick={() => scrollToBookConsultation()}>
              Explore Annual Membership
            </BtnPrimary>
          </article>
        </div>
        <p className="mt-5 text-[13px] text-[var(--demo-muted)]">
          Before booking, review consultation inclusions, applicable charges, availability and cancellation policy.
        </p>
      </div>
    </section>
  );
}

export function ConsultationPrivacySection() {
  return (
    <section className="cosmos-section relative py-12 sm:py-16">
      <div className="site-container rounded-[18px] border border-[rgba(201,160,74,0.25)] bg-white p-6 sm:p-8">
        <h2 className="font-display text-[clamp(1.4rem,3vw,2rem)] font-bold text-[var(--plum)]">
          Your Privacy Matters During Every Consultation
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-[var(--demo-muted)]">
          Astrology consultations can involve personal questions and sensitive birth details. Your information should be handled with care.
        </p>
        <ul className="mt-5 grid gap-2 text-[14px] text-[var(--demo-muted)] sm:grid-cols-2">
          <li>Personal birth details are collected for relevant consultation purposes.</li>
          <li>Enquiries are handled through official communication channels.</li>
          <li>Consultation information is managed according to the Privacy Policy.</li>
          <li>Your personal questions should be treated respectfully.</li>
        </ul>
      </div>
    </section>
  );
}
