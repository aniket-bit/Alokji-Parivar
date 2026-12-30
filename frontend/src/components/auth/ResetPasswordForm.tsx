"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { partnerApi } from "@/lib/partnerApiClient";

type Portal = "site" | "advisor" | "partner";

type Props = {
  portal: Portal;
  loginHref: string;
  forgotHref: string;
  loginLabel?: string;
};

export function ResetPasswordForm({ portal, loginHref, forgotHref, loginLabel = "Sign in" }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validating, setValidating] = useState(true);
  const [valid, setValid] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setValidating(false);
      setError("This reset link is missing or invalid.");
      return;
    }
    const client = portal === "partner" ? partnerApi : apiClient;
    client
      .get("/api/v1/auth/reset-password/validate", { params: { token } })
      .then(() => {
        setValid(true);
        setError(null);
      })
      .catch(() => setError("This reset link is invalid or has expired."))
      .finally(() => setValidating(false));
  }, [token, portal]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const client = portal === "partner" ? partnerApi : apiClient;
      await client.post("/api/v1/auth/reset-password", { token, password });
      setDone(true);
      window.setTimeout(() => router.push(loginHref), 2000);
    } catch {
      setError("Could not update password. The link may have expired — request a new one.");
    } finally {
      setBusy(false);
    }
  }

  if (validating) {
    return <p className="text-[15px] text-[#6e6e73]">Verifying reset link…</p>;
  }

  if (done) {
    return (
      <div className="mx-auto max-w-[420px]">
        <h1 className="text-[28px] font-semibold tracking-tight text-emerald-800">Password updated</h1>
        <p className="mt-3 text-[15px] text-[#6e6e73]">You can now sign in with your new password. Redirecting…</p>
      </div>
    );
  }

  if (!valid) {
    return (
      <div className="mx-auto max-w-[420px]">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">Link expired</h1>
        <p className="mt-3 text-[15px] text-[#6e6e73]">{error ?? "Request a new password reset link."}</p>
        <a href={forgotHref} className="mt-6 inline-block text-[15px] font-medium text-[#0071e3] hover:underline">
          Request new link
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[420px]">
      <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">Set new password</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">Choose a strong password with at least 8 characters.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">New password</span>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Confirm password</span>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-[#1d1d1f] py-3.5 text-[15px] font-medium text-white hover:bg-black disabled:opacity-50"
        >
          {busy ? "Saving…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
