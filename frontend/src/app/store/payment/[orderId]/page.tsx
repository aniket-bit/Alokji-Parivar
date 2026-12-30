"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { RazorpayCheckout } from "@/components/payments/RazorpayCheckout";

type PaymentPayload = {
  order: {
    id: string;
    total_amount: number;
    currency: string;
    payment_status: string;
    product_name: string | null;
    quantity: number;
    delivery_address: Record<string, string>;
  };
  razorpay?: {
    enabled: boolean;
    key_id: string | null;
  };
};

export default function PaymentPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const [data, setData] = useState<PaymentPayload | null>(null);
  const [paid, setPaid] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get(`/api/v1/ecommerce/orders/${params.orderId}`)
      .then((res) => {
        const payload = res.data.data as PaymentPayload;
        setData(payload);
        if (payload.order.payment_status === "captured") setPaid(true);
      })
      .catch(() => setData(null));
  }, [params.orderId]);

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-5 py-16 text-center text-[#6e6e73]">
        Loading payment details…
      </div>
    );
  }

  const { order, razorpay } = data;
  const addr = order.delivery_address;
  const razorpayReady = razorpay?.enabled && razorpay.key_id && !paid;

  return (
    <div className="mx-auto max-w-[720px] px-5 py-12 lg:px-8">
      <Link href="/shop" className="text-[13px] font-medium text-[#0071e3] hover:underline">
        ← Store
      </Link>
      <h1 className="mt-6 text-[36px] font-semibold tracking-tight text-[#1d1d1f]">Complete payment</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">
        Order for {order.product_name ?? "your item"} × {order.quantity} —{" "}
        <strong>
          {order.currency} {order.total_amount.toLocaleString()}
        </strong>
      </p>

      {(paid || order.payment_status === "captured") && (
        <div className="mt-8 rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-[17px] font-semibold text-emerald-900">Payment received</h2>
          <p className="mt-2 text-[14px] text-emerald-800">
            Your order is confirmed{invoiceNumber ? ` — invoice ${invoiceNumber}` : ""}.
          </p>
          <Link
            href={`/store/invoice/${order.id}`}
            className="mt-4 inline-flex rounded-full bg-emerald-900 px-5 py-2.5 text-[14px] font-medium text-white"
          >
            View tax invoice →
          </Link>
        </div>
      )}

      {!paid && (
        <>
          {razorpayReady ? (
            <div className="mt-8 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[17px] font-semibold">Pay online (Razorpay)</h2>
                <span className="rounded-full bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold uppercase text-[#6e6e73]">
                  Card · UPI · Netbanking
                </span>
              </div>
              <div className="mt-5">
                <RazorpayCheckout
                  orderId={order.id}
                  amount={order.total_amount}
                  currency={order.currency}
                  description={order.product_name ?? "Alok Ji Parivar order"}
                  razorpayKeyId={razorpay!.key_id!}
                  customerPhone={addr.phone}
                  onPaid={({ invoiceNumber: num }) => {
                    setPaid(true);
                    if (num) setInvoiceNumber(num);
                    router.refresh();
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <h2 className="text-[17px] font-semibold text-amber-900">Online payment unavailable</h2>
              <p className="mt-2 text-[14px] text-amber-800">
                Razorpay is not configured for this order. Please contact support to complete your purchase.
              </p>
            </div>
          )}
        </>
      )}

      <div className="mt-6 rounded-3xl border border-black/[0.06] bg-white p-6">
        <h2 className="text-[15px] font-semibold">Deliver to</h2>
        <p className="mt-2 text-[14px] text-[#6e6e73]">
          {addr.full_name}, {addr.line1}
          {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.postal_code} — {addr.phone}
        </p>
      </div>
    </div>
  );
}
