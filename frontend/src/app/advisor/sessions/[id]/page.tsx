"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

type Detail = {
  id: string;
  room_code: string;
  member: { full_name: string | null; email: string };
  messages: { id: string; sender_id: string; body: string; created_at: string | null }[];
  calls: {
    id: string;
    initiated_by: string;
    started_at: string | null;
    ended_at: string | null;
    duration_seconds: number | null;
    status: string;
  }[];
};

export default function AdvisorSessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const userId = useAuthStore((s) => s.user?.id);
  const [detail, setDetail] = useState<Detail | null>(null);

  useEffect(() => {
    apiClient.get(`/api/v1/advisor/sessions/${id}`).then((res) => setDetail(res.data.data as Detail));
  }, [id]);

  if (!detail) {
    return <p className="text-[15px] text-[#6e6e73]">Loading consultation…</p>;
  }

  return (
    <div>
      <Link href="/advisor/sessions" className="text-[13px] font-medium text-[#0071e3] hover:underline">
        ← All consultations
      </Link>
      <h1 className="mt-4 text-[32px] font-semibold text-[#1d1d1f]">{detail.member.full_name ?? detail.member.email}</h1>
      <p className="mt-1 text-[14px] text-[#86868b]">Room {detail.room_code}</p>

      <Link
        href={`/advisor/chat/${detail.room_code}`}
        className="mt-6 inline-flex rounded-full bg-[#0071e3] px-6 py-2.5 text-[14px] font-medium text-white"
      >
        Open live chat
      </Link>

      <section className="mt-10">
        <h2 className="text-[20px] font-semibold text-[#1d1d1f]">Message history</h2>
        <div className="mt-4 max-h-96 overflow-y-auto rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[var(--shadow-soft)]">
          {detail.messages.length === 0 ? (
            <p className="text-[14px] text-[#86868b]">No messages recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {detail.messages.map((m) => (
                <li
                  key={m.id}
                  className={`text-[14px] ${m.sender_id === userId ? "text-right text-[#0071e3]" : "text-[#1d1d1f]"}`}
                >
                  <span className="rounded-xl bg-[#f5f5f7] px-3 py-2 inline-block">{m.body}</span>
                  {m.created_at && (
                    <span className="mt-0.5 block text-[11px] text-[#86868b]">
                      {new Date(m.created_at).toLocaleString()}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-[20px] font-semibold text-[#1d1d1f]">Voice calls</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
          {detail.calls.length === 0 ? (
            <p className="px-5 py-8 text-[14px] text-[#86868b]">No voice calls logged yet.</p>
          ) : (
            <table className="min-w-full text-left text-[14px]">
              <thead className="bg-[#fbfbfd] text-[11px] uppercase tracking-wide text-[#86868b]">
                <tr>
                  <th className="px-5 py-3">Started</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {detail.calls.map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-3">{c.started_at ? new Date(c.started_at).toLocaleString() : "—"}</td>
                    <td className="px-5 py-3">{c.duration_seconds != null ? `${c.duration_seconds}s` : "—"}</td>
                    <td className="px-5 py-3 capitalize">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
