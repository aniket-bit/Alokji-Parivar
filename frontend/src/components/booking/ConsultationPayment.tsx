"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient, apiErrorMessage, ensureAccessToken } from "@/lib/apiClient";
import { loadRazorpayScript, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { buildRazorpayCheckoutOptions, isRazorpayTestKey } from "@/lib/razorpayCheckout";
import { RazorpayTestHint } from "@/components/payments/RazorpayTestHint";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthStore } from "@/store/useAuthStore";

type Status = {
  can_book: boolean;
  can_chat: boolean;
  has_access: boolean;
  pending_verification: boolean;
  plan: string | null;
  valid_until: string | null;
  entitlement_id: string | null;
  membership?: {
    is_member?: boolean;
    tier?: string | null;
    online_consults_remaining?: number;
  };
};

type Props = {
  onReady: (canBook: boolean, entitlementId: string | null) => void;
  onRequireSignIn?: () => void;
  astrologerId?: string;
  advisorFee?: number | null;
  consultationMode?: "online" | "offline";
  advisorBookable?: boolean;
  advisorName?: string | null;
  freeSlotsAvailable?: boolean;
  slotsLoading?: boolean;
  packageCode?: string | null;
  packagePrice?: number | null;
  packageName?: string | null;
};

export function ConsultationPayment({
  onReady,
  onRequireSignIn,
  astrologerId,
  advisorFee,
  consultationMode = "online",
  advisorBookable = true,
  advisorName,
  freeSlotsAvailable = true,
  slotsLoading = false,
  packageCode = null,
  packagePrice = null,
  packageName = null,
}: Props) {
  const { t } = useLanguage();
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMember, setIsMember] = useState<boolean | null>(null);
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerCodeHint, setPartnerCodeHint] = useState<string | null>(null);

  const notifyParent = useCallback(
    (canBook: boolean, id: string | null) => {
      onReady(canBook, id);
    },
    [onReady],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await ensureAccessToken();
      const [statusRes, memRes] = await Promise.all([
        apiClient.get("/api/v1/bookings/consultation/status", {
          params: packageCode ? { package_code: packageCode } : undefined,
        }),
        apiClient.get("/api/v1/membership/me").catch(() => null),
      ]);
      const data = statusRes.data.data as Status;
      setStatus(data);
      setIsMember(Boolean(memRes?.data?.data?.is_member ?? data.membership?.is_member));
      notifyParent(data.can_book, data.entitlement_id);
    } catch {
      setStatus({
        can_book: false,
        can_chat: false,
        has_access: false,
        pending_verification: false,
        plan: null,
        valid_until: null,
        entitlement_id: null,
      });
      setIsMember(false);
      notifyParent(false, null);
    } finally {
      setLoading(false);
    }
  }, [notifyParent, packageCode]);

  useEffect(() => {
    void load();
    const onRefresh = () => void load();
    window.addEventListener("astro-consultation-status-updated", onRefresh);
    return () => window.removeEventListener("astro-consultation-status-updated", onRefresh);
  }, [load]);

  useEffect(() => {
    if (isMember) {
      setPartnerCodeHint(null);
      return;
    }
    let cancelled = false;
    async function loadPartnerHint() {
      const code = partnerCode.trim().toUpperCase();
      if (!code || code.length < 4) {
        setPartnerCodeHint(null);
        return;
      }
      try {
        const { data } = await apiClient.post("/api/v1/membership/referral/lookup", { code });
        if (cancelled) return;
        const label = data.data?.display_name_masked || data.data?.type?.toUpperCase() || "Valid code";
        setPartnerCodeHint(`${label} — you can pay the session fee without membership`);
      } catch {
        if (!cancelled) setPartnerCodeHint(null);
      }
    }
    const timer = setTimeout(loadPartnerHint, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [partnerCode, isMember]);

  const sessionPrice = packageCode && packagePrice ? packagePrice : advisorFee && advisorFee > 0 ? advisorFee : 750;
  const paymentBlocked = Boolean(astrologerId) && !advisorBookable && !packageCode;
  const needsSlotForPayment = Boolean(astrologerId) && !slotsLoading && !freeSlotsAvailable;
  const needsPartnerCode = isMember === false && !packageCode;
  const codeOk = !needsPartnerCode || Boolean(partnerCodeHint);
  const payDisabled = busy || paymentBlocked || needsSlotForPayment || !astrologerId || !codeOk;
  const testMode = isRazorpayTestKey(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);

  async function paySingleSession() {
    if (!astrologerId) {
      setError(t("paySelectAdvisor"));
      return;
    }
    if (!advisorBookable) {
      setError(t("payAdvisorNotAvailable"));
      return;
    }
    if (needsPartnerCode && !partnerCode.trim()) {
      setError("Enter a valid CP or IN member code to pay the session fee, or become a member.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const token = await ensureAccessToken();
      if (!token) {
        setError(t("paySignInAgain"));
        onRequireSignIn?.();
        return;
      }
      await loadRazorpayScript();
      const purchaseBody: Record<string, string> = {
        plan_type: "single_session",
        astrologer_id: astrologerId,
        mode: consultationMode,
      };
      if (packageCode) purchaseBody.package_code = packageCode;
      if (needsPartnerCode && partnerCode.trim()) {
        purchaseBody.partner_code = partnerCode.trim().toUpperCase();
      }
      const purchase = await apiClient.post("/api/v1/bookings/consultation/purchase", purchaseBody);
      const entId = (purchase.data.data as { entitlement_id: string }).entitlement_id;
      const create = await apiClient.post(
        `/api/v1/bookings/consultation/purchase/${entId}/razorpay/create`,
      );
      const pay = create.data.data as {
        razorpay_order_id: string;
        amount: number;
        currency: string;
        key_id: string;
      };
      if (!window.Razorpay || !pay.key_id) {
        setError(t("payOnlineNotConfigured"));
        return;
      }
      // Razorpay amount is in paise — surface rupees for clarity in description
      const amountInr = Math.round(pay.amount / 100);
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!(
          buildRazorpayCheckoutOptions({
            key: pay.key_id,
            amount: pay.amount,
            currency: pay.currency,
            description: `${t("paySingleSessionDesc")} (₹${amountInr.toLocaleString("en-IN")})`,
            order_id: pay.razorpay_order_id,
            prefill: {
              name: user?.full_name || undefined,
              email: user?.email || undefined,
              contact: user?.phone || undefined,
            },
            handler: async (response: RazorpaySuccessResponse) => {
              try {
                const verified = await apiClient.post(
                  `/api/v1/bookings/consultation/purchase/${entId}/razorpay/verify`,
                  {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  },
                );
                const row = verified.data.data as { entitlement_id: string; can_book: boolean };
                notifyParent(true, row.entitlement_id);
                window.dispatchEvent(new Event("astro-consultation-just-paid"));
                await load();
                resolve();
              } catch {
                reject(new Error(t("payCouldNotComplete")));
              }
            },
            modal: { ondismiss: () => reject(new Error(t("payCouldNotComplete"))) },
          }),
        );
        rzp.on("payment.failed", (response: { error?: { description?: string } }) => {
          reject(new Error(response.error?.description || t("payCouldNotComplete")));
        });
        rzp.open();
      });
    } catch (e) {
      const msg = apiErrorMessage(e, t("payCouldNotComplete"));
      setError(msg);
      if (msg.toLowerCase().includes("sign in")) onRequireSignIn?.();
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div id="consultation-pay" className="rounded-2xl border-2 border-[var(--at-yellow)] bg-[#fff9e6] p-6">
        <p className="text-[15px] text-gray-700">{t("payLoading")}</p>
      </div>
    );
  }

  if (status?.pending_verification) {
    return (
      <div id="consultation-pay" className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-5 py-4">
        <p className="text-[12px] font-bold uppercase text-amber-800">{t("payPendingStep")}</p>
        <p className="mt-2 text-[15px] font-semibold text-amber-900">{t("payPendingBody")}</p>
      </div>
    );
  }

  if (status?.can_book && status.has_access) {
    const until = status.valid_until
      ? new Date(status.valid_until).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })
      : null;
    const plan = status.plan || "";
    const isPremium = plan === "annual_unlimited" || plan === "premium_4500";
    return (
      <div id="consultation-pay" className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 px-5 py-4">
        <p className="text-[12px] font-bold uppercase text-emerald-800">{t("payPaidStep")}</p>
        {isPremium && until ? (
          <p className="mt-2 text-[16px] font-semibold text-emerald-900">
            {t("payAnnualActive").replace("{until}", until)}
          </p>
        ) : until ? (
          <p className="mt-2 text-[16px] font-semibold text-emerald-900">
            {t("paySessionActive").replace("{until}", until)}
          </p>
        ) : (
          <p className="mt-2 text-[16px] font-semibold text-emerald-900">{t("paySessionPaid")}</p>
        )}
      </div>
    );
  }

  // Members and guests with CP/IN code pay the advisor session fee (not membership ₹2100).
  return (
    <div
      id="consultation-pay"
      className="rounded-2xl border-2 border-[var(--at-yellow)] bg-gradient-to-br from-[#fff9e6] to-[#faf8f5] p-5 shadow-lg sm:p-6"
    >
      <p className="text-[12px] font-bold uppercase text-[var(--maroon)]">{t("payStep1Title")}</p>
      <h3 className="mt-1 font-serif text-[22px] font-bold text-gray-900">
        {packageName || t("paySingleSession")}
      </h3>
      <p className="mt-1 text-[14px] text-gray-700">
        {packageCode ? `Fixed consultation fee ₹${sessionPrice.toLocaleString("en-IN")} only.` : t("paySingleSessionDesc")}
      </p>

      {advisorName && sessionPrice > 0 && (
        <p className="mt-3 rounded-xl border border-[var(--maroon)]/20 bg-[var(--maroon)]/5 px-4 py-3 text-[14px] font-semibold text-[var(--maroon)]">
          {packageCode
            ? `${packageName ?? "Consultation"} with ${advisorName} · ₹${sessionPrice.toLocaleString("en-IN")}`
            : t("payForAdvisor")
                .replace("{name}", advisorName)
                .replace("{fee}", sessionPrice.toLocaleString("en-IN"))}
        </p>
      )}

      {isMember === false && !packageCode && (
        <div className="mt-4 rounded-xl border border-black/10 bg-white p-4">
          <label className="block text-[13px] font-semibold text-gray-900">
            CP or IN member code
            <input
              className="mt-1.5 w-full rounded-xl border border-black/15 px-3 py-2.5 font-mono text-sm uppercase tracking-wide"
              placeholder="e.g. CP1234 or IN5678"
              value={partnerCode}
              onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
              autoComplete="off"
            />
          </label>
          {partnerCodeHint ? (
            <p className="mt-2 text-[13px] font-medium text-emerald-700">{partnerCodeHint}</p>
          ) : partnerCode.trim().length >= 4 ? (
            <p className="mt-2 text-[13px] text-amber-800">Checking code… enter a valid CP or IN code.</p>
          ) : (
            <p className="mt-2 text-[13px] text-gray-600">
              Enter a partner or member code to pay this advisor&apos;s session fee (
              ₹{sessionPrice.toLocaleString("en-IN")}), not membership. Or{" "}
              <a href="/become-member" className="font-semibold text-[var(--maroon)] underline">
                become a member
              </a>{" "}
              (₹2,100 / ₹4,500).
            </p>
          )}
        </div>
      )}

      {paymentBlocked && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[14px] text-amber-900">{t("paySelectAdvisor")}</p>
      )}

      {needsSlotForPayment && (
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
          {t("payNoSlotsYet")}
        </p>
      )}

      {error && <p className="mt-3 text-[14px] text-red-600">{error}</p>}

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
        <h4 className="text-[15px] font-semibold text-gray-900">{t("payOnlineTitle")}</h4>
        <p className="mt-1 text-[13px] text-gray-600">{t("payOnlineBody")}</p>
        {testMode && <RazorpayTestHint />}
        <button
          type="button"
          disabled={payDisabled}
          onClick={() => void paySingleSession()}
          className="mt-4 w-full rounded-full bg-[var(--at-yellow)] py-4 text-[17px] font-bold disabled:opacity-50"
        >
          {busy
            ? t("payProcessing")
            : t("payWithRazorpay").replace("{amount}", sessionPrice.toLocaleString("en-IN"))}
        </button>
        <p className="mt-3 text-center text-[12px] text-gray-600">
          {t("refundPayNote")}{" "}
          <a href="/refund" className="font-medium text-[var(--maroon)] underline-offset-2 hover:underline">
            {t("footerRefund")}
          </a>
        </p>
      </div>
    </div>
  );
}
