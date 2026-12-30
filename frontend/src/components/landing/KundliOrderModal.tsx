"use client";

import { FormEvent, useState } from "react";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { useLanguage } from "@/context/LanguageContext";

const KUNDLI_PRICE_INR = 1100;

type KundliOrderModalProps = {
  onClose: () => void;
};

export function KundliOrderModal({ onClose }: KundliOrderModalProps) {
  const { t } = useLanguage();
  const [personName, setPersonName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [partnerCode, setPartnerCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body: Record<string, string> = {
        person_name: personName.trim(),
        contact_phone: phone.trim(),
        email: email.trim(),
      };
      if (partnerCode.trim()) {
        body.partner_code = partnerCode.trim().toUpperCase();
      }
      await apiClient.post("/api/v1/kundli/service-orders", body);
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, t("kundliOrderError")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#1d1d1f]/45 backdrop-blur-sm"
        aria-label={t("kundliOrderClose")}
        onClick={onClose}
      />
      <div
        className="relative z-[111] w-full max-w-[440px] rounded-t-3xl border border-[var(--gold)]/30 bg-[var(--cream)] p-6 shadow-2xl sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="kundli-order-title"
      >
        <h2
          id="kundli-order-title"
          className="font-serif text-[24px] font-bold tracking-tight text-[var(--maroon)]"
        >
          {t("kundliOrderTitle")}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {t("kundliOrderIntro")}
        </p>

        <div className="mt-4 flex items-baseline justify-between rounded-xl border border-[rgba(197,137,64,0.28)] bg-gradient-to-br from-[#fff8f0] to-[#fff3e2] px-4 py-3">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">{t("kundliOrderPriceLabel")}</span>
          <span className="font-serif text-[22px] font-bold text-[var(--maroon)]">
            ₹{KUNDLI_PRICE_INR.toLocaleString("en-IN")}
          </span>
        </div>

        {done ? (
          <div className="mt-6 space-y-3">
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-[14px] leading-relaxed text-emerald-900">
              {t("kundliOrderSuccess")}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-gradient-to-r from-[#e6a800] via-[var(--at-yellow)] to-[#ffb300] py-3 text-[15px] font-bold text-[var(--maroon-dark)]"
            >
              {t("kundliOrderClose")}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
                {t("kundliOrderNameLabel")}
              </span>
              <input
                type="text"
                required
                minLength={2}
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px] text-[var(--text-primary)] outline-none focus:border-[var(--gold)]"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder={t("kundliOrderNamePlaceholder")}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
                {t("kundliOrderPhoneLabel")}
              </span>
              <input
                type="tel"
                required
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px] text-[var(--text-primary)] outline-none focus:border-[var(--gold)]"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
                {t("kundliOrderEmailLabel")}
              </span>
              <input
                type="email"
                required
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px] text-[var(--text-primary)] outline-none focus:border-[var(--gold)]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
                CP / IN code (if not a member)
              </span>
              <input
                type="text"
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 font-mono text-[15px] uppercase tracking-wide text-[var(--text-primary)] outline-none focus:border-[var(--gold)]"
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                placeholder="CP1234 or IN5678"
                autoComplete="off"
              />
            </label>
            <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{t("kundliOrderPayNote")}</p>
            {error && <p className="text-[13px] text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-gradient-to-r from-[#e6a800] via-[var(--at-yellow)] to-[#ffb300] py-3.5 text-[15px] font-bold text-[var(--maroon-dark)] shadow-md disabled:opacity-50"
            >
              {busy ? t("kundliOrderSubmitting") : t("kundliOrderSubmit")}
            </button>
          </form>
        )}
        {!done && (
          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full text-center text-[14px] font-medium text-[var(--maroon)]"
          >
            {t("kundliOrderClose")}
          </button>
        )}
      </div>
    </div>
  );
}
