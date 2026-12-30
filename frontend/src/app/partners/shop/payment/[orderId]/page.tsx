"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { partnerApi } from "@/lib/partnerApiClient";
import { PartnerAuthGuard } from "@/components/partners/PartnerAuthGuard";
import { RazorpayCheckout } from "@/components/payments/RazorpayCheckout";

type PaymentPayload = {
  order: {
    id: string;
    total_amount: number;
    currency: string;
    payment_status: string;
  };
  razorpay?: { enabled: boolean; key_id: string | null };
};

function PaymentInner() {
  const params = useParams<{ orderId: string }>();
  const [data, setData] = useState<PaymentPayload | null>(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    partnerApi.get(`/api/v1/ecommerce/orders/${params.orderId}`).then((res) => {
      const payload = res.data.data as PaymentPayload;
      setData(payload);
      if (payload.order.payment_status === "captured") setPaid(true);
    });
  }, [params.orderId]);

  if (!data) return <p className="text-[#6e6e73]">Loading payment…</p>;

  const { order, razorpay } = data;

  return (
    <div>
      <Link href="/partners/shop" className="text-[14px] text-[#0071e3] hover:underline">
        ← Partner shop
      </Link>
      <h1 className="mt-4 text-[28px] font-semibold">Complete payment</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">
        Order total: <strong>₹{order.total_amount.toLocaleString("en-IN")}</strong>
      </p>
      {paid ? (
        <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">Payment received. Thank you!</p>
      ) : razorpay?.enabled && razorpay.key_id ? (
        <div className="mt-8">
          <RazorpayCheckout
            orderId={order.id}
            amount={order.total_amount}
            currency={order.currency}
            description="Partner shop order"
            razorpayKeyId={razorpay.key_id}
            httpClient={partnerApi}
            onPaid={() => setPaid(true)}
          />
        </div>
      ) : (
        <p className="mt-6 text-[14px] text-amber-800">Online payment is not configured. Contact admin.</p>
      )}
    </div>
  );
}

export default function PartnerShopPaymentPage() {
  return (
    <PartnerAuthGuard>
      <PaymentInner />
    </PartnerAuthGuard>
  );
}
