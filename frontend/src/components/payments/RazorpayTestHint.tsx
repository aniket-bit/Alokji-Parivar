"use client";

import { useLanguage } from "@/context/LanguageContext";

export function RazorpayTestHint() {
  const { t } = useLanguage();
  return (
    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-950">
      <p className="font-semibold">{t("razorpayTestTitle")}</p>
      <ul className="mt-2 list-disc space-y-1 pl-4">
        <li>{t("razorpayTestUpi")}</li>
        <li>{t("razorpayTestCard")}</li>
        <li>{t("razorpayTestNoQr")}</li>
      </ul>
    </div>
  );
}
