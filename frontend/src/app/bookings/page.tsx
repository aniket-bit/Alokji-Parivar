"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SlotPickerGrid, type CalendarSlot } from "@/components/booking/SlotPickerGrid";
import { formatBookingWhen } from "@/lib/formatDateTime";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { extractApiErrorCode } from "@/lib/syncCartStock";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";

type Booking = {
  id: string;
  astrologer_id: string;
  availability_slot_id?: string | null;
  mode: string;
  status: string;
  slot_start: string;
  slot_end: string;
  customer_phone: string;
  customer_notes?: string | null;
  service_topic?: string | null;
  meeting_link?: string | null;
  venue_address?: string | null;
  astrologer?: { full_name: string | null; email: string };
};

type AvailSlot = CalendarSlot;

function formatWhen(iso: string) {
  return formatBookingWhen(iso);
}

function statusTone(status: string) {
  if (status === "cancelled") return "bg-red-100 text-red-800";
  if (status === "completed") return "bg-gray-100 text-gray-700";
  return "bg-emerald-100 text-emerald-800";
}

export default function MyBookingsPage() {
  const user = useAuthStore((s) => s.user);
  const { openSignIn } = useAuthUi();
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [slots, setSlots] = useState<AvailSlot[]>([]);
  const [editPhone, setEditPhone] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editSlotId, setEditSlotId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!user) return;
    setLoading(true);
    apiClient
      .get("/api/v1/bookings/mine")
      .then((res) => setRows(res.data.data as Booking[]))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    load();
  }, [user, load]);

  async function openEdit(b: Booking) {
    if (b.status === "cancelled" || b.status === "completed") return;
    setEditing(b);
    setEditPhone(b.customer_phone);
    setEditNotes(b.customer_notes ?? "");
    setEditSlotId(b.availability_slot_id ?? "");
    setError(null);
    try {
      const { data } = await apiClient.get("/api/v1/bookings/slot-calendar", {
        params: { astrologer_id: b.astrologer_id, mode: b.mode },
      });
      setSlots(data.data as AvailSlot[]);
    } catch {
      setSlots([]);
    }
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editSlotId && editSlotId !== editing.availability_slot_id) {
      const picked = slots.find((s) => s.id === editSlotId);
      if (!picked || picked.status !== "free") {
        setError("That time is already booked. Pick a green free slot on a different date or time.");
        return;
      }
    }
    setBusy(true);
    setError(null);
    try {
      await apiClient.patch(`/api/v1/bookings/${editing.id}`, {
        customer_phone: editPhone.trim(),
        customer_notes: editNotes.trim() || null,
        availability_slot_id: editSlotId && editSlotId !== editing.availability_slot_id ? editSlotId : undefined,
      });
      setEditing(null);
      setMessage("Booking updated.");
      load();
    } catch (err) {
      const code = extractApiErrorCode(err);
      setError(code === "conflict" ? "That slot was just taken. Pick another time." : "Could not update booking. Pick another slot or try again.");
      if (code === "conflict") load();
    } finally {
      setBusy(false);
    }
  }

  async function cancelBooking(id: string) {
    if (!window.confirm("Cancel this consultation? The time slot will be released.")) return;
    setBusy(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/bookings/${id}`);
      setMessage("Booking cancelled.");
      load();
    } catch {
      setError("Could not cancel this booking.");
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-serif text-[28px] font-bold text-[var(--maroon)]">My bookings</h1>
        <p className="mt-4 text-[15px] text-[var(--text-secondary)]">Sign in to view and manage your consultations.</p>
        <button
          type="button"
          onClick={openSignIn}
          className="mt-8 rounded-full bg-[var(--maroon)] px-8 py-3 text-[15px] font-medium text-white"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[900px] px-5 py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[clamp(1.75rem,4vw,2.25rem)] font-bold text-[var(--maroon)]">My bookings</h1>
          <p className="mt-2 text-[15px] text-[var(--text-secondary)]">View, reschedule, or cancel your consultations.</p>
        </div>
        <Link
          href="/#book"
          className="rounded-full bg-[var(--at-yellow)] px-6 py-2.5 text-[14px] font-bold text-[var(--at-nav-text)]"
        >
          Book new session
        </Link>
      </div>

      {message && (
        <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800" role="status">
          {message}
        </p>
      )}
      {error && !editing && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700" role="alert">
          {error}
        </p>
      )}

      {loading && <p className="mt-12 text-center text-[15px] text-[#6e6e73]">Loading bookings…</p>}

      {!loading && rows.length === 0 && (
        <div className="mt-12 rounded-2xl border border-black/10 bg-white p-10 text-center shadow-sm">
          <p className="text-[17px] font-medium text-[#1d1d1f]">No bookings yet</p>
          <p className="mt-2 text-[14px] text-[#6e6e73]">Book a consultation with an advisor on the home page.</p>
          <Link href="/#book" className="mt-6 inline-block text-[15px] font-semibold text-[var(--maroon)] underline">
            Book a consultation
          </Link>
        </div>
      )}

      <ul className="mt-10 space-y-4">
        {rows.map((b) => {
          const canChange = b.status !== "cancelled" && b.status !== "completed" && new Date(b.slot_start) > new Date();
          return (
            <li key={b.id} className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[17px] font-semibold text-[#1d1d1f]">
                    {b.service_topic ?? "Consultation"} · {b.mode === "online" ? "Online" : "In person"}
                  </p>
                  <p className="mt-1 text-[14px] text-[#6e6e73]">
                    with {b.astrologer?.full_name ?? b.astrologer?.email ?? "Advisor"}
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-[#1d1d1f]">{formatWhen(b.slot_start)}</p>
                  <p className="mt-1 text-[13px] text-[#86868b]">Phone: {b.customer_phone}</p>
                  {b.customer_notes && <p className="mt-2 text-[13px] text-[#6e6e73]">Notes: {b.customer_notes}</p>}
                  {b.meeting_link && b.status !== "cancelled" && (
                    <a href={b.meeting_link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[14px] text-[#0071e3] hover:underline">
                      Join video meeting
                    </a>
                  )}
                </div>
                <span className={`rounded-full px-3 py-1 text-[12px] font-semibold capitalize ${statusTone(b.status)}`}>
                  {b.status}
                </span>
              </div>
              {canChange && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-black/5 pt-5">
                  <button
                    type="button"
                    onClick={() => void openEdit(b)}
                    className="rounded-lg border border-black/15 px-4 py-2 text-[13px] font-semibold hover:bg-black/[0.03]"
                  >
                    Edit / reschedule
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void cancelBooking(b.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-[13px] font-semibold text-red-700 hover:bg-red-50"
                  >
                    Cancel booking
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setEditing(null)} />
          <div className="relative z-[81] w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-[20px] font-semibold text-[#1d1d1f]">Edit booking</h2>
            <p className="mt-1 text-[14px] text-[#6e6e73]">{formatWhen(editing.slot_start)}</p>
            <form onSubmit={(e) => void saveEdit(e)} className="mt-6 space-y-4">
              {slots.length > 0 && (
                <div>
                  <label className="mb-2 block text-[12px] font-semibold uppercase text-[#6e6e73]">
                    Reschedule — tap a green free slot
                  </label>
                  <SlotPickerGrid
                    slots={slots}
                    selectedId={editSlotId || editing.availability_slot_id || ""}
                    onSelect={setEditSlotId}
                    mode={editing.mode as "online" | "offline"}
                    onBookedDayOnly={() =>
                      setError("This day is fully booked. Choose another date with green availability.")
                    }
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-[12px] font-semibold uppercase text-[#6e6e73]">Phone</label>
                <input
                  className="w-full rounded-lg border border-black/10 px-3 py-2.5 text-[14px]"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold uppercase text-[#6e6e73]">Notes</label>
                <textarea
                  className="w-full rounded-lg border border-black/10 px-3 py-2.5 text-[14px]"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                />
              </div>
              {error && <p className="text-[13px] text-red-600">{error}</p>}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 rounded-full bg-[var(--maroon)] py-2.5 text-[14px] font-medium text-white disabled:opacity-50"
                >
                  {busy ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border px-5 py-2.5 text-[14px] font-medium"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
