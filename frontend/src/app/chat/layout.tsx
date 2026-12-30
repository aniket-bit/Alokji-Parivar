"use client";

import { ChatHubLayout } from "@/components/chat/ChatHubLayout";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <ChatHubLayout mode="user">{children}</ChatHubLayout>;
}
