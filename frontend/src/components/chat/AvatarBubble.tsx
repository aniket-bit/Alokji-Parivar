"use client";

import Image from "next/image";

function initials(name: string | null | undefined, email?: string) {
  const base = (name || email || "?").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

export function AvatarBubble({
  name,
  email,
  imageUrl,
  size = 44,
  online,
  ring,
}: {
  name?: string | null;
  email?: string;
  imageUrl?: string | null;
  size?: number;
  online?: boolean;
  /** Subtle border for cards / selection grids */
  ring?: boolean;
}) {
  const src = imageUrl?.trim() || null;
  const fontSize = Math.max(10, Math.round(size * 0.28));

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full ${ring ? "ring-2 ring-white/25 ring-offset-2 ring-offset-transparent" : ""}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={name || "Avatar"}
          fill
          className="object-cover object-center"
          sizes={`${size}px`}
          unoptimized={src.startsWith("http")}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--maroon)] to-[var(--gold)] font-semibold text-white"
          style={{ fontSize }}
        >
          {initials(name, email)}
        </div>
      )}
      {online !== undefined && (
        <span
          className={`absolute bottom-0 right-0 z-10 h-3 w-3 rounded-full border-2 border-white ${
            online ? "bg-emerald-500" : "bg-[#86868b]"
          }`}
          title={online ? "Online" : "Busy"}
        />
      )}
    </div>
  );
}
