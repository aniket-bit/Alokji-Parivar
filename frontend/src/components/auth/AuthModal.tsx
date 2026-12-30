"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { extractApiError, extractApiErrorCode } from "@/lib/syncCartStock";
import { validateEmail, validatePassword, validatePhone, validateRequired } from "@/lib/validation";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { consumeBookingReturn, scrollToHomeSection } from "@/components/HomeSectionLink";
import { siteBrand } from "@/config/site";

function looksLikeEmail(value: string): boolean {
  return value.includes("@");
}

export function AuthModal() {
  const { view, close, openSignIn, openSignUp } = useAuthUi();
  const setSession = useAuthStore((s) => s.setSession);
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const nameId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [otpIdentifier, setOtpIdentifier] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [signInMethod, setSignInMethod] = useState<"email" | "otp">("email");
  const [showForgot, setShowForgot] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (view === "closed") {
      setError(null);
      setInfo(null);
      setSuccess(null);
      setBusy(false);
      setShowForgot(false);
      setOtpSent(false);
      setOtpCode("");
    }
  }, [view]);

  if (view === "closed") return null;

  const isSignIn = view === "signin";

  function finishAuth(_loggedInUser: { role?: string } | null) {
    close();
    setEmail("");
    setPassword("");
    setPhone("");
    setReferralCode("");
    setOtpIdentifier("");
    setOtpCode("");
    setOtpSent(false);
    setShowForgot(false);

    router.refresh();
    if (consumeBookingReturn()) {
      window.setTimeout(() => scrollToHomeSection("book"), 150);
    }
  }

  function otpPayload() {
    const id = otpIdentifier.trim();
    return looksLikeEmail(id) ? { email: id } : { phone: id };
  }

  function redirectToSignUp(message: string) {
    const id = otpIdentifier.trim();
    if (looksLikeEmail(id)) setEmail(id);
    else setPhone(id);
    openSignUp();
    setOtpSent(false);
    setOtpCode("");
    setError(null);
    setInfo(message);
    setSuccess(null);
  }

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSuccess(null);
    setBusy(true);
    try {
      const id = email.trim();
      const payload = looksLikeEmail(id) ? { email: id, password } : { phone: id, password };
      const { data } = await apiClient.post("/api/v1/auth/login", payload);
      const loggedInUser = data.data.user;
      setSession({
        accessToken: data.data.tokens.access_token,
        refreshToken: data.data.tokens.refresh_token,
        user: loggedInUser,
      });
      finishAuth(loggedInUser);
    } catch (err) {
      setError(extractApiError(err, "We couldn’t sign you in. Check your email or mobile number and password."));
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (!otpIdentifier.trim()) {
        setError("Enter your email or mobile number.");
        setBusy(false);
        return;
      }
      if (looksLikeEmail(otpIdentifier)) {
        const emailErr = validateEmail(otpIdentifier, { forSignup: false });
        if (emailErr) {
          setError(emailErr);
          setBusy(false);
          return;
        }
      }
      await apiClient.post("/api/v1/auth/otp/request", otpPayload());
      setOtpSent(true);
      setSuccess(
        looksLikeEmail(otpIdentifier) ? "Check your email for the code." : "Check WhatsApp for the code.",
      );
    } catch (err) {
      if (extractApiErrorCode(err) === "account_not_found") {
        redirectToSignUp("No account exists for this email or phone yet. Complete the form below to register.");
        return;
      }
      setError(extractApiError(err, "Could not send OTP. Check your details and try again."));
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { data } = await apiClient.post("/api/v1/auth/otp/verify", {
        ...otpPayload(),
        code: otpCode.trim(),
      });
      const loggedInUser = data.data.user;
      setSession({
        accessToken: data.data.tokens.access_token,
        refreshToken: data.data.tokens.refresh_token,
        user: loggedInUser,
      });
      finishAuth(loggedInUser);
    } catch (err) {
      if (extractApiErrorCode(err) === "account_not_found") {
        redirectToSignUp("No account exists for this email or phone yet. Complete the form below to register.");
        return;
      }
      setError(extractApiError(err, "Invalid or expired code. Request a new one."));
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSuccess(null);
    setBusy(true);
    try {
      await apiClient.post("/api/v1/auth/forgot-password", { email: email.trim(), portal: "site" });
      setSuccess("If an account exists for that email, we sent a password reset link.");
    } catch {
      setError("Could not send reset email. Check the address and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSuccess(null);
    const emailErr = validateEmail(email, { forSignup: true });
    const passwordErr = validatePassword(password);
    const phoneErr = validatePhone(phone, true);
    const nameErr = validateRequired(fullName, "Full name");
    if (emailErr || passwordErr || phoneErr || nameErr) {
      setError(emailErr || passwordErr || phoneErr || nameErr);
      return;
    }
    if (!referralCode.trim()) {
      setError("Referral code is required.");
      return;
    }
    setBusy(true);
    try {
      await apiClient.post("/api/v1/auth/register", {
        email: email.trim(),
        password,
        phone: phone.trim(),
        full_name: fullName.trim(),
        referral_code: referralCode.trim(),
      });
      const { data } = await apiClient.post("/api/v1/auth/login", {
        phone: phone.trim(),
        password,
        referral_code: referralCode.trim(),
      });
      const loggedInUser = data.data.user;
      setSession({
        accessToken: data.data.tokens.access_token,
        refreshToken: data.data.tokens.refresh_token,
        user: loggedInUser,
      });
      finishAuth(loggedInUser);
    } catch (err) {
      setError(extractApiError(err, "Could not create this account. Check your mobile number and try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#1d1d1f]/40 backdrop-blur-md transition-opacity"
        aria-label="Close"
        onClick={close}
      />
      <div className="relative z-[101] w-full max-w-[440px] sm:max-w-[440px]">
        <div className="modal-surface overflow-hidden rounded-t-[1.75rem] border border-[var(--gold)]/30 bg-[var(--cream)] shadow-2xl sm:rounded-[1.75rem]">
          <div className="flex border-b border-black/[0.06] bg-white/80 p-1.5">
            <button
              type="button"
              onClick={() => {
                openSignIn();
                setError(null);
                setInfo(null);
                setSuccess(null);
              }}
              className={`flex-1 rounded-full py-2.5 text-[15px] font-medium transition ${
                isSignIn ? "bg-[var(--maroon)] text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--maroon)]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                openSignUp();
                setError(null);
                setInfo(null);
                setSuccess(null);
              }}
              className={`flex-1 rounded-full py-2.5 text-[15px] font-medium transition ${
                !isSignIn ? "bg-[var(--maroon)] text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--maroon)]"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="px-8 pb-10 pt-8 sm:px-10">
            <h2 id="auth-modal-title" className="text-center font-serif text-[28px] font-bold tracking-tight text-[var(--maroon)]">
              {isSignIn ? "Welcome back." : <>Join {siteBrand.name}.</>}
            </h2>
            <p className="mt-2 text-center text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {isSignIn
                ? "Sign in with email and password, or use a one-time code."
                : "Create a free account to save readings and book astrologers."}
            </p>

            {error && (
              <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-center text-[13px] text-red-700" role="alert">
                {error}
              </p>
            )}
            {!isSignIn && info && (
              <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-center text-[13px] text-amber-900">{info}</p>
            )}
            {success && isSignIn && (
              <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-center text-[13px] text-emerald-800">{success}</p>
            )}

            {isSignIn && (
              <div className="mt-6 flex gap-1 rounded-full bg-black/[0.04] p-1">
                {(["email", "otp"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setSignInMethod(m);
                      setOtpSent(false);
                      setShowForgot(false);
                      setError(null);
                      setSuccess(null);
                    }}
                    className={`flex-1 rounded-full py-2 text-[12px] font-medium sm:text-[13px] ${
                      signInMethod === m ? "bg-white text-[var(--maroon)] shadow-sm" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {m === "email" ? "Email + Password" : "OTP (email or phone)"}
                  </button>
                ))}
              </div>
            )}

            {isSignIn && showForgot ? (
              <form onSubmit={handleForgotPassword} className="mt-6 space-y-5">
                <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  Enter your email and we&apos;ll send a link to set a new password.
                </p>
                <div className="space-y-1.5">
                  <label htmlFor={emailId} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                {error && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-[13px] text-red-700" role="alert">
                    {error}
                  </p>
                )}
                {success && (
                  <p className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-[13px] text-emerald-800">{success}</p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[var(--maroon)] py-3.5 text-[17px] font-medium text-white disabled:opacity-50"
                >
                  {busy ? "Sending…" : "Send reset link"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgot(false);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="w-full text-center text-[14px] font-medium text-[var(--maroon)] hover:underline"
                >
                  Back to sign in
                </button>
              </form>
            ) : isSignIn && signInMethod === "otp" ? (
              <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="mt-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Email or mobile number <span className="text-red-600">*</span>
                  </label>
                  <input
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px]"
                    placeholder="name@example.com or +91 98765 43210"
                    value={otpIdentifier}
                    onChange={(e) => setOtpIdentifier(e.target.value)}
                    required
                    disabled={otpSent}
                  />
                </div>
                {otpSent && (
                  <div className="space-y-1.5">
                    <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">OTP code</label>
                    <input
                      className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px]"
                      placeholder="6-digit code"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      required
                    />
                  </div>
                )}
                {success && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-[13px] text-emerald-800">{success}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[var(--maroon)] py-3.5 text-[17px] font-medium text-white disabled:opacity-50"
                >
                  {busy ? "Please wait…" : otpSent ? "Verify & sign in" : "Send OTP"}
                </button>
                {!isSignIn ? null : (
                  <p className="text-center text-[13px] text-[var(--text-secondary)]">
                    New here?{" "}
                    <button type="button" onClick={() => openSignUp()} className="font-medium text-[var(--maroon)] hover:underline">
                      Create an account
                    </button>
                  </p>
                )}
              </form>
            ) : isSignIn ? (
              <form onSubmit={handleSignIn} className="mt-6 space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor={emailId} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Email or mobile number
                  </label>
                  <input
                    id={emailId}
                    autoComplete="username"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] text-[#1d1d1f] shadow-inner shadow-black/[0.02] transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="name@example.com or 98765 43210"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor={passwordId} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Password
                  </label>
                  <input
                    id={passwordId}
                    type="password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] text-[#1d1d1f] shadow-inner shadow-black/[0.02] transition focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgot(true);
                      setError(null);
                      setSuccess(null);
                    }}
                    className="text-[13px] font-medium text-[var(--maroon)] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-2 w-full rounded-full bg-[var(--maroon)] py-3.5 text-[17px] font-medium text-white transition hover:bg-[var(--maroon-dark)] active:scale-[0.99] disabled:opacity-50"
                >
                  {busy ? "Signing in…" : "Continue"}
                </button>
                <p className="text-center text-[13px] text-[var(--text-secondary)]">
                  New here?{" "}
                  <button type="button" onClick={() => openSignUp()} className="font-medium text-[var(--maroon)] hover:underline">
                    Create an account
                  </button>
                </p>
              </form>
            ) : !isSignIn ? (
              <form onSubmit={handleSignUp} className="mt-8 space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor={nameId} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Full name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id={nameId}
                    autoComplete="name"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] text-[#1d1d1f] shadow-inner focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor={`${emailId}-reg`} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Email
                  </label>
                  <input
                    id={`${emailId}-reg`}
                    autoComplete="email"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] text-[#1d1d1f] shadow-inner focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Mobile number <span className="text-red-600">*</span>
                  </label>
                  <input
                    autoComplete="tel"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Referral code <span className="text-red-600">*</span>
                  </label>
                  <input
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px]"
                    placeholder="CP / IN referral code"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor={`${passwordId}-reg`} className="block text-[12px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                    Password
                  </label>
                  <input
                    id={`${passwordId}-reg`}
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-4 py-3.5 text-[17px] text-[#1d1d1f] shadow-inner focus:border-[#0071e3] focus:outline-none focus:ring-1 focus:ring-[#0071e3]"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-2 w-full rounded-full bg-[var(--maroon)] py-3.5 text-[17px] font-medium text-white transition hover:bg-[var(--maroon-dark)] active:scale-[0.99] disabled:opacity-50"
                >
                  {busy ? "Creating…" : "Create account"}
                </button>
                <p className="text-center text-[13px] text-[var(--text-secondary)]">
                  Already have an account?{" "}
                  <button type="button" onClick={() => openSignIn()} className="font-medium text-[var(--maroon)] hover:underline">
                    Sign in
                  </button>
                </p>
              </form>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
