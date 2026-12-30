import { resolveApiBaseUrl } from "@/lib/apiBaseUrl";

/** Resolve product image URLs from API (absolute S3, legacy API path, or relative). */
export function productImageSrc(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  const base = resolveApiBaseUrl();
  return `${base}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}
