"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { partnerApi } from "@/lib/partnerApiClient";
import { PartnerAuthGuard } from "@/components/partners/PartnerAuthGuard";
import { usePartnerAuthStore } from "@/store/usePartnerAuthStore";

type MePayload = {
  user: { id: string; email: string; full_name: string | null };
  login_code: string | null;
  partner_type: string;
  master_code: { code: string; id: string } | null;
  referral_codes: { code: string; id: string; label: string | null; master_code_id?: string | null }[];
  wallet: {
    locked_coins: number;
    redeemable_coins: number;
    redeemed_coins: number;
    lock_days: number;
  };
  genealogy?: {
    membership_id: string;
    member_code: string;
    tier: string;
    status: string;
    full_name: string | null;
    email: string;
    valid_until: string | null;
  }[];
  shop?: { discount_percent: number; min_order_inr: number };
};

type WalletEntry = {
  id: string;
  order_id: string;
  amount_coins: number;
  rate_percent: number;
  commission_type: string;
  status: string;
  redeemable_at: string;
};

function DashboardInner() {
  const router = useRouter();
  const clearSession = usePartnerAuthStore((s) => s.clearSession);
  const [me, setMe] = useState<MePayload | null>(null);
  const [entries, setEntries] = useState<WalletEntry[]>([]);
  const [refLabel, setRefLabel] = useState("");
  const [note, setNote] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    partnerApi.get("/api/v1/partners/me").then((res) => setMe(res.data.data as MePayload));
    partnerApi.get("/api/v1/partners/wallet").then((res) => {
      const d = res.data.data as { entries: WalletEntry[] };
      setEntries(d.entries ?? []);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createReferral(e: FormEvent) {
    e.preventDefault();
    if (!me?.master_code) return;
    setBusy(true);
    setError(null);
    try {
      await partnerApi.post("/api/v1/partners/referral-codes", {
        master_code_id: me.master_code.id,
        label: refLabel.trim() || null,
      });
      setRefLabel("");
      setMessage("Referral code created.");
      load();
    } catch {
      setError("Could not create referral code.");
    } finally {
      setBusy(false);
    }
  }

  async function requestRedeem(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await partnerApi.post("/api/v1/partners/wallet/redeem", { note: note.trim() || null });
      setMessage("Redemption request submitted. Admin will process payout.");
      setNote("");
      load();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(msg ?? "Could not request redemption.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await partnerApi.post("/api/v1/partners/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setMessage("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(msg ?? "Could not change password.");
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    clearSession();
    router.push("/partners/login");
  }

  if (!me) {
    return <p className="text-[#6e6e73]">Loading…</p>;
  }

  const w = me.wallet;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight">Welcome, {me.user.full_name ?? me.user.email}</h1>
          <p className="mt-1 text-[14px] text-[#6e6e73]">Commission wallet · coins unlock after {w.lock_days} days</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/partners/shop"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF9500] px-5 py-2.5 text-[14px] font-bold text-[#1a1a1a]"
          >
            🛒 Partner shop
          </Link>
          <button type="button" onClick={signOut} className="text-[14px] text-[#0071e3] hover:underline">
            Sign out
          </button>
        </div>
      </div>

      {me.login_code && (
        <div className="mt-6 rounded-2xl border border-[#FF9500]/30 bg-[#FFF9E6] p-5">
          <p className="text-[12px] font-semibold uppercase text-[#86868b]">Your partner login ID</p>
          <p className="mt-1 font-mono text-[24px] font-bold text-[#FF9500]">{me.login_code}</p>
          <p className="mt-2 text-[13px] text-[#6e6e73]">
            {me.partner_type === "cp"
              ? "Channel partner (CP)"
              : me.partner_type === "in"
                ? "Member (IN)"
                : "Referral partner (RF)"}{" "}
            · use this code to sign in
          </p>
        </div>
      )}

      {me.master_code && (
        <div className="mt-8 rounded-2xl border border-black/[0.08] bg-white p-5">
          <h2 className="text-[17px] font-semibold">Unilevel genealogy</h2>
          <p className="mt-1 text-[13px] text-[#6e6e73]">
            Direct members under your CP code {me.master_code.code}
          </p>
          {(me.genealogy?.length ?? 0) === 0 ? (
            <p className="mt-4 text-sm text-[#86868b]">No members yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-black/[0.06]">
              {me.genealogy!.map((m) => (
                <li key={m.membership_id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <p className="font-medium">{m.full_name || m.email}</p>
                    <p className="font-mono text-[12px] text-[#e05a17]">{m.member_code}</p>
                  </div>
                  <div className="text-right text-[12px] text-[#6e6e73]">
                    <p>{m.tier === "premium_4500" ? "₹4,500" : "₹2,100"} · {m.status}</p>
                    {m.valid_until && <p>Until {new Date(m.valid_until).toLocaleDateString()}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-[12px] font-semibold uppercase text-amber-800">Locked</p>
          <p className="mt-2 text-[28px] font-bold tabular-nums">{w.locked_coins.toLocaleString()}</p>
          <p className="text-[12px] text-amber-900/80">coins</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-[12px] font-semibold uppercase text-emerald-800">Redeemable</p>
          <p className="mt-2 text-[28px] font-bold tabular-nums">{w.redeemable_coins.toLocaleString()}</p>
          <p className="text-[12px] text-emerald-900/80">coins (1 coin = ₹1)</p>
        </div>
        <div className="rounded-2xl border border-black/[0.08] bg-white p-5">
          <p className="text-[12px] font-semibold uppercase text-[#86868b]">Redeemed</p>
          <p className="mt-2 text-[28px] font-bold tabular-nums">{w.redeemed_coins.toLocaleString()}</p>
        </div>
      </div>

      {me.master_code && (
        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-6">
          <h2 className="text-[17px] font-semibold">Your master (channel partner) code</h2>
          <p className="mt-2 font-mono text-[22px] font-bold text-[#FF9500]">{me.master_code.code}</p>
          <p className="mt-2 text-[13px] text-[#6e6e73]">Direct sales with this code earn you 10%. Referral codes under you earn 2% override.</p>
        </div>
      )}

      {me.referral_codes.length > 0 && (
        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6">
          <h2 className="text-[17px] font-semibold">Your referral codes</h2>
          <ul className="mt-3 space-y-2">
            {me.referral_codes.map((r) => (
              <li key={r.id} className="font-mono text-[15px]">
                {r.code}
                {r.label ? <span className="ml-2 text-[#6e6e73]">— {r.label}</span> : null}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-[#6e6e73]">Each referral code earns 8% on attributed orders.</p>
        </div>
      )}

      {me.master_code && (
        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6">
          <h2 className="text-[17px] font-semibold">Create referral code</h2>
          <form onSubmit={createReferral} className="mt-4 flex flex-wrap gap-3">
            <input
              className="min-w-[200px] flex-1 rounded-xl border border-black/[0.12] px-4 py-3 text-[14px]"
              placeholder="Label for this agent (optional)"
              value={refLabel}
              onChange={(e) => setRefLabel(e.target.value)}
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[14px] font-medium text-white disabled:opacity-50"
            >
              Generate RF code
            </button>
          </form>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6">
        <h2 className="text-[17px] font-semibold">Redeem coins</h2>
        <p className="mt-1 text-[13px] text-[#6e6e73]">
          Request payout of all redeemable coins. Available balance: ₹{w.redeemable_coins.toLocaleString()}.
        </p>
        <form onSubmit={requestRedeem} className="mt-4 space-y-3">
          <textarea
            className="w-full rounded-xl border border-black/[0.12] px-4 py-3 text-[14px]"
            placeholder="Bank / UPI details (optional note)"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            type="submit"
            disabled={busy || w.redeemable_coins <= 0}
            className="rounded-full bg-[#FF9500] px-6 py-2.5 text-[14px] font-bold disabled:opacity-50"
          >
            Request redemption
          </button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6">
        <h2 className="text-[17px] font-semibold">Change password</h2>
        <form onSubmit={changePassword} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            type="password"
            required
            className="rounded-xl border border-black/[0.12] px-4 py-3 text-[14px]"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <input
            type="password"
            required
            minLength={8}
            className="rounded-xl border border-black/[0.12] px-4 py-3 text-[14px]"
            placeholder="New password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={busy}
            className="sm:col-span-2 w-fit rounded-full border border-black/[0.12] px-5 py-2.5 text-[14px] font-medium disabled:opacity-50"
          >
            Update password
          </button>
        </form>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">{message}</p>}

      <div className="mt-8">
        <h2 className="text-[17px] font-semibold">Recent earnings</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-black/[0.06] bg-white">
          <table className="w-full min-w-[520px] text-left text-[13px]">
            <thead className="border-b border-black/[0.06] text-[#86868b]">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Coins</th>
                <th className="px-4 py-3">Rate</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Redeemable</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-[#6e6e73]">
                    No commissions yet. Share your code at checkout.
                  </td>
                </tr>
              ) : (
                entries.map((e) => (
                  <tr key={e.id} className="border-t border-black/[0.04]">
                    <td className="px-4 py-3 font-mono text-[11px]">{e.commission_type}</td>
                    <td className="px-4 py-3 tabular-nums">₹{e.amount_coins.toLocaleString()}</td>
                    <td className="px-4 py-3">{e.rate_percent}%</td>
                    <td className="px-4 py-3">{e.status}</td>
                    <td className="px-4 py-3 text-[12px]">{new Date(e.redeemable_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function PartnerDashboardPage() {
  return (
    <PartnerAuthGuard>
      <DashboardInner />
    </PartnerAuthGuard>
  );
}
