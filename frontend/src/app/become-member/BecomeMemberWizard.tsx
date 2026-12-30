"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient, apiErrorMessage, ensureAccessToken } from "@/lib/apiClient";
import { loadRazorpayScript, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { buildRazorpayCheckoutOptions } from "@/lib/razorpayCheckout";
import { useAuthStore } from "@/store/useAuthStore";

type LegalDoc = { slug: string; title: string; body_html: string };
type ReferralInfo = {
  code: string;
  type: string;
  display_name_masked: string;
  star: boolean;
};
type Plan = { id: string; name: string; price: number; description: string };

const STEPS = ["Referrer Info", "Important Notice", "Personal Info", "Membership Option", "Payment"] as const;

export default function BecomeMemberWizard() {
  const router = useRouter();
  const search = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [referrerCode, setReferrerCode] = useState("");
  const [referralInfo, setReferralInfo] = useState<ReferralInfo | null>(null);

  const [notice, setNotice] = useState<LegalDoc | null>(null);
  const [agreement, setAgreement] = useState<LegalDoc | null>(null);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [agreementAccepted, setAgreementAccepted] = useState(false);

  const [title, setTitle] = useState("Mr");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postal, setPostal] = useState("");
  const [pan, setPan] = useState("");

  const [plans, setPlans] = useState<Plan[]>([]);
  const [tier, setTier] = useState<"active_2100" | "premium_4500">("active_2100");
  const [alreadyMember, setAlreadyMember] = useState(false);

  const loadLegal = useCallback(async () => {
    const [n, a, p, me] = await Promise.all([
      apiClient.get("/api/v1/membership/legal/membership_important_notice"),
      apiClient.get("/api/v1/membership/legal/membership_agreement"),
      apiClient.get("/api/v1/membership/plans"),
      apiClient.get("/api/v1/membership/me").catch(() => null),
    ]);
    setNotice(n.data.data as LegalDoc);
    setAgreement(a.data.data as LegalDoc);
    setPlans((p.data.data?.plans as Plan[]) ?? []);
    if (me?.data?.data?.is_member) setAlreadyMember(true);
    const pending = me?.data?.data?.pending_referral_code as string | undefined;
    if (pending) setReferrerCode((prev) => prev || pending.toUpperCase());
  }, []);

  useEffect(() => {
    if (!user) return;
    loadLegal().catch(() => setError("Could not load membership content."));
    setEmail(user.email || "");
    setFirstName((user.full_name || "").split(" ")[0] || "");
  }, [user, loadLegal]);

  useEffect(() => {
    const code = search.get("ref");
    if (code) setReferrerCode(code.toUpperCase());
  }, [search]);

  async function lookupReferral() {
    setBusy(true);
    setError(null);
    try {
      const { data } = await apiClient.post("/api/v1/membership/referral/lookup", {
        code: referrerCode.trim().toUpperCase(),
      });
      setReferralInfo(data.data as ReferralInfo);
    } catch (err) {
      setReferralInfo(null);
      setError(apiErrorMessage(err, "This referral code does not exist."));
    } finally {
      setBusy(false);
    }
  }

  async function submitAndPay(e: FormEvent) {
    e.preventDefault();
    if (!agreementAccepted) {
      setError("Please accept the agreement to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await ensureAccessToken();
      await apiClient.post("/api/v1/membership/register", {
        tier,
        referrer_code: referrerCode.trim().toUpperCase(),
        no_referral: false,
        legal_accepted: true,
        form_payload: {
          title,
          first_name: firstName,
          last_name: lastName,
          phone,
          email,
          address1,
          city,
          state: stateName,
          postal,
          pan,
        },
      });

      const planType = tier === "active_2100" ? "active_member" : "annual_unlimited";
      const purchase = await apiClient.post("/api/v1/bookings/consultation/purchase", {
        plan_type: planType,
      });
      const entitlementId = purchase.data.data.entitlement_id as string;
      const rzp = await apiClient.post(
        `/api/v1/bookings/consultation/purchase/${entitlementId}/razorpay/create`,
      );
      const checkout = rzp.data.data as {
        key_id: string;
        razorpay_order_id: string;
        amount: number;
        currency: string;
      };
      await loadRazorpayScript();
      await new Promise<void>((resolve, reject) => {
        const options = buildRazorpayCheckoutOptions({
          key: checkout.key_id,
          amount: checkout.amount,
          currency: checkout.currency,
          order_id: checkout.razorpay_order_id,
          name: "Alok Ji Parivar Membership",
          description: tier === "active_2100" ? "Active Member ₹2,100" : "Premium Member ₹4,500",
          handler: async (response: RazorpaySuccessResponse) => {
            try {
              await apiClient.post(
                `/api/v1/bookings/consultation/purchase/${entitlementId}/razorpay/verify`,
                {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              );
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rzpInstance = new (window as any).Razorpay(options);
        rzpInstance.open();
      });
      router.push("/partners/login?welcome=1");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not complete membership."));
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-3xl font-semibold text-[#1d1d1f]">Become an Alok Ji Parivar member</h1>
        <p className="mt-3 text-[#6e6e73]">Sign in to start membership registration.</p>
        <Link href="/login?next=/become-member" className="mt-6 inline-block rounded-full bg-[#e05a17] px-6 py-3 text-white">
          Sign in
        </Link>
      </main>
    );
  }

  if (alreadyMember) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-3xl font-semibold">You are already a member</h1>
        <p className="mt-3 text-[#6e6e73]">Use your Member ID (IN…) and password on the Partner Portal.</p>
        <Link href="/partners/login" className="mt-6 inline-block rounded-full bg-[#e05a17] px-6 py-3 text-white">
          Partner Portal
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f5f7] pb-16">
      <div className="border-b border-black/5 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-bold tracking-wide text-[#e05a17]">
            ALOK JI PARIVAR
          </Link>
          <ol className="flex flex-wrap gap-2 text-[11px] uppercase tracking-wide text-[#86868b]">
            {STEPS.map((label, i) => (
              <li key={label} className={i === step ? "font-bold text-[#e05a17]" : i < step ? "text-[#1d1d1f]" : ""}>
                {i + 1}. {label}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-3xl px-4">
        {error && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {step === 0 && (
          <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <div className="mb-4 rounded-lg bg-[#e05a17] px-4 py-3 text-white">
              <h1 className="text-lg font-semibold">Referrer Information</h1>
              <p className="text-xs opacity-90">Fields marked with * must be filled.</p>
            </div>
            <label className="block text-sm font-medium">
              IR / CP ID No. of my referrer <span className="text-red-600">*</span>
              <input
                className="mt-1 w-full rounded-lg border border-black/15 px-3 py-2"
                value={referrerCode}
                onChange={(e) => {
                  setReferrerCode(e.target.value.toUpperCase());
                  setReferralInfo(null);
                }}
                placeholder="CP789568 or IN789585"
                required
              />
            </label>
            <p className="mt-2 text-xs text-[#6e6e73]">A referral code is required to join.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy || !referrerCode.trim()}
                onClick={lookupReferral}
                className="rounded-lg bg-[#e05a17] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Confirm referrer
              </button>
            </div>
            {referralInfo && (
              <p className="mt-4 text-sm text-[#1d1d1f]">
                You have chosen <strong>{referralInfo.display_name_masked}</strong>
                {referralInfo.star ? " ★" : ""} as your referrer. If this is correct, please continue.
              </p>
            )}
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={busy || !referralInfo}
                onClick={() => setStep(1)}
                className="rounded-lg bg-[#e05a17] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <div className="mb-4 rounded-lg bg-gradient-to-r from-[#e05a17] to-[#f4a261] px-4 py-3 text-white">
              <h1 className="text-lg font-semibold">{notice?.title || "Important Notice"}</h1>
            </div>
            <div
              className="prose prose-sm max-h-[420px] overflow-y-auto rounded-lg border border-black/10 p-4 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: notice?.body_html || "" }}
            />
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input type="checkbox" checked={noticeAccepted} onChange={(e) => setNoticeAccepted(e.target.checked)} />
              I confirm and will abide by the above guidelines.
            </label>
            <div className="mt-6 flex justify-between">
              <button type="button" onClick={() => setStep(0)} className="rounded-lg border px-4 py-2 text-sm">
                Back
              </button>
              <button
                type="button"
                disabled={!noticeAccepted}
                onClick={() => setStep(2)}
                className="rounded-lg bg-[#e05a17] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <div className="mb-4 rounded-lg bg-[#e05a17] px-4 py-3 text-white">
              <h1 className="text-lg font-semibold">Registration for Individual</h1>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                Title *
                <select className="mt-1 w-full rounded-lg border px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)}>
                  <option>Mr</option>
                  <option>Mrs</option>
                  <option>Ms</option>
                </select>
              </label>
              <label className="text-sm">
                First Name *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label className="text-sm">
                Last Name *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </label>
              <label className="text-sm">
                Mobile *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
              <label className="text-sm sm:col-span-2">
                Email *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className="text-sm sm:col-span-2">
                Address *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={address1} onChange={(e) => setAddress1(e.target.value)} />
              </label>
              <label className="text-sm">
                City *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={city} onChange={(e) => setCity(e.target.value)} />
              </label>
              <label className="text-sm">
                State *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={stateName} onChange={(e) => setStateName(e.target.value)} />
              </label>
              <label className="text-sm">
                Postal Code *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={postal} onChange={(e) => setPostal(e.target.value)} />
              </label>
              <label className="text-sm">
                PAN *
                <input className="mt-1 w-full rounded-lg border px-3 py-2" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} />
              </label>
            </div>
            <div className="mt-6 flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="rounded-lg border px-4 py-2 text-sm">
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!firstName || !lastName || !phone || !address1 || !city || !pan) {
                    setError("Please fill all required fields.");
                    return;
                  }
                  setError(null);
                  setStep(3);
                }}
                className="rounded-lg bg-[#e05a17] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Next
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h1 className="text-xl font-semibold">Choose membership</h1>
            <div className="mt-4 grid gap-3">
              {(plans.length
                ? plans
                : [
                    {
                      id: "active_2100",
                      name: "Active Member",
                      price: 2100,
                      description: "1 free online consult / year",
                    },
                    {
                      id: "premium_4500",
                      name: "Premium Member",
                      price: 4500,
                      description: "All consultations free for 1 year",
                    },
                  ]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTier(p.id as "active_2100" | "premium_4500")}
                  className={`rounded-xl border p-4 text-left ${tier === p.id ? "border-[#e05a17] bg-orange-50" : "border-black/10"}`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>{p.name}</span>
                    <span>₹{p.price.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#6e6e73]">{p.description}</p>
                </button>
              ))}
            </div>
            <div className="mt-6 max-h-56 overflow-y-auto rounded-lg border p-3 text-xs leading-relaxed">
              <h2 className="mb-2 font-semibold">{agreement?.title}</h2>
              <div dangerouslySetInnerHTML={{ __html: agreement?.body_html || "" }} />
            </div>
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" checked={agreementAccepted} onChange={(e) => setAgreementAccepted(e.target.checked)} />
              I have read and agree to the Alok Ji Parivar Distributor Application and Agreement.
            </label>
            <div className="mt-6 flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="rounded-lg border px-4 py-2 text-sm">
                Back
              </button>
              <button
                type="button"
                disabled={!agreementAccepted || busy}
                onClick={() => setStep(4)}
                className="rounded-lg bg-[#e05a17] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                Continue to payment
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <h1 className="text-xl font-semibold">Payment</h1>
            <p className="mt-2 text-sm text-[#6e6e73]">
              Pay ₹{tier === "active_2100" ? "2,100" : "4,500"} for your non-refundable annual membership. Credentials
              (Member ID + password) will be emailed after payment.
            </p>
            <form onSubmit={submitAndPay} className="mt-6">
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg bg-[#e05a17] py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Processing…" : "Pay & activate membership"}
              </button>
              <button type="button" onClick={() => setStep(3)} className="mt-3 w-full rounded-lg border py-2 text-sm">
                Back
              </button>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
