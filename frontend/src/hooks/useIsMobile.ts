"use client";

import { useEffect, useState } from "react";

const MOBILE_MAX_WIDTH = 1023;

/** Matches Tailwind `lg` breakpoint — mobile/tablet vs desktop nav. */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}
