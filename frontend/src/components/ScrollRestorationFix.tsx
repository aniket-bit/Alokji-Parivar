"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Prevent browser scroll restoration jumping to mid-page on hard refresh. */
export function ScrollRestorationFix() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";

    const hash = window.location.hash.replace(/^#/, "");
    if (pathname === "/" && !hash) {
      window.scrollTo(0, 0);
    }

    return () => {
      history.scrollRestoration = previous;
    };
  }, [pathname]);

  return null;
}
