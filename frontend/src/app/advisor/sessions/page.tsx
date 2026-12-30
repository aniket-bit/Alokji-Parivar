"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";

type Session = {
  id: string;
  room_code: string;
  is_active: boolean;
  member: { full_name: string | null; email: string };
  message_count: number;
  call_count: number;
  created_at: string | null;
};

export default function AdvisorSessionsPage() {
  const [rows, setRows] = useState<Session[]>([]);

  useEffect(() => {
    apiClient.get("/api/v1/advisor/sessions").then((res) => setRows(res.data.data as Session[]));
  }, []);

  return (
    <div>
      <h1 className="text-[36px] font-semibold tracking-tight text-[#1d1d1f]">My consultations</h1>
      <p className="mt-2 text-[15px] text-[#6e6e73]">Every member conversation and voice call tied to your account.</p>

      <div className="mt-10 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[var(--shadow-soft)]">
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-[14px] text-[#6e6e73]">No consultations yet.</p>
        ) : (
          <ul className="divide-y divide-black/[0.06]">
            {rows.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-medium text-[#1d1d1f]">{s.member.full_name ?? s.member.email}</p>
                  <p className="text-[13px] text-[#86868b]">
                    Room {s.room_code} · {s.message_count} messages · {s.call_count} calls
                    {s.created_at ? ` · ${new Date(s.created_at).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/advisor/sessions/${s.id}`} className="rounded-full border border-black/[0.12] px-4 py-2 text-[13px] font-medium">
                    View history
                  </Link>
                  <Link href={`/advisor/chat/${s.room_code}`} className="rounded-full bg-[#0071e3] px-4 py-2 text-[13px] font-medium text-white">
                    Open chat
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
