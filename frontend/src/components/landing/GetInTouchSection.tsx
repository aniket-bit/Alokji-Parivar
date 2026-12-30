"use client";

import { FormEvent, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { siteBrand } from "@/config/site";

const WA_NUMBER = siteBrand.phoneTel.replace(/\D/g, "").slice(-10);
const WHATSAPP_HREF = `https://wa.me/${WA_NUMBER}`;
const EMAIL = siteBrand.email;

const INTEREST = [
  { key: "kundli", label: "Kundli Analysis" },
  { key: "marriage", label: "Marriage Astrology" },
  { key: "career", label: "Career Astrology" },
  { key: "business", label: "Business Astrology" },
  { key: "financial", label: "Financial Astrology" },
  { key: "vastu", label: "Vastu Consultation" },
  { key: "numerology", label: "Numerology" },
  { key: "other", label: "Other" },
] as const;

const MODES = ["WhatsApp", "Phone Call", "Video Consultation", "In-Person Consultation"] as const;

/** Demo-style contact: WhatsApp lead form + quick call/WA/email (no new APIs). */
export function GetInTouchSection() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [msg, setMsg] = useState("");
  const [interest, setInterest] = useState<string>("kundli");
  const [mode, setMode] = useState<string>("WhatsApp");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const interestLabel = INTEREST.find((i) => i.key === interest);
    const text = [
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      whatsapp.trim() ? `WhatsApp: ${whatsapp.trim()}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      `City / Country: ${city.trim()}`,
      `Consultation Type: ${interestLabel?.label ?? interest}`,
      `Preferred Mode: ${mode}`,
      `Requirement: ${msg.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`${WHATSAPP_HREF}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <section id="contact" className="cosmos-section relative py-16 sm:py-20">
      <div className="site-container">
        <div className="mb-10">
          <h2 className="font-display h2-underline text-[clamp(1.6rem,3.5vw,2.25rem)] font-bold text-[var(--plum)]">
            Book a Personal Astrology Consultation with Alok Ji Parivar
          </h2>
          <p className="mt-3 text-[14px] text-[var(--demo-muted)]">
            Looking for personalised guidance about your career, marriage, relationships, business or other important life questions? Share your requirements and our team will contact you to arrange your consultation.
          </p>
        </div>

        <div className="contact-panel">
          <form onSubmit={onSubmit} className="cosmos-glass rounded-[16px] p-5 sm:p-6">
            <label className="mb-3 block text-[12px] font-semibold text-[var(--plum-2)]">
              {t("contactName")}
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Sharma"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)] focus:shadow-[0_0_0_4px_rgba(201,160,74,0.2)]"
              />
            </label>
            <label className="mb-3 block text-[12px] font-semibold text-[var(--plum-2)]">
              {t("contactPhoneLabel")}
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)] focus:shadow-[0_0_0_4px_rgba(201,160,74,0.2)]"
              />
            </label>
            <label className="mb-3 block text-[12px] font-semibold text-[var(--plum-2)]">
              WhatsApp Number
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)]"
              />
            </label>
            <label className="mb-3 block text-[12px] font-semibold text-[var(--plum-2)]">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)]"
              />
            </label>
            <label className="mb-3 block text-[12px] font-semibold text-[var(--plum-2)]">
              City / Country *
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City, Country"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)]"
              />
            </label>
            <p className="mb-2 text-[12px] font-semibold text-[var(--plum-2)]">What Type of Consultation Do You Need? *</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {INTEREST.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setInterest(item.key)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                    interest === item.key
                      ? "border-transparent bg-gradient-to-r from-[var(--magenta)] to-[var(--plum-2)] text-white"
                      : "border-[var(--demo-line)] bg-white text-[var(--demo-ink)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="mb-2 text-[12px] font-semibold text-[var(--plum-2)]">Preferred Consultation Mode</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {MODES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                    mode === item
                      ? "border-transparent bg-gradient-to-r from-[var(--magenta)] to-[var(--plum-2)] text-white"
                      : "border-[var(--demo-line)] bg-white text-[var(--demo-ink)]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="mb-4 block text-[12px] font-semibold text-[var(--plum-2)]">
              Your Question / Requirement *
              <textarea
                required
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                rows={3}
                placeholder="Describe the guidance you are looking for"
                className="mt-1 w-full rounded-xl border border-[var(--demo-line)] bg-white px-3 py-2.5 text-[14px] text-[var(--demo-ink)] outline-none focus:border-[var(--demo-gold)] focus:shadow-[0_0_0_4px_rgba(201,160,74,0.2)]"
              />
            </label>
            <button
              type="submit"
              className="demo-btn-amber inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-[14px] font-semibold"
            >
              Submit Consultation Request
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-[var(--demo-muted)]">
              By submitting this form, you agree to the Privacy Policy and consent to being contacted regarding your enquiry.
            </p>
          </form>

          <div className="contact-quick">
            <p className="m-0 text-[13px] font-semibold text-[#e7d3ef]">{t("contactQuick")}</p>
            <div className="qbtn">
              <span className="qicon" style={{ background: "linear-gradient(135deg,#f6b816,#e08a00)" }}>
                ☎
              </span>
              <span className="min-w-0">
                <b className="block font-display text-[15px]">Call us</b>
                <small className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-[#e7d3ef]">
                  {siteBrand.phoneContacts.map((contact, index) => (
                    <span key={contact.number}>
                      {index > 0 && <span aria-hidden="true">· </span>}
                      <a href={`tel:${contact.tel}`} className="hover:underline">
                        {contact.display}
                      </a>
                    </span>
                  ))}
                </small>
              </span>
            </div>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="qbtn">
              <span className="qicon" style={{ background: "#25d366" }}>
                WA
              </span>
              <span>
                <b className="block font-display text-[15px]">{t("contactWhatsApp")}</b>
                <small className="text-[#e7d3ef]">{siteBrand.phoneContacts[0].display}</small>
              </span>
            </a>
            <a href={`mailto:${EMAIL}`} className="qbtn">
              <span className="qicon" style={{ background: "#3949ab" }}>
                @
              </span>
              <span>
                <b className="block font-display text-[15px]">{t("contactEmail")}</b>
                <small className="text-[#e7d3ef]">{EMAIL}</small>
              </span>
            </a>
            <p className="m-0 mt-1 text-[13px] text-[#e7d3ef]">{t("contactOpenHours")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
