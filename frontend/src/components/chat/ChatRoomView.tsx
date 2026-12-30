"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { useAuthUi } from "@/context/AuthUiContext";
import { VoiceCallPanel } from "@/components/chat/VoiceCallPanel";
import { ChatPayModal } from "@/components/chat/ChatPayModal";
import { resolveChatWsUrl } from "@/lib/chatWs";
import { advisorWhatsAppUrl } from "@/lib/advisorWhatsApp";
import { useWhatsAppContactStore } from "@/store/useWhatsAppContactStore";

type ChatLine = {
  id: string;
  kind: "chat" | "system";
  text: string;
  sender?: string;
  senderName?: string;
  isOwn?: boolean;
};

type ConnStatus = "connecting" | "connected" | "disconnected" | "error";

type RoomMeta = {
  whatsapp_url?: string | null;
  phone?: string | null;
  astrologer_id?: string;
  astrologer_name?: string | null;
  astrologer_email?: string | null;
  astrologer_avatar_url?: string | null;
  advisor_online?: boolean;
  viewer_is_member?: boolean;
  chat_timed?: boolean;
  chat_unlimited?: boolean;
  chat_on_break?: boolean;
  chat_seconds_remaining?: number;
  chat_requires_payment?: boolean;
  chat_can_send?: boolean;
};

type ChatRoomViewProps = {
  roomId: string;
  backHref: string;
  backLabel: string;
  title?: string;
  subtitle?: string;
};

function formatSystemMessage(data: Record<string, unknown>, localUserId: string): string | null {
  const event = data.event as string | undefined;
  const uid = data.user_id as string | undefined;
  const name = (data.display_name as string) || "Someone";
  if (event === "joined") {
    if (uid === localUserId) return null;
    return `${name} joined the conversation`;
  }
  if (event === "left") {
    if (uid === localUserId) return null;
    return `${name} left the conversation`;
  }
  const legacy = String(data.message ?? "");
  if (!legacy) return null;
  if (/^User [0-9a-f-]{36} joined /i.test(legacy)) return null;
  if (/^User [0-9a-f-]{36} left /i.test(legacy)) return null;
  return legacy;
}

export function ChatRoomView({
  roomId,
  backHref,
  backLabel,
  title = "Conversation",
  subtitle = "Message or start a voice call over the internet.",
}: ChatRoomViewProps) {
  const user = useAuthStore((s) => s.user);
  const { openSignIn } = useAuthUi();
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [input, setInput] = useState("");
  const [connStatus, setConnStatus] = useState<ConnStatus>("connecting");
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [advisorWa, setAdvisorWa] = useState<string | null>(null);
  const [advisorName, setAdvisorName] = useState<string | null>(null);
  const [meta, setMeta] = useState<RoomMeta | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [continueBusy, setContinueBusy] = useState(false);
  const [roomNotice, setRoomNotice] = useState<string | null>(null);
  const setBookingContact = useWhatsAppContactStore((s) => s.setBookingContact);
  const socketRef = useRef<WebSocket | null>(null);
  const signalHandlersRef = useRef<Set<(data: Record<string, unknown>) => void>>(new Set());
  const seenIdsRef = useRef<Set<string>>(new Set());

  const wsUrl = useMemo(() => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("accessToken") : null;
    return resolveChatWsUrl(roomId, token ?? "");
  }, [roomId]);

  const pushLine = useCallback((line: ChatLine) => {
    setLines((prev) => [...prev, line]);
  }, []);

  const handleWsMessage = useCallback(
    (raw: string, localUserId: string) => {
      try {
        const data = JSON.parse(raw) as Record<string, unknown>;
        const type = data.type as string;

          if (type === "message") {
          const msgId = data.message_id as string | undefined;
          if (msgId && seenIdsRef.current.has(msgId)) return;
          if (msgId) seenIdsRef.current.add(msgId);

          const senderId = data.sender_id as string | undefined;
          const text = String(data.body ?? "");
          if (senderId === localUserId && msgId) {
            setLines((prev) => {
              const withoutDupTemps = prev.filter(
                (l) => !(l.isOwn && l.id.startsWith("temp-") && l.text === text),
              );
              if (withoutDupTemps.some((l) => l.id === msgId)) return withoutDupTemps;
              return [
                ...withoutDupTemps,
                {
                  id: msgId,
                  kind: "chat" as const,
                  text,
                  sender: senderId,
                  senderName: (data.sender_name as string) || undefined,
                  isOwn: true,
                },
              ];
            });
          } else {
            pushLine({
              id: msgId ?? crypto.randomUUID(),
              kind: "chat",
              text,
              sender: senderId,
              senderName: (data.sender_name as string) || undefined,
              isOwn: senderId === localUserId,
            });
          }
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("astro-chat-updated"));
          }
          return;
        }
        if (type === "chat-blocked") {
          const message = String(data.message ?? "This conversation is paused.");
          setRoomNotice(message);
          setLines((prev) => prev.filter((line) => !(line.isOwn && line.id.startsWith("temp-"))));
          if (data.reason === "break" || data.reason === "pay") {
            setMeta((prev) =>
              prev
                ? {
                    ...prev,
                    chat_on_break: data.reason === "break",
                    chat_requires_payment: Boolean(data.requires_payment),
                    chat_can_send: false,
                    chat_seconds_remaining: 0,
                  }
                : prev,
            );
            setSecondsLeft(0);
          }
          if (data.reason === "busy") {
            setMeta((prev) => (prev ? { ...prev, advisor_online: false, chat_can_send: false } : prev));
          }
          return;
        }
        if (type === "system") {
          const text = formatSystemMessage(data, localUserId);
          if (text) pushLine({ id: crypto.randomUUID(), kind: "system", text });
          return;
        }
        if (type?.startsWith("webrtc-") || type === "call-event") {
          signalHandlersRef.current.forEach((h) => h(data));
          return;
        }
      } catch {
        pushLine({ id: crypto.randomUUID(), kind: "chat", text: raw });
      }
    },
    [pushLine],
  );

  const handleWsMessageRef = useRef(handleWsMessage);
  handleWsMessageRef.current = handleWsMessage;

  const loadMeta = useCallback(() => {
    if (!user) return;
    apiClient
      .get(`/api/v1/live-chat/rooms/${roomId}`)
      .then((res) => {
        const next = res.data.data as RoomMeta;
        setMeta(next);
        setSecondsLeft(typeof next.chat_seconds_remaining === "number" ? next.chat_seconds_remaining : null);
        const url = advisorWhatsAppUrl(next);
        setAdvisorWa(url);
        setAdvisorName(next.astrologer_name ?? null);
        if (url) setBookingContact(url, `WhatsApp ${next.astrologer_name ?? "advisor"}`);
      })
      .catch(() => {
        setAdvisorWa(null);
      });
  }, [roomId, user, setBookingContact]);

  useEffect(() => {
    if (!user) return;
    loadMeta();
    const timer = window.setInterval(loadMeta, 10000);
    return () => {
      window.clearInterval(timer);
      setBookingContact(null);
    };
  }, [roomId, user?.id, setBookingContact, loadMeta]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return prev;
        if (prev <= 1) {
          window.setTimeout(loadMeta, 400);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft === null || secondsLeft <= 0, loadMeta]);

  useEffect(() => {
    if (!user) return;
    setHistoryLoaded(false);
    seenIdsRef.current.clear();
    apiClient
      .get(`/api/v1/live-chat/rooms/${roomId}/messages`)
      .then((res) => {
        const rows = res.data.data as { id: string; sender_id: string; body: string }[];
        const hist: ChatLine[] = rows.map((m) => ({
          id: m.id,
          kind: "chat" as const,
          text: m.body,
          sender: m.sender_id,
          isOwn: m.sender_id === user.id,
        }));
        hist.forEach((m) => seenIdsRef.current.add(m.id));
        setLines(hist);
      })
      .catch(() => setLines([]))
      .finally(() => setHistoryLoaded(true));
  }, [roomId, user?.id]);

  useEffect(() => {
    if (!user || !historyLoaded) return;
    const userId = user.id;

    let cancelled = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let socket: WebSocket | null = null;

    function connect() {
      if (cancelled) return;
      setConnStatus("connecting");
      socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      socket.onopen = () => setConnStatus("connected");
      socket.onmessage = (ev) => handleWsMessageRef.current(ev.data, userId);
      socket.onclose = (ev) => {
        socketRef.current = null;
        if (cancelled || ev.code === 1000) {
          setConnStatus(ev.code === 1000 ? "disconnected" : "error");
          return;
        }
        setConnStatus("connecting");
        reconnectTimer = setTimeout(connect, 1500);
      };
      socket.onerror = () => setConnStatus("error");
    }

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      socket?.close(1000);
      socketRef.current = null;
    };
  }, [wsUrl, user?.id, historyLoaded]);

  function sendSignal(payload: Record<string, unknown>) {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ ...payload, sender_id: user?.id }));
  }

  function sendChat() {
    if (!input.trim() || !user) return;
    if (meta && meta.chat_can_send === false) return;
    if (meta?.viewer_is_member && meta.advisor_online === false) return;
    const body = input.trim();
    const tempId = `temp-${crypto.randomUUID()}`;
    seenIdsRef.current.add(tempId);
    pushLine({
      id: tempId,
      kind: "chat",
      text: body,
      sender: user.id,
      isOwn: true,
    });
    setInput("");
    sendSignal({ type: "message", body });
  }

  const registerSignal = useCallback((handler: (data: Record<string, unknown>) => void) => {
    signalHandlersRef.current.add(handler);
    return () => signalHandlersRef.current.delete(handler);
  }, []);

  if (!user) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-16 text-center">
        <p className="text-[17px] text-[#6e6e73]">Sign in to continue this conversation.</p>
        <button type="button" onClick={openSignIn} className="mt-6 rounded-full bg-[#0071e3] px-8 py-3 text-[15px] font-medium text-white">
          Sign in
        </button>
      </div>
    );
  }

  const statusBanner =
    connStatus === "connecting"
      ? "Connecting…"
      : connStatus === "connected"
        ? null
        : connStatus === "error"
          ? "Could not stay connected — refresh or sign in again."
          : "Disconnected";

  const memberView = meta?.viewer_is_member !== false && backHref === "/chat";
  const advisorBusy = memberView && meta?.advisor_online === false;
  const onBreak = Boolean(meta?.chat_on_break) || (secondsLeft === 0 && Boolean(meta?.chat_timed) && !meta?.chat_can_send);
  const needsPayment = Boolean(meta?.chat_requires_payment) || (memberView && meta?.chat_can_send === false && !meta?.chat_unlimited && !advisorBusy);
  const canCompose =
    connStatus === "connected" &&
    !advisorBusy &&
    !onBreak &&
    meta?.chat_can_send !== false &&
    !(secondsLeft === 0 && Boolean(meta?.chat_timed));

  const timerLabel =
    meta?.chat_timed && secondsLeft !== null && secondsLeft > 0 && !onBreak
      ? `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")} left in this 15-minute conversation`
      : null;

  async function continueAfterBreak() {
    if (!meta?.astrologer_id) return;
    setContinueBusy(true);
    setRoomNotice(null);
    try {
      await apiClient.post("/api/v1/live-chat/continue", null, { params: { astrologer_id: meta.astrologer_id } });
      loadMeta();
    } catch (err) {
      setRoomNotice(apiErrorMessage(err, "Could not continue this conversation."));
    } finally {
      setContinueBusy(false);
    }
  }

  return (
    <div className="flex h-full min-h-[480px] flex-col px-4 py-4 lg:px-6">
      <div className="mb-4">
        <Link href={backHref} className="text-[13px] font-medium text-[#0071e3] hover:underline lg:hidden">
          ← {backLabel}
        </Link>
        <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-[#1d1d1f]">{title}</h1>
        <p className="mt-1 text-[13px] text-[#6e6e73]">{subtitle}</p>
        {meta && (
          <p className="mt-2 text-[13px] font-medium text-[#1d1d1f]">
            Astrologer: {meta.advisor_online ? "Online" : "Busy"}
            {timerLabel ? ` · ${timerLabel}` : ""}
          </p>
        )}
        {advisorWa && backHref === "/chat" && (
          <a
            href={advisorWa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center rounded-full bg-[#25D366] px-4 py-2 text-[13px] font-semibold text-white"
          >
            WhatsApp {advisorName ?? "this astrologer"}
          </a>
        )}
      </div>

      <VoiceCallPanel roomId={roomId} sendSignal={sendSignal} onSignal={registerSignal} localUserId={user.id} />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm">
        {statusBanner && (
          <p
            className={`border-b border-black/[0.06] px-5 py-2.5 text-center text-[12px] ${
              connStatus === "error" ? "bg-red-50 text-red-700" : "bg-[#f5f5f7] text-[#86868b]"
            }`}
          >
            {statusBanner}
          </p>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {!historyLoaded && <p className="py-8 text-center text-[13px] text-[#86868b]">Loading history…</p>}
          {historyLoaded && lines.length === 0 && connStatus === "connected" && (
            <p className="py-8 text-center text-[13px] text-[#86868b]">Say hello — your messages appear here.</p>
          )}
          {lines.map((line) => (
            <div
              key={line.id}
              className={`mb-3 ${line.kind === "system" ? "text-center text-[12px] text-[#86868b]" : ""} ${
                line.kind === "chat" ? (line.isOwn ? "flex justify-end" : "flex justify-start") : ""
              }`}
            >
              {line.kind === "chat" ? (
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${
                    line.isOwn ? "bg-[#0071e3] text-white" : "bg-[#f5f5f7] text-[#1d1d1f]"
                  }`}
                >
                  {!line.isOwn && line.senderName && (
                    <span className="mb-0.5 block text-[11px] font-medium opacity-80">{line.senderName}</span>
                  )}
                  {line.text}
                </div>
              ) : (
                <span>{line.text}</span>
              )}
            </div>
          ))}
        </div>
        {(advisorBusy || onBreak || needsPayment || roomNotice) && (
          <div className="border-t border-black/[0.06] bg-[#fff9e6] px-5 py-4 text-[13px] text-[#1d1d1f]">
            {advisorBusy && <p>This astrologer is busy right now. Conversation opens when they are online.</p>}
            {!advisorBusy && (onBreak || needsPayment) && (
              <p>
                {onBreak
                  ? "15-minute conversation break. "
                  : "Pay ₹100 before this conversation. "}
                {memberView && meta?.chat_unlimited
                  ? "Continue when you are ready for the next 15 minutes."
                  : memberView
                    ? "Pay ₹100 to continue for the next 15 minutes."
                    : "Waiting for the client to continue."}
              </p>
            )}
            {roomNotice && <p className="mt-1 text-[#9a3412]">{roomNotice}</p>}
            {memberView && !advisorBusy && meta?.chat_unlimited && (onBreak || meta?.chat_can_send === false) && (
              <button
                type="button"
                disabled={continueBusy}
                onClick={() => void continueAfterBreak()}
                className="mt-3 rounded-full bg-[#1d1d1f] px-5 py-2 text-[13px] font-medium text-white disabled:opacity-50"
              >
                {continueBusy ? "Continuing…" : "Continue conversation"}
              </button>
            )}
            {memberView && !advisorBusy && !meta?.chat_unlimited && (needsPayment || onBreak) && meta?.astrologer_id && (
              <button
                type="button"
                onClick={() => setPayOpen(true)}
                className="mt-3 rounded-full bg-[#FFCC01] px-5 py-2 text-[13px] font-bold text-[#1d1d1f]"
              >
                Pay ₹100 to continue
              </button>
            )}
          </div>
        )}
        <div className="flex gap-3 border-t border-black/[0.06] bg-[#fbfbfd] p-4">
          <input
            className="min-h-[44px] flex-1 rounded-full border border-black/[0.1] bg-white px-4 text-[15px] outline-none focus:border-[#0071e3] focus:ring-1 focus:ring-[#0071e3]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a message"
            onKeyDown={(e) => e.key === "Enter" && sendChat()}
            disabled={!canCompose}
          />
          <button
            type="button"
            onClick={sendChat}
            disabled={!canCompose}
            className="rounded-full bg-[#0071e3] px-6 text-[14px] font-medium text-white transition hover:bg-[#0077ed] disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
      {payOpen && meta?.astrologer_id && (
        <ChatPayModal
          advisor={{
            id: meta.astrologer_id,
            full_name: meta.astrologer_name ?? null,
            email: meta.astrologer_email ?? "",
            avatar_url: meta.astrologer_avatar_url,
          }}
          onClose={() => setPayOpen(false)}
          onPaid={() => {
            setPayOpen(false);
            setRoomNotice(null);
            loadMeta();
          }}
        />
      )}
    </div>
  );
}
