"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/apiClient";

type Announcement = {
  message: string;
  link_url?: string | null;
  link_label?: string | null;
  announcement_type: string;
};

export function AnnouncementBar() {
  const [item, setItem] = useState<Announcement | null>(null);

  useEffect(() => {
    apiClient
      .get("/api/v1/announcements/active")
      .then((res) => setItem(res.data.data as Announcement | null))
      .catch(() => setItem(null));
  }, []);

  if (!item?.message) return null;

  const tone =
    item.announcement_type === "alert"
      ? "bg-red-700 text-white"
      : item.announcement_type === "promo"
        ? "bg-[#FF9500] text-[#1a1a1a]"
        : "bg-[var(--maroon)] text-white";

  return (
    <div className={`relative z-[60] px-4 py-2.5 text-center text-[13px] font-medium sm:text-[14px] ${tone}`} data-announcement-bar>
      <span>{item.message}</span>
      {item.link_url && (
        <Link href={item.link_url} className="ml-2 underline underline-offset-2">
          {item.link_label || "Learn more"}
        </Link>
      )}
    </div>
  );
}
