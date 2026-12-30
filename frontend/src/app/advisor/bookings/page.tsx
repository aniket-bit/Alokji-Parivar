"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatBookingWhen } from "@/lib/formatDateTime";
import { apiClient } from "@/lib/apiClient";

type Member = { id: string; full_name: string | null; email: string; phone: string | null };
type Booking = {
  id: string;
  mode: string;
  status: string;
  slot_start: string;
  slot_end: string;
  customer_phone: string;
  customer_notes?: string | null;
  service_topic?: string | null;
  meeting_link?: string | null;
  venue_address?: string | null;
  chat_session_id?: string | null;
  member: Member;
};

type CalendarSlot = {
  id: string;
  mode: string;
  slot_start: string;
  slot_end: string;
  status: "free" | "booked";
};

function statusTone(status: string) {
  if (status === "cancelled") return "bg-red-100 text-red-800";
  if (status === "completed") return "bg-gray-100 text-gray-700";
  return "bg-emerald-100 text-emerald-800";
}

function modeLabel(mode: string) {
  return mode === "online" ? "Online (video)" : "In person";
}

function slotTimeLabel(iso: string) {
  return formatBookingWhen(iso);
}

export default function AdvisorBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [slots, setSlots] = useState<{ online: CalendarSlot[]; offline: CalendarSlot[] } | null>(null);
  const [slotMode, setSlotMode] = useState<"online" | "offline">("online");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiClient.get("/api/v1/advisor/bookings"),
      apiClient.get("/api/v1/advisor/slots"),
    ])
      .then(([bookingsRes, slotsRes]) => {
        setBookings(bookingsRes.data.data as Booking[]);
        setSlots(slotsRes.data.data as { online: CalendarSlot[]; offline: CalendarSlot[] });
      })
      .catch(() => {
        setBookings([]);
        setSlots(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const now = Date.now();
  const upcoming = useMemo(
    () =>
      bookings.filter(
        (b) => b.status !== "cancelled" && b.status !== "completed" && new Date(b.slot_start).getTime() >= now,
      ),
    [bookings, now],
  );
  const past = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "completed" || b.status === "cancelled" || new Date(b.slot_start).getTime() < now,
      ),
    [bookings, now],
  );

  const activeSlots = slotMode === "online" ? slots?.online ?? [] : slots?.offline ?? [];
  const freeCount = activeSlots.filter((s) => s.status === "free").length;
  const bookedCount = activeSlots.filter((s) => s.status === "booked").length;

  return (
    <div>
      <h1 className="text-[36px] font-semibold tracking-tight text-[#1d1d1f]">Bookings & schedule</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">
        Upcoming consultations, booked slots, and your published availability (managed by admin).
      </p>

      {loading ? (
        <p className="mt-12 text-[15px] text-[#6e6e73]">Loading…</p>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Upcoming</p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums">{upcoming.length}</p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Free slots</p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums text-emerald-700">
                {(slots?.online.filter((s) => s.status === "free").length ?? 0) +
                  (slots?.offline.filter((s) => s.status === "free").length ?? 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Booked slots</p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums text-orange-600">
                {(slots?.online.filter((s) => s.status === "booked").length ?? 0) +
                  (slots?.offline.filter((s) => s.status === "booked").length ?? 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[var(--shadow-soft)]">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#86868b]">Total bookings</p>
              <p className="mt-2 text-[28px] font-semibold tabular-nums">{bookings.length}</p>
            </div>
          </div>

          <section className="mt-12">
            <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Upcoming meetings</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
              {upcoming.length === 0 ? (
                <p className="px-6 py-12 text-center text-[14px] text-[#6e6e73]">No upcoming bookings.</p>
              ) : (
                <ul className="divide-y divide-black/[0.06]">
                  {upcoming.map((b) => (
                    <li key={b.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#1d1d1f]">
                              {b.service_topic ?? "Consultation"} · {modeLabel(b.mode)}
                            </p>
                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusTone(b.status)}`}>
                              {b.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[15px] font-medium text-[#1d1d1f]">{slotTimeLabel(b.slot_start)}</p>
                          <p className="mt-1 text-[13px] text-[#6e6e73]">
                            {b.member.full_name ?? b.member.email}
                            {b.member.phone ? ` · ${b.member.phone}` : ""}
                          </p>
                          {b.customer_notes && (
                            <p className="mt-2 text-[13px] text-[#86868b]">Notes: {b.customer_notes}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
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
                          {b.chat_session_id && (
                            <Link
                              href={`/advisor/chat`}
                              className="rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium"
                            >
                              Open chat
                            </Link>
                          )}
                        </div>
                      </div>
                      {b.mode === "offline" && b.venue_address && (
                        <p className="mt-2 text-[13px] text-[#6e6e73]">Venue: {b.venue_address}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="mt-12">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Published slots</h2>
              <div className="flex rounded-lg border border-black/[0.1] p-0.5">
                {(["online", "offline"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSlotMode(m)}
                    className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${
                      slotMode === m ? "bg-[#1d1d1f] text-white" : "text-[#6e6e73]"
                    }`}
                  >
                    {modeLabel(m)}
                  </button>
                ))}
              </div>
            </div>
            <p className="mb-3 text-[13px] text-[#86868b]">
              Green = free · Orange = booked · Slots are published by admin
            </p>
            <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
              {activeSlots.length === 0 ? (
                <p className="px-6 py-12 text-center text-[14px] text-[#6e6e73]">
                  No {slotMode} slots published yet.
                </p>
              ) : (
                <>
                  <p className="border-b border-black/[0.06] px-5 py-3 text-[13px] text-[#6e6e73]">
                    {freeCount} free · {bookedCount} booked
                  </p>
                  <ul className="max-h-[420px] divide-y divide-black/[0.06] overflow-y-auto">
                    {activeSlots.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3">
                        <span className="text-[14px] font-medium text-[#1d1d1f]">{slotTimeLabel(s.slot_start)}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            s.status === "free" ? "bg-emerald-100 text-emerald-800" : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {s.status === "free" ? "Free" : "Booked"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>

          {past.length > 0 && (
            <section className="mt-12">
              <h2 className="text-[22px] font-semibold text-[#1d1d1f]">Past & cancelled</h2>
              <div className="mt-4 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
                <ul className="divide-y divide-black/[0.06]">
                  {past.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div>
                        <p className="font-medium text-[#1d1d1f]">
                          {b.service_topic ?? "Consultation"} · {modeLabel(b.mode)}
                        </p>
                        <p className="text-[13px] text-[#86868b]">
                          {slotTimeLabel(b.slot_start)} · {b.member.full_name ?? b.member.email}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusTone(b.status)}`}>
                        {b.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
