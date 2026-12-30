"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { TimeInput12h } from "@/components/ui/TimeInput12h";

type BirthForm = {
  date: string;
  time: string;
  place: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  sandbox?: boolean;
  productionFallback?: boolean;
  v2Fallback?: boolean;
};

const STORAGE_KEY = "astroVedikaBirth";

const defaultBirth: BirthForm = {
  date: "",
  time: "10:30",
  place: "Mumbai, India",
};

function loadBirth(): BirthForm {
  if (typeof window === "undefined") return defaultBirth;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultBirth;
    return { ...defaultBirth, ...JSON.parse(raw) };
  } catch {
    return defaultBirth;
  }
}

function saveBirth(b: BirthForm) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
}

export function FloatingVedikaChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [birth, setBirth] = useState<BirthForm>(defaultBirth);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBirth, setShowBirth] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBirth(loadBirth());
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const tzLabel =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat(undefined, { timeZoneName: "short" })
          .formatToParts(new Date())
          .find((p) => p.type === "timeZoneName")?.value ?? "local"
      : "local";

  const ask = useCallback(
    async (q: string) => {
      if (!birth.date || !birth.place) {
        setError("Add your birth date and city first.");
        setShowBirth(true);
        return;
      }
      const trimmed = q.trim();
      if (trimmed.length < 3) return;

      saveBirth(birth);
      setError(null);
      setMessages((m) => [...m, { role: "user", text: trimmed }]);
      setQuestion("");
      setBusy(true);

      try {
        const { data } = await apiClient.post("/api/v1/vedika/query", {
          question: trimmed,
          date: birth.date,
          time: birth.time || "12:00",
          place: birth.place,
          language: "en",
          assistant_name: "Alok Ji Parivar Guide",
        });
        const row = data.data as {
          response: string;
          sandbox?: boolean;
          production_fallback?: boolean;
          v2_fallback?: boolean;
        };
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: row.response,
            sandbox: row.sandbox,
            productionFallback: row.production_fallback,
            v2Fallback: row.v2_fallback,
          },
        ]);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          "Could not reach the astrology assistant. Try again in a moment.";
        setError(msg);
      } finally {
        setBusy(false);
      }
    },
    [birth],
  );

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  if (pathname?.startsWith("/advisor") || pathname?.startsWith("/partners")) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close astrology assistant" : "Open astrology AI assistant"}
        className="fixed right-4 top-[4.25rem] z-[58] flex items-center gap-2 rounded-full bg-[var(--maroon)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg ring-2 ring-white/20 transition hover:bg-[var(--maroon-dark)] sm:right-6 sm:top-20"
      >
        <span className="text-lg leading-none" aria-hidden>
          ✦
        </span>
        <span className="hidden sm:inline">Ask Astro AI</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] bg-black/40 sm:inset-auto sm:bottom-6 sm:right-6 sm:top-auto sm:left-auto sm:h-[min(32rem,calc(100vh-6rem))] sm:w-[min(24rem,calc(100vw-2rem))]"
          role="presentation"
          onClick={() => setOpen(false)}
        />
      )}

      {open && (
        <div
          className="fixed inset-x-3 bottom-3 top-[4.5rem] z-[71] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f0a1e] text-white shadow-2xl sm:inset-auto sm:bottom-8 sm:right-8 sm:top-auto sm:h-[min(32rem,calc(100vh-8rem))] sm:w-[min(24rem,calc(100vw-3rem))]"
          role="dialog"
          aria-label="Alok Ji Parivar AI assistant"
        >
          <header className="flex items-center justify-between border-b border-white/10 bg-[var(--maroon)] px-4 py-3">
            <div>
              <p className="text-[15px] font-semibold">Alok Ji Parivar AI</p>
              <p className="text-[11px] text-white/75">Powered by Vedika · times in {tzLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-white/80 hover:bg-white/10"
              aria-label="Close"
            >
              ✕
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-3">
            {showBirth && (
              <form
                className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3 text-[13px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveBirth(birth);
                  setShowBirth(false);
                  setError(null);
                }}
              >
                <p className="mb-2 font-semibold text-[var(--at-yellow)]">Your birth details</p>
                <div className="grid gap-2">
                  <label className="block">
                    <span className="text-white/60">Date</span>
                    <input
                      type="date"
                      required
                      value={birth.date}
                      onChange={(e) => setBirth({ ...birth, date: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-white/15 bg-black/30 px-2 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="text-white/60">Time ({tzLabel})</span>
                    <TimeInput12h
                      value={birth.time}
                      onChange={(time) => setBirth({ ...birth, time })}
                      selectClassName="mt-0.5 rounded-lg border border-white/15 bg-black/30 px-2 py-1.5 text-[14px] text-[#faf8f5]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-white/60">Birth city</span>
                    <input
                      type="text"
                      required
                      placeholder="Mumbai, India"
                      value={birth.place}
                      onChange={(e) => setBirth({ ...birth, place: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-white/15 bg-black/30 px-2 py-1.5"
                    />
                  </label>
                </div>
                <button type="submit" className="mt-2 w-full rounded-lg bg-[var(--at-yellow)] py-1.5 font-semibold text-[#1a1a1a]">
                  Save details
                </button>
              </form>
            )}

            {!showBirth && (
              <button
                type="button"
                className="mb-3 text-[12px] text-[var(--at-yellow)] underline"
                onClick={() => setShowBirth(true)}
              >
                Edit birth details
              </button>
            )}

            {messages.length === 0 && !busy && (
              <p className="text-[13px] leading-relaxed text-white/70">
                Ask about career, marriage, health, remedies, or your chart. Example: &ldquo;What are my career prospects?&rdquo;
              </p>
            )}

            <div className="space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[92%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto bg-[var(--maroon)] text-white"
                      : "mr-auto bg-white/10 text-white/95"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.v2Fallback && m.role === "assistant" && (
                    <p className="mt-1 text-[10px] text-emerald-200/80">Live Vedika chart &amp; transit data</p>
                  )}
                  {m.sandbox && m.role === "assistant" && (
                    <p className="mt-1 text-[10px] text-amber-200/80">
                      {m.productionFallback
                        ? "Demo fallback — Vedika full AI is temporarily down. Contact Vedika support."
                        : "Demo answer — add VEDIKA_API_KEY on the server."}
                    </p>
                  )}
                </div>
              ))}
              {busy && (
                <p className="text-[13px] text-white/50">Reading your chart…</p>
              )}
            </div>
            <div ref={bottomRef} />
          </div>

          {error && <p className="px-4 text-[12px] text-red-300">{error}</p>}

          <form onSubmit={onSubmit} className="border-t border-white/10 p-3">
            <div className="flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask your question…"
                disabled={busy}
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-[14px] placeholder:text-white/40 focus:border-[var(--at-yellow)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || question.trim().length < 3}
                className="shrink-0 rounded-xl bg-[var(--at-yellow)] px-4 py-2 text-[13px] font-semibold text-[#1a1a1a] disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
