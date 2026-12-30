"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

type OrderPayment = {
  id: string;
  type: "order";
  amount: number;
  currency: string;
  payment_status: string;
  payment_reference?: string | null;
  invoice_download_url?: string | null;
  razorpay_receipt_url?: string | null;
  razorpay_payment_id?: string | null;
  created_at: string | null;
};

type ConsultationPayment = {
  id: string;
  type: "consultation";
  plan_type: string;
  amount: number;
  currency: string;
  payment_status: string;
  payment_reference?: string | null;
  invoice_download_url?: string | null;
  razorpay_receipt_url?: string | null;
  razorpay_payment_id?: string | null;
  created_at: string | null;
};

type PaymentRow = {
  id: string;
  label: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string | null;
  reference?: string | null;
  invoice_download_url?: string | null;
  razorpay_receipt_url?: string | null;
  razorpay_payment_id?: string | null;
};

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    captured: "Paid",
    unpaid: "Unpaid",
    submitted: "Pending review",
    approved: "Approved",
    rejected: "Rejected",
    failed: "Failed",
    refunded: "Refunded",
  };
  return map[status] ?? status.replace(/_/g, " ");
}

function planLabel(planType: string): string {
  return planType === "annual_unlimited" ? "Annual unlimited plan" : "Consultation session";
}

export default function MyPaymentsPage() {
  const user = useAuthStore((s) => s.user);
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    apiClient
      .get("/api/v1/payments/mine")
      .then((res) => {
        const data = res.data.data as {
          orders: OrderPayment[];
          consultations: ConsultationPayment[];
        };

        const merged: PaymentRow[] = [
          ...(data.consultations ?? []).map((c) => ({
            id: `consultation-${c.id}`,
            label: planLabel(c.plan_type),
            amount: c.amount,
            currency: c.currency,
            status: c.payment_status,
            created_at: c.created_at,
            reference: c.payment_reference,
            invoice_download_url: c.invoice_download_url,
            razorpay_receipt_url: c.razorpay_receipt_url,
            razorpay_payment_id: c.razorpay_payment_id,
          })),
          ...(data.orders ?? []).map((o) => ({
            id: `order-${o.id}`,
            label: "Store order",
            amount: o.amount,
            currency: o.currency,
            status: o.payment_status,
            created_at: o.created_at,
            reference: o.payment_reference,
            invoice_download_url: o.invoice_download_url,
            razorpay_receipt_url: o.razorpay_receipt_url,
            razorpay_payment_id: o.razorpay_payment_id,
          })),
        ];

        merged.sort((a, b) => {
          const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
          const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
          return tb - ta;
        });

        setRows(merged);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [user]);

  const hasRecords = rows.length > 0;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="text-[16px] text-[#6e6e73]">Sign in to view your payment history.</p>
        <Link href="/#book" className="mt-4 inline-block text-[#0071e3] underline">
          Go to booking
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[800px] px-5 py-12 lg:px-8">
      <Link href="/" className="text-[13px] font-medium text-[var(--at-yellow)] hover:underline">
        ← Home
      </Link>
      <h1 className="cosmos-heading mt-4 font-serif text-[32px] font-bold">My payments</h1>
      <p className="cosmos-body mt-2 text-[15px]">Razorpay payment history for your account.</p>

      <ul className="mt-8 space-y-3">
        {loading && (
          <li className="cosmos-glass rounded-xl px-5 py-8 text-center text-[14px] text-[var(--text-muted)]">Loading…</li>
        )}
        {!loading && !hasRecords && (
          <li className="cosmos-glass rounded-xl px-5 py-8 text-center text-[14px] text-[var(--text-muted)]">
            No payment records yet.
          </li>
        )}
        {!loading &&
          rows.map((row) => (
            <li key={row.id} className="cosmos-glass rounded-xl px-5 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{row.label}</p>
                  <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    {row.created_at ? new Date(row.created_at).toLocaleString() : ""}
                  </p>
                  {row.reference && (
                    <p className="mt-1 text-[12px] text-[var(--text-muted)]">Ref: {row.reference}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-[var(--at-yellow)]">
                    {row.currency} {row.amount.toLocaleString()}
                  </p>
                  <p className="text-[12px] capitalize text-[var(--text-secondary)]">{statusLabel(row.status)}</p>
                  {row.invoice_download_url && row.status === "captured" && (
                    <a
                      href={row.invoice_download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 block text-[12px] font-medium text-[var(--at-yellow)] hover:underline"
                    >
                      Download tax invoice
                    </a>
                  )}
                  {row.razorpay_receipt_url && row.status === "captured" && (
                    <a
                      href={row.razorpay_receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block text-[12px] font-medium text-[var(--text-secondary)] hover:underline"
                    >
                      Razorpay receipt
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}
