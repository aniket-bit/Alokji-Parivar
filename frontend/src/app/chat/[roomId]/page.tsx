"use client";

import { useParams } from "next/navigation";
import { ChatRoomView } from "@/components/chat/ChatRoomView";

export default function ChatRoomPage() {
  const params = useParams<{ roomId: string }>();
  return (
    <ChatRoomView
      roomId={params.roomId}
      backHref="/chat"
      backLabel="Messages"
      title="Live chat"
      subtitle="Your messages are saved. You can return anytime."
    />
  );
}
