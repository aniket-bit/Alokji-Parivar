"use client";

import { FormEvent, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { partnerApi } from "@/lib/partnerApiClient";

type Portal = "site" | "advisor" | "partner";

type Props = {
  portal: Portal;
  title?: string;
  subtitle?: string;
  backHref: string;
  backLabel?: string;
};

export function ForgotPasswordForm({
  portal,
  title = "Forgot password?",
  subtitle = "Enter your email and we’ll send a link to set a new password.",
  backHref,
  backLabel = "Back to sign in",
}: Props) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const client = portal === "partner" ? partnerApi : apiClient;
      await client.post("/api/v1/auth/forgot-password", { email: email.trim(), portal });
      setSent(true);
    } catch {
      setError("Could not send reset email. Check the address and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-[420px]">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">Check your email</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#6e6e73]">
          If an account exists for <strong>{email}</strong>, we sent a password reset link. It expires in 1 hour.
        </p>
        <a href={backHref} className="mt-8 inline-block text-[15px] font-medium text-[#0071e3] hover:underline">
          {backLabel}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[420px]">
      <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">{title}</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">{subtitle}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-[#1d1d1f] py-3.5 text-[15px] font-medium text-white hover:bg-black disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <a href={backHref} className="mt-6 inline-block text-[14px] font-medium text-[#0071e3] hover:underline">
        {backLabel}
      </a>
    </div>
  );
}
