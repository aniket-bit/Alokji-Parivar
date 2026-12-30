"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiClient, apiErrorMessage } from "@/lib/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { AvatarBubble } from "@/components/chat/AvatarBubble";
import { ChatPayModal } from "@/components/chat/ChatPayModal";
import { advisorWhatsAppUrl } from "@/lib/advisorWhatsApp";
import { useWhatsAppContactStore } from "@/store/useWhatsAppContactStore";

type Advisor = {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url?: string | null;
  consultation_fee_inr?: number | null;
  is_online: boolean;
  phone?: string | null;
  whatsapp_url?: string | null;
};

type Conversation = {
  id: string;
  room_code: string;
  astrologer?: Advisor;
  member?: { id: string; full_name: string | null; email: string; phone?: string | null; avatar_url?: string | null };
  last_message?: { body: string; created_at?: string | null; sender_id?: string } | null;
};

export function ChatHubLayout({
  mode,
  children,
}: {
  mode: "user" | "advisor";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [payAdvisor, setPayAdvisor] = useState<Advisor | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const setBookingContact = useWhatsAppContactStore((s) => s.setBookingContact);

  function syncAdvisorWhatsApp(advisor?: Advisor | null) {
    const url = advisorWhatsAppUrl(advisor);
    if (url) {
      setBookingContact(url, `WhatsApp ${advisor?.full_name ?? "advisor"}`);
    }
  }

  const activeRoom = pathname?.split("/").pop() ?? "";

  const load = useCallback(() => {
    if (!user) return;
    if (mode === "user") {
      apiClient.get("/api/v1/live-chat/inbox").then((res) => {
        const data = res.data.data as { advisors: Advisor[]; conversations: Conversation[] };
        setAdvisors(data.advisors ?? []);
        setConversations(data.conversations ?? []);
      });
    } else {
      apiClient.get("/api/v1/advisor/sessions").then((res) => {
        setConversations(res.data.data as Conversation[]);
      });
    }
  }, [mode, user]);

  useEffect(() => {
    const refresh = () => load();
    window.addEventListener("astro-chat-updated", refresh);
    return () => window.removeEventListener("astro-chat-updated", refresh);
  }, [load]);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => {
      clearInterval(t);
      setBookingContact(null);
    };
  }, [load, setBookingContact]);

  async function openWithAdvisor(astrologerId: string) {
    const advisor = advisors.find((a) => a.id === astrologerId);
    if (!advisor) return;
    syncAdvisorWhatsApp(advisor);
    setNotice(null);
    if (!advisor.is_online) {
      setNotice("This astrologer is busy right now.");
      return;
    }

    setOpeningId(astrologerId);
    try {
      const accessRes = await apiClient.get("/api/v1/live-chat/access", {
        params: { astrologer_id: astrologerId },
      });
      const access = accessRes.data.data as { has_access: boolean };
      if (!access.has_access) {
        setPayAdvisor(advisor);
        return;
      }
      const { data } = await apiClient.post("/api/v1/live-chat/sessions", null, {
        params: { astrologer_id: astrologerId },
      });
      router.push(mode === "user" ? `/chat/${data.data.room_code}` : `/advisor/chat/${data.data.room_code}`);
      load();
    } catch (err) {
      const message = apiErrorMessage(err, "Could not start this conversation.");
      if (message.toLowerCase().includes("busy")) {
        setNotice(message);
        return;
      }
      setPayAdvisor(advisor);
    } finally {
      setOpeningId(null);
    }
  }

  async function onChatPaid() {
    if (!payAdvisor) return;
    const id = payAdvisor.id;
    setPayAdvisor(null);
    setOpeningId(id);
    try {
      const { data } = await apiClient.post("/api/v1/live-chat/sessions", null, {
        params: { astrologer_id: id },
      });
      router.push(`/chat/${data.data.room_code}`);
      load();
    } catch (err) {
      window.alert(apiErrorMessage(err, "Payment received but chat could not start. Please try again."));
    } finally {
      setOpeningId(null);
    }
  }

  const base = mode === "user" ? "/chat" : "/advisor/chat";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-120px)] max-w-[1200px] gap-0 overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[var(--shadow-soft)] lg:mx-8 lg:my-8">
      <aside className="flex w-full max-w-[300px] shrink-0 flex-col border-r border-black/[0.06] bg-[#fbfbfd]">
        <div className="border-b border-black/[0.06] px-4 py-4">
          <h2 className="text-[17px] font-semibold text-[#1d1d1f]">
            {mode === "user" ? "Messages" : "Clients"}
          </h2>
          {mode === "user" && (
            <p className="mt-2 rounded-lg bg-[#fff9e6] px-2 py-1.5 text-[11px] text-[#5c4a00]">
              ₹100 before each conversation, then ₹100 for every 15 minutes. The chat pauses for a break after each 15 minutes.
            </p>
          )}
          <p className="mt-0.5 text-[12px] text-[#86868b]">
            {mode === "user" ? "Advisors & your chat history" : "Tap a client to open chat"}
          </p>
          {notice && <p className="mt-2 text-[12px] text-[#9a3412]">{notice}</p>}
        </div>
        <div className="flex-1 overflow-y-auto">
          {mode === "user" && (
            <>
              <p className="px-4 pt-4 text-[11px] font-semibold uppercase tracking-wide text-[#86868b]">Advisors</p>
              <ul className="px-2 pb-2">
                {advisors.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      disabled={openingId === a.id}
                      onClick={() => void openWithAdvisor(a.id)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-black/[0.04]"
                    >
                      <AvatarBubble name={a.full_name} email={a.email} imageUrl={a.avatar_url} online={a.is_online} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[#1d1d1f]">{a.full_name ?? "Advisor"}</p>
                        <p className="text-[11px] text-[#86868b]">{a.is_online ? "Online" : "Busy"}</p>
                        <p className="text-[10px] font-medium text-[var(--maroon,#4a1a1a)]">₹100 / 15 min</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="px-4 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#86868b]">Your chats</p>
            </>
          )}
          <ul className="px-2 py-2">
            {conversations.map((c) => {
              const room = c.room_code;
              const isActive = activeRoom === room;
              const peer =
                mode === "user"
                  ? c.astrologer
                  : c.member;
              const label = peer?.full_name ?? peer?.email ?? "Chat";
              const preview = c.last_message?.body ?? "No messages yet";
              return (
                <li key={c.id}>
                  <Link
                    href={`${base}/${room}`}
                    onClick={() => {
                      if (mode === "user") syncAdvisorWhatsApp(c.astrologer);
                    }}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                      isActive ? "bg-[#0071e3]/10" : "hover:bg-black/[0.04]"
                    }`}
                  >
                    <AvatarBubble
                      name={peer?.full_name}
                      email={peer?.email}
                      imageUrl={"avatar_url" in (peer || {}) ? (peer as Advisor).avatar_url : undefined}
                      online={mode === "user" && peer && "is_online" in peer ? (peer as Advisor).is_online : undefined}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[#1d1d1f]">{label}</p>
                      <p className="truncate text-[12px] text-[#86868b]">{preview}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
            {conversations.length === 0 && (
              <p className="px-4 py-8 text-center text-[13px] text-[#86868b]">
                {mode === "user" ? "Pick an advisor to start." : "No clients yet."}
              </p>
            )}
          </ul>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
      {payAdvisor && (
        <ChatPayModal advisor={payAdvisor} onClose={() => setPayAdvisor(null)} onPaid={() => void onChatPaid()} />
      )}
    </div>
  );
}
