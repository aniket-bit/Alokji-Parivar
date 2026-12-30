"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { partnerApi } from "@/lib/partnerApiClient";
import { usePartnerAuthStore } from "@/store/usePartnerAuthStore";

export default function PartnerLoginPage() {
  const router = useRouter();
  const setSession = usePartnerAuthStore((s) => s.setSession);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { data } = await partnerApi.post("/api/v1/partners/auth/login", {
        login_id: loginId.trim().toUpperCase(),
        password,
      });
      const payload = data.data;
      if (payload.user?.role !== "partner") {
        setError("This portal is for channel partners only.");
        return;
      }
      setSession({
        accessToken: payload.tokens.access_token,
        refreshToken: payload.tokens.refresh_token,
        user: payload.user,
      });
      router.push("/partners/dashboard");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(msg ?? "Invalid partner ID or password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[420px]">
      <h1 className="text-[32px] font-semibold tracking-tight">Partner sign in</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">
        Sign in with your partner / member code — <strong>CP…</strong> for channel partners or <strong>IN…</strong> for
        members. Use the password sent to your email.
      </p>

      <form onSubmit={onPasswordSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">
            Partner login ID
          </span>
          <input
            required
            className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px] uppercase"
            placeholder="CPXXXXXXXX or RFXXXXXXXX"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value.toUpperCase())}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Password</span>
          <input
            type="password"
            required
            className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <div className="flex justify-end">
          <a href="/partners/forgot-password" className="text-[13px] font-medium text-[#0071e3] hover:underline">
            Forgot password?
          </a>
        </div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-[#FF9500] py-3.5 text-[16px] font-bold text-[#1a1a1a] disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
