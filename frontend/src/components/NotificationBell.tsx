"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { downloadInvoiceFile } from "@/lib/invoiceDownload";
import { useAuthStore } from "@/store/useAuthStore";

type NoteMeta = {
  order_id?: string;
  invoice_id?: string;
  invoice_number?: string;
  action?: string;
  download_path?: string;
};

type Note = {
  id: string;
  title: string;
  body: string;
  category: string;
  is_read: boolean;
  created_at: string | null;
  meta?: NoteMeta;
};

export function NotificationBell() {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Note[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    if (!user) return;
    apiClient
      .get("/api/v1/notifications/mine")
      .then((res) => setRows(res.data.data as Note[]))
      .catch(() => setRows([]));
  }, [user]);

  useEffect(() => {
    load();
    const onUpdate = () => load();
    window.addEventListener("astro-notifications-updated", onUpdate);
    const t = setInterval(load, 30000);
    return () => {
      window.removeEventListener("astro-notifications-updated", onUpdate);
      clearInterval(t);
    };
  }, [load]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  if (!user) return null;

  const unread = rows.filter((n) => !n.is_read).length;

  async function markRead(id: string) {
    await apiClient.post(`/api/v1/notifications/${id}/read`);
    load();
  }

  async function onDownloadInvoice(n: Note) {
    const path = n.meta?.download_path;
    if (!path) return;
    setDownloadingId(n.id);
    try {
      const num = n.meta?.invoice_number ?? n.meta?.invoice_id?.slice(0, 8) ?? "invoice";
      await downloadInvoiceFile(path, `invoice-${num}.html`);
      if (!n.is_read) await markRead(n.id);
    } catch {
      window.alert("Could not download invoice. Please sign in and try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg p-2 text-[var(--at-nav-text)] hover:bg-[var(--at-nav-hover)]"
        aria-label="Notifications"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 1 0-14 0v5l-2 2v1h18v-1l-2-2Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-[70] mt-2 w-[min(340px,90vw)] overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
          <p className="border-b border-black/5 px-4 py-3 text-[13px] font-semibold text-[#1d1d1f]">Notifications</p>
          <ul className="max-h-80 overflow-y-auto">
            {rows.length === 0 && <li className="px-4 py-8 text-center text-[13px] text-[#86868b]">No notifications yet.</li>}
            {rows.map((n) => {
              const showInvoice =
                n.meta?.action === "download_invoice" && n.meta?.download_path;
              return (
                <li
                  key={n.id}
                  className={`border-b border-black/[0.04] px-4 py-3 ${n.is_read ? "bg-white" : "bg-[#f0f7ff]"}`}
                >
                  <p className="text-[13px] font-semibold text-[#1d1d1f]">{n.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[#6e6e73]">{n.body}</p>
                  {showInvoice && (
                    <button
                      type="button"
                      disabled={downloadingId === n.id}
                      onClick={() => void onDownloadInvoice(n)}
                      className="mt-2 inline-flex items-center rounded-full bg-[var(--at-yellow)] px-4 py-1.5 text-[12px] font-bold text-[var(--at-nav-text)] hover:brightness-95 disabled:opacity-50"
                    >
                      {downloadingId === n.id ? "Downloading…" : "Download invoice"}
                    </button>
                  )}
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => void markRead(n.id)}
                      className="mt-2 block text-[11px] font-medium text-[#0071e3]"
                    >
                      Mark read
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
