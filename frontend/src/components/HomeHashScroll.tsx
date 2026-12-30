"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { parseSectionHash, scrollToHomeSection } from "@/components/HomeSectionLink";

/** Scrolls to `/#section` after landing on the home page from another route. */
export function HomeHashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;

    const scrollToHash = (smooth: boolean) => {
      const { id, period } = parseSectionHash();
      if (!id) return;
      scrollToHomeSection(id, { period, smooth });
    };

    const onHashChange = () => scrollToHash(true);
    window.addEventListener("hashchange", onHashChange);

    const afterLayout = () => scrollToHash(false);
    requestAnimationFrame(() => requestAnimationFrame(afterLayout));
    const t = window.setTimeout(afterLayout, 200);
    const onLoad = () => afterLayout();
    window.addEventListener("load", onLoad);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("load", onLoad);
    };
  }, [pathname]);

  return null;
}
