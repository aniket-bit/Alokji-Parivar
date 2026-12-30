"use client";

import { FormEvent, useState } from "react";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { useLanguage } from "@/context/LanguageContext";

type Props = {
  productId: string;
  productName: string;
  selectedGrade: string;
  selectedRattiRange: string;
  onClose: () => void;
};

export function GemstoneQuotationModal({
  productId,
  productName,
  selectedGrade,
  selectedRattiRange,
  onClose,
}: Props) {
  const { t } = useLanguage();
  const [personName, setPersonName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiClient.post("/api/v1/ecommerce/gemstone-quotations", {
        product_id: productId,
        selected_grade: selectedGrade,
        selected_ratti_range: selectedRattiRange,
        person_name: personName.trim(),
        contact_phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim() || null,
      });
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, t("gemQuoteError")));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" className="absolute inset-0 bg-[#1d1d1f]/45 backdrop-blur-sm" aria-label={t("gemQuoteClose")} onClick={onClose} />
      <div
        className="relative z-[111] w-full max-w-[440px] rounded-t-3xl border border-[var(--gold)]/30 bg-[var(--cream)] p-6 shadow-2xl sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gem-quote-title"
      >
        <h2 id="gem-quote-title" className="font-serif text-[22px] font-bold text-[var(--maroon)]">
          {t("gemQuoteTitle")}
        </h2>
        <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
          {productName} · {selectedGrade} · {selectedRattiRange} ratti
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">{t("gemQuoteIntro")}</p>

        {done ? (
          <div className="mt-6 space-y-3">
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-900">{t("gemQuoteSuccess")}</p>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-gradient-to-r from-[#e6a800] via-[var(--at-yellow)] to-[#ffb300] py-3 text-[15px] font-bold text-[var(--maroon-dark)]"
            >
              {t("gemQuoteClose")}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
              {t("gemQuoteName")}
              <input
                required
                minLength={2}
                className="mt-1 w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
              />
            </label>
            <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
              {t("gemQuotePhone")}
              <input
                required
                type="tel"
                className="mt-1 w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
              {t("gemQuoteEmail")}
              <input
                required
                type="email"
                className="mt-1 w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block text-[12px] font-semibold uppercase tracking-wide text-[var(--maroon)]/70">
              {t("gemQuoteNotes")}
              <textarea
                rows={3}
                className="mt-1 w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            {error && <p className="text-[13px] text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-gradient-to-r from-[#e6a800] via-[var(--at-yellow)] to-[#ffb300] py-3.5 text-[15px] font-bold text-[var(--maroon-dark)] disabled:opacity-50"
            >
              {busy ? t("gemQuoteSubmitting") : t("gemQuoteSubmit")}
            </button>
            <button type="button" onClick={onClose} className="w-full text-center text-[14px] font-medium text-[var(--maroon)]">
              {t("gemQuoteClose")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
