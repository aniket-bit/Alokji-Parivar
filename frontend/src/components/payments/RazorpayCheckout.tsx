"use client";

import axios, { AxiosInstance } from "axios";
import { useCallback, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { loadRazorpayScript, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { buildRazorpayCheckoutOptions, isRazorpayTestKey } from "@/lib/razorpayCheckout";
import { RazorpayTestHint } from "@/components/payments/RazorpayTestHint";
import { useAuthStore } from "@/store/useAuthStore";

type Props = {
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  razorpayKeyId: string;
  customerPhone?: string;
  onPaid: (payload: { invoiceId?: string; invoiceNumber?: string }) => void;
  httpClient?: AxiosInstance;
};

export function RazorpayCheckout({
  orderId,
  amount,
  currency,
  description,
  razorpayKeyId,
  customerPhone,
  onPaid,
  httpClient = apiClient,
}: Props) {
  const user = useAuthStore((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      await loadRazorpayScript();
      const { data: createRes } = await httpClient.post(`/api/v1/ecommerce/orders/${orderId}/razorpay/create`);
      const checkout = createRes.data as {
        razorpay_order_id: string;
        amount: number;
        currency: string;
        key_id: string;
      };

      if (!window.Razorpay) {
        throw new Error("Razorpay checkout could not load.");
      }

      const key = checkout.key_id || razorpayKeyId;

      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!(
          buildRazorpayCheckoutOptions({
            key,
            amount: checkout.amount,
            currency: checkout.currency,
            description,
            order_id: checkout.razorpay_order_id,
            prefill: {
              name: user?.full_name ?? undefined,
              email: user?.email,
              contact: customerPhone,
            },
            theme: { color: "#FF9500" },
            handler: async (response: RazorpaySuccessResponse) => {
              try {
                const { data: verifyRes } = await httpClient.post(
                  `/api/v1/ecommerce/orders/${orderId}/razorpay/verify`,
                  {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  },
                );
                const payload = verifyRes.data as {
                  invoice?: { invoice_id?: string; invoice_number?: string };
                };
                onPaid({
                  invoiceId: payload.invoice?.invoice_id,
                  invoiceNumber: payload.invoice?.invoice_number,
                });
                resolve();
              } catch {
                reject(new Error("Payment succeeded but verification failed. Contact support with your payment ID."));
              }
            },
            modal: {
              ondismiss: () => reject(new Error("Payment cancelled.")),
            },
          }),
        );
        rzp.on("payment.failed", (response: { error?: { description?: string } }) => {
          reject(new Error(response.error?.description || "Payment failed. Please try again."));
        });
        rzp.open();
      });
    } catch (e) {
      let msg = "Payment could not be started.";
      if (axios.isAxiosError(e)) {
        const apiMsg = e.response?.data?.message;
        if (typeof apiMsg === "string" && apiMsg.trim()) {
          msg = apiMsg;
        } else if (e.message) {
          msg = e.message;
        }
      } else if (e instanceof Error) {
        msg = e.message;
      }
      if (msg !== "Payment cancelled.") setError(msg);
    } finally {
      setBusy(false);
    }
  }, [orderId, description, razorpayKeyId, customerPhone, user, onPaid, httpClient]);

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => void pay()}
        className="w-full rounded-full bg-[#FF9500] px-6 py-3.5 text-[16px] font-bold text-[#1a1a1a] shadow-sm transition hover:brightness-95 disabled:opacity-50"
      >
        {busy ? "Opening Razorpay…" : `Pay ${currency} ${amount.toLocaleString()} with Razorpay`}
      </button>
      <p className="mt-2 text-center text-[12px] text-[#86868b]">
        Cards, UPI, netbanking &amp; wallets{isRazorpayTestKey(razorpayKeyId) ? " — test mode" : ""}
      </p>
      {isRazorpayTestKey(razorpayKeyId) && <RazorpayTestHint />}
      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-center text-[13px] text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
