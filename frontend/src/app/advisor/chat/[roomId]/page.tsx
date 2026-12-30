"use client";

import { useParams } from "next/navigation";
import { ChatRoomView } from "@/components/chat/ChatRoomView";

export default function AdvisorChatPage() {
  const params = useParams<{ roomId: string }>();
  return (
    <ChatRoomView
      roomId={params.roomId}
      backHref="/advisor/chat"
      backLabel="Clients"
      title="Live consultation"
      subtitle="Chat and voice calls with your client. All activity is saved to your history."
    />
  );
}
