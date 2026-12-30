import type { RazorpaySuccessResponse } from "@/lib/razorpay";

export function isRazorpayTestKey(keyId: string | null | undefined): boolean {
  return Boolean(keyId?.startsWith("rzp_test_"));
}

export function isRazorpayLiveKey(keyId: string | null | undefined): boolean {
  return Boolean(keyId?.startsWith("rzp_live_"));
}

type CheckoutBase = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name?: string;
  description?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
};

/** Standard Razorpay Checkout — default UI (UPI QR, UPI ID, cards, netbanking). */
export function buildRazorpayCheckoutOptions(base: CheckoutBase): Record<string, unknown> {
  return {
    ...base,
    name: base.name ?? "Alok Ji Parivar",
    theme: base.theme ?? { color: "#FFCC01" },
  };
}
