"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

type SignInMethod = "password" | "phone-otp" | "email-otp";

export default function AdvisorLoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [method, setMethod] = useState<SignInMethod>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function finishAdvisor(data: {
    data: { tokens: { access_token: string; refresh_token: string }; user: { role?: string } & Record<string, unknown> };
  }) {
    const user = data.data.user;
    if (user.role !== "astrologer") {
      setError("This sign-in is for advisors only. Use the main site for member accounts.");
      return;
    }
    setSession({
      accessToken: data.data.tokens.access_token,
      refreshToken: data.data.tokens.refresh_token,
      user: user as Parameters<typeof setSession>[0]["user"],
    });
    void apiClient.post("/api/v1/advisor/presence").catch(() => undefined);
    router.push("/advisor/dashboard");
  }

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { data } = await apiClient.post("/api/v1/auth/login", { email, password });
      finishAdvisor(data);
    } catch {
      setError("Invalid email or password.");
    } finally {
      setBusy(false);
    }
  }

  async function onRequestOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const payload = method === "phone-otp" ? { phone: phone.trim() } : { email: email.trim() };
      await apiClient.post("/api/v1/auth/otp/request", payload);
      setOtpSent(true);
      setSuccess(method === "phone-otp" ? "Check WhatsApp for your code." : "Check your email for the code.");
    } catch {
      setError("Could not send OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function onVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload =
        method === "phone-otp"
          ? { phone: phone.trim(), code: otpCode.trim() }
          : { email: email.trim(), code: otpCode.trim() };
      const { data } = await apiClient.post("/api/v1/auth/otp/verify", payload);
      finishAdvisor(data);
    } catch {
      setError("Invalid code or not an advisor account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[400px] flex-col justify-center px-5 py-16">
      <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">Advisor sign in</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">Email & password, or OTP via email / WhatsApp.</p>

      <div className="mt-6 flex gap-1 rounded-full bg-black/[0.04] p-1">
        {(
          [
            ["password", "Password"],
            ["phone-otp", "WhatsApp"],
            ["email-otp", "Email OTP"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMethod(m);
              setOtpSent(false);
              setOtpCode("");
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 rounded-full py-2 text-[11px] font-medium ${
              method === m ? "bg-white text-[#1d1d1f] shadow-sm" : "text-[#6e6e73]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {method === "password" ? (
        <form onSubmit={onPasswordSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Email</span>
            <input
              type="email"
              required
              className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            <a href="/advisor/forgot-password" className="text-[13px] font-medium text-[#0071e3] hover:underline">
              Forgot password?
            </a>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#1d1d1f] py-3.5 text-[15px] font-medium text-white hover:bg-black disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Enter workspace"}
          </button>
        </form>
      ) : (
        <form onSubmit={otpSent ? onVerifyOtp : onRequestOtp} className="mt-8 space-y-4">
          {method === "phone-otp" ? (
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Mobile</span>
              <input
                required
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
          ) : (
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Email</span>
              <input
                type="email"
                required
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          )}
          {otpSent && (
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">OTP</span>
              <input
                required
                className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3 text-[15px]"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
              />
            </label>
          )}
          {success && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">{success}</p>}
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#1d1d1f] py-3.5 text-[15px] font-medium text-white hover:bg-black disabled:opacity-50"
          >
            {busy ? "Please wait…" : otpSent ? "Verify & sign in" : "Send OTP"}
          </button>
        </form>
      )}
    </div>
  );
}
