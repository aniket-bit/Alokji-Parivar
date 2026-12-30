"use client";

import { useState } from "react";
import { apiClient, apiErrorMessage, ensureAccessToken } from "@/lib/apiClient";
import { loadRazorpayScript, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { buildRazorpayCheckoutOptions } from "@/lib/razorpayCheckout";
import { useAuthStore } from "@/store/useAuthStore";
import { AvatarBubble } from "@/components/chat/AvatarBubble";

const CHAT_PRICE = 100;
const CHAT_MINUTES = 15;

type Advisor = {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url?: string | null;
};

type Props = {
  advisor: Advisor;
  onClose: () => void;
  onPaid: () => void;
};

export function ChatPayModal({ advisor, onClose, onPaid }: Props) {
  const user = useAuthStore((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const token = await ensureAccessToken();
      if (!token) {
        setError("Please sign in to pay for chat.");
        return;
      }
      await loadRazorpayScript();
      const purchase = await apiClient.post("/api/v1/live-chat/chat-purchase", null, {
        params: { astrologer_id: advisor.id },
      });
      const entId = (purchase.data.data as { entitlement_id: string }).entitlement_id;
      const create = await apiClient.post(`/api/v1/bookings/consultation/purchase/${entId}/razorpay/create`);
      const payData = create.data.data as {
        razorpay_order_id: string;
        amount: number;
        currency: string;
        key_id: string;
      };
      if (!window.Razorpay || !payData.key_id) {
        setError("Online payment is not configured. Please contact support.");
        return;
      }
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!(
          buildRazorpayCheckoutOptions({
            key: payData.key_id,
            amount: payData.amount,
            currency: payData.currency,
            description: `₹${CHAT_PRICE} for ${CHAT_MINUTES} minutes of live chat`,
            order_id: payData.razorpay_order_id,
            prefill: {
              name: user?.full_name || undefined,
              email: user?.email || undefined,
              contact: user?.phone || undefined,
            },
            handler: async (response: RazorpaySuccessResponse) => {
              try {
                await apiClient.post(`/api/v1/bookings/consultation/purchase/${entId}/razorpay/verify`, {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                resolve();
              } catch {
                reject(new Error("Payment could not be completed."));
              }
            },
            modal: { ondismiss: () => reject(new Error("Payment cancelled.")) },
          }),
        );
        rzp.on("payment.failed", (response: { error?: { description?: string } }) => {
          reject(new Error(response.error?.description || "Payment failed."));
        });
        rzp.open();
      });
      onPaid();
    } catch (e) {
      setError(apiErrorMessage(e, "Payment could not be completed."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <AvatarBubble
            name={advisor.full_name}
            email={advisor.email}
            imageUrl={advisor.avatar_url}
            size={56}
          />
          <div>
            <h2 className="text-[20px] font-semibold text-[#1d1d1f]">
              Chat with {advisor.full_name ?? "Advisor"}
            </h2>
            <p className="mt-1 text-[13px] text-[#6e6e73]">Same rate for every astrologer</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#FFCC01]/40 bg-[#fff9e6] px-4 py-4">
          <p className="text-[15px] font-semibold text-[#1d1d1f]">Live chat</p>
          <p className="mt-1 text-[28px] font-bold text-[var(--maroon,#4a1a1a)]">
            ₹{CHAT_PRICE}
            <span className="text-[15px] font-medium text-[#6e6e73]"> / {CHAT_MINUTES} minutes</span>
          </p>
          <p className="mt-2 text-[13px] text-[#6e6e73]">
            Pay ₹{CHAT_PRICE} before each conversation. Each conversation lasts {CHAT_MINUTES} minutes,
            then there is a break. Pay ₹{CHAT_PRICE} again to continue for the next {CHAT_MINUTES} minutes.
            The astrologer must be online. Annual members chat without this charge.
          </p>
        </div>

        {error && <p className="mt-3 text-[14px] text-red-600">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-black/[0.12] py-3 text-[15px] font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void pay()}
            className="flex-1 rounded-full bg-[#FFCC01] py-3 text-[15px] font-bold text-[#1d1d1f] disabled:opacity-50"
          >
            {busy ? "Processing…" : `Pay ₹${CHAT_PRICE} with Razorpay`}
          </button>
        </div>
      </div>
    </div>
  );
}
