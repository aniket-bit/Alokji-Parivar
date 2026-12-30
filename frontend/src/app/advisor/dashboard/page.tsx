"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { formatBookingWhen } from "@/lib/formatDateTime";
import { apiClient } from "@/lib/apiClient";

type Stats = {
  sessions_total: number;
  sessions_active: number;
  messages_total: number;
  calls_total: number;
  bookings_upcoming: number;
  bookings_total: number;
  slots_free: number;
  slots_booked: number;
};
type Session = {
  id: string;
  room_code: string;
  member: { full_name: string | null; email: string };
  message_count: number;
  call_count: number;
  created_at: string | null;
};
type Booking = {
  id: string;
  mode: string;
  status: string;
  slot_start: string;
  service_topic?: string | null;
  meeting_link?: string | null;
  member: { full_name: string | null; email: string; phone: string | null };
};
type Profile = {
  full_name: string | null;
  email: string;
  avatar_url?: string | null;
  astrologer_bio?: string | null;
  consultation_fee_inr?: number | null;
  bookable?: boolean;
};

function modeLabel(mode: string) {
  return mode === "online" ? "Online" : "In person";
}

export default function AdvisorDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Session[]>([]);
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    apiClient.get("/api/v1/advisor/dashboard").then((res) => setStats(res.data.data as Stats));
    apiClient.get("/api/v1/advisor/sessions").then((res) => {
      const rows = res.data.data as Session[];
      setRecent(rows.slice(0, 5));
    });
    apiClient.get("/api/v1/advisor/bookings").then((res) => {
      const rows = res.data.data as Booking[];
      const now = Date.now();
      setUpcoming(
        rows
          .filter(
            (b) => b.status !== "cancelled" && b.status !== "completed" && new Date(b.slot_start).getTime() >= now,
          )
          .slice(0, 5),
      );
    });
    apiClient.get("/api/v1/advisor/profile").then((res) => setProfile(res.data.data as Profile));
  }, []);

  const cards = useMemo(
    () => [
      { label: "Upcoming bookings", value: stats?.bookings_upcoming ?? "—", href: "/advisor/bookings" },
      { label: "Free slots", value: stats?.slots_free ?? "—", href: "/advisor/bookings" },
      { label: "Booked slots", value: stats?.slots_booked ?? "—", href: "/advisor/bookings" },
      { label: "Chat sessions", value: stats?.sessions_total ?? "—", href: "/advisor/sessions" },
    ],
    [stats],
  );

  return (
    <div>
      <h1 className="text-[36px] font-semibold tracking-tight text-[#1d1d1f]">Dashboard</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">Your work at a glance — separate from the public member site.</p>

      {profile && (
        <div className="mt-10 flex flex-col gap-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)] sm:flex-row sm:items-start">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#4a1a1a] to-[#c9a227]">
            {profile.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt={profile.full_name || "Advisor photo"}
                fill
                className="object-cover"
                unoptimized={profile.avatar_url.startsWith("http")}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[20px] font-semibold text-white">
                {(profile.full_name || profile.email).slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[22px] font-semibold text-[#1d1d1f]">{profile.full_name ?? "Advisor"}</p>
            <p className="text-[14px] text-[#6e6e73]">{profile.email}</p>
            {profile.consultation_fee_inr && profile.consultation_fee_inr > 0 ? (
              <p className="mt-2 text-[15px] font-medium text-[#1d1d1f]">
                Consultation fee: ₹{profile.consultation_fee_inr.toLocaleString("en-IN")}
              </p>
            ) : (
              <p className="mt-2 text-[14px] text-amber-700">
                No consultation fee set — chat, call, and booking are disabled until admin configures your fee.
              </p>
            )}
            {profile.astrologer_bio ? (
              <p className="mt-3 text-[14px] leading-relaxed text-[#424245]">{profile.astrologer_bio}</p>
            ) : (
              <p className="mt-3 text-[14px] text-[#86868b]">Your public bio will appear here once admin adds it.</p>
            )}
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[var(--shadow-soft)] transition hover:border-[#0071e3]/30"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">{c.label}</p>
            <p className="mt-2 text-[32px] font-semibold tabular-nums text-[#1d1d1f]">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Upcoming meetings</h2>
          <Link href="/advisor/bookings" className="text-[14px] font-medium text-[#0071e3] hover:underline">
            View schedule
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
          {upcoming.length === 0 ? (
            <p className="px-6 py-12 text-center text-[14px] text-[#6e6e73]">No upcoming bookings.</p>
          ) : (
            <ul className="divide-y divide-black/[0.06]">
              {upcoming.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-medium text-[#1d1d1f]">
                      {b.service_topic ?? "Consultation"} · {modeLabel(b.mode)}
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-[#1d1d1f]">{formatBookingWhen(b.slot_start)}</p>
                    <p className="text-[13px] text-[#86868b]">{b.member.full_name ?? b.member.email}</p>
                  </div>
                  {b.meeting_link && b.mode === "online" && (
                    <a
                      href={b.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[#0071e3] px-4 py-2 text-[13px] font-medium text-white"
                    >
                      Join meeting
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Recent chat sessions</h2>
          <Link href="/advisor/sessions" className="text-[14px] font-medium text-[#0071e3] hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
          {recent.length === 0 ? (
            <p className="px-6 py-12 text-center text-[14px] text-[#6e6e73]">
              No chat sessions yet. Members will appear here when they open a chat with you.
            </p>
          ) : (
            <ul className="divide-y divide-black/[0.06]">
              {recent.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-medium text-[#1d1d1f]">{s.member.full_name ?? s.member.email}</p>
                    <p className="text-[13px] text-[#86868b]">
                      {s.message_count} messages · {s.call_count} calls
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/advisor/sessions/${s.id}`}
                      className="rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium"
                    >
                      History
                    </Link>
                    <Link
                      href={`/advisor/chat/${s.room_code}`}
                      className="rounded-full bg-[#0071e3] px-4 py-2 text-[13px] font-medium text-white"
                    >
                      Open chat
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
