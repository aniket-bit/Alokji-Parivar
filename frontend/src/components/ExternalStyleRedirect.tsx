"use client";

import { useEffect } from "react";

type Props = { href: string };

/** Full navigation so deep links and old bookmarks land on the single-page experience. */
export function ExternalStyleRedirect({ href }: Props) {
  useEffect(() => {
    window.location.replace(href);
  }, [href]);
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center bg-[#f5f5f7] px-6">
      <div className="h-10 w-10 animate-pulse rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-400 opacity-80" />
      <p className="mt-6 text-[15px] text-[#6e6e73]">Taking you there…</p>
    </div>
  );
}
