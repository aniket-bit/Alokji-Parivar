/** WebSocket URL for chat — always same origin in browser so nginx can proxy /ws/ */
export function resolveChatWsUrl(roomId: string, token: string): string {
  if (typeof window !== "undefined") {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}/ws/v1/chat/${roomId}?token=${encodeURIComponent(token)}`;
  }
  const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  const wsBase = api.replace(/^http/, "ws");
  return `${wsBase}/ws/v1/chat/${roomId}?token=${encodeURIComponent(token)}`;
}
