export function advisorWhatsAppUrl(peer?: {
  whatsapp_url?: string | null;
  phone?: string | null;
} | null): string | null {
  if (peer?.whatsapp_url) return peer.whatsapp_url;
  const digits = (peer?.phone || "").replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `https://wa.me/${digits}` : null;
}
