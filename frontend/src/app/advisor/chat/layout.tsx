"use client";

import { ChatHubLayout } from "@/components/chat/ChatHubLayout";

export default function AdvisorChatLayout({ children }: { children: React.ReactNode }) {
  return <ChatHubLayout mode="advisor">{children}</ChatHubLayout>;
}
