"use client";

import { FormEvent, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

type StoreNotifyModalProps = {
  productId: string;
  productName: string;
  onClose: () => void;
};

export function StoreNotifyModal({ productId, productName, onClose }: StoreNotifyModalProps) {
  const user = useAuthStore((s) => s.user);
  const [email, setEmail] = useState(user?.email ?? "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiClient.post("/api/v1/ecommerce/stock-notify", {
        product_id: productId,
        email: email.trim(),
      });
      setDone(true);
    } catch {
      setError("Could not save your request. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" className="absolute inset-0 bg-[#1d1d1f]/40 backdrop-blur-sm" aria-label="Close" onClick={onClose} />
      <div className="relative z-[111] w-full max-w-[400px] rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Notify me</h2>
        <p className="mt-2 text-[14px] text-[#6e6e73]">
          We will email you when <span className="font-medium text-[#1d1d1f]">{productName}</span> is back in stock.
        </p>
        {done ? (
          <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">You are on the list. Thank you!</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Email</span>
              <input
                type="email"
                required
                className="w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[15px]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {error && <p className="text-[13px] text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#1d1d1f] py-3 text-[15px] font-medium text-white disabled:opacity-50"
            >
              {busy ? "Saving…" : "Notify me"}
            </button>
          </form>
        )}
        <button type="button" onClick={onClose} className="mt-4 w-full text-center text-[14px] font-medium text-[#0071e3]">
          Close
        </button>
      </div>
    </div>
  );
}
