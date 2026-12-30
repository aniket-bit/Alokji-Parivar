"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/apiClient";

type InvoiceMeta = {
  id: string | null;
  order_id: string;
  invoice_number: string | null;
  status: string;
  total: number;
  currency: string;
  preview_available?: boolean;
};

export default function ConsumerInvoicePage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;
  const [meta, setMeta] = useState<InvoiceMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "";
  const [html, setHtml] = useState<string | null>(null);

  const htmlPageUrl = useMemo(() => {
    if (!orderId) return "";
    return `${baseURL}/api/v1/invoices/order/${orderId}/html`;
  }, [baseURL, orderId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [metaRes, htmlRes] = await Promise.all([
          apiClient.get(`/api/v1/invoices/order/${orderId}`),
          apiClient.get(`/api/v1/invoices/order/${orderId}/html`, { responseType: "text" }),
        ]);
        if (cancelled) return;
        setMeta(metaRes.data.data);
        setHtml(typeof htmlRes.data === "string" ? htmlRes.data : String(htmlRes.data));
      } catch {
        if (!cancelled) {
          setError("Could not load invoice. Sign in and confirm this order belongs to your account.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  function handlePrint() {
    const frame = document.getElementById("invoice-frame") as HTMLIFrameElement | null;
    frame?.contentWindow?.print();
  }

  return (
    <div className="mx-auto max-w-[900px] px-4 py-10 lg:px-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href={`/store/payment/${orderId}`} className="text-[13px] font-medium text-[#0071e3] hover:underline">
            ← Back to payment
          </Link>
          <h1 className="mt-3 text-[28px] font-semibold tracking-tight text-[#1d1d1f]">Your invoice</h1>
          {meta && (
            <p className="mt-1 text-[14px] text-[#6e6e73]">
              {meta.invoice_number ? (
                <>
                  Invoice <strong>{meta.invoice_number}</strong> — {meta.status}
                </>
              ) : (
                <>Proforma invoice (issued after payment verification)</>
              )}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[14px] font-medium text-white"
          >
            Print / Save PDF
          </button>
          {htmlPageUrl && (
            <button
              type="button"
              onClick={() => {
                const w = window.open("", "_blank");
                if (w && html) {
                  w.document.write(html);
                  w.document.close();
                }
              }}
              className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-[14px] font-medium text-[#1d1d1f]"
            >
              Open full page
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] text-red-700" role="alert">
          {error}
        </p>
      )}

      {!error && html && (
        <iframe
          id="invoice-frame"
          title="Tax invoice"
          srcDoc={html}
          className="min-h-[1100px] w-full rounded-2xl border border-black/[0.08] bg-white shadow-[var(--shadow-soft)]"
        />
      )}

      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          iframe {
            border: none !important;
            box-shadow: none !important;
            min-height: 100vh !important;
          }
        }
      `}</style>
    </div>
  );
}
