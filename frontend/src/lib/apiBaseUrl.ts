/** Same-origin in the browser (IP, domain, localhost via nginx). Env URL during SSR. */
export function resolveApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
}
