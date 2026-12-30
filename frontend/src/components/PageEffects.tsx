"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Prefer item-level targets so scroll reveals feel like the demo. */
const REVEAL_SELECTOR = [
  "main .svc-card",
  "main .demo-adv",
  "main .demo-step",
  "main .demo-quote",
  "main .horo-box",
  "main .mantra-cta",
  "main .faq-item",
  "main .rv",
  "main [data-rv]",
].join(", ");

const SKIP_REVEAL = ".demo-hero, #top, .intro-gate, header, footer, .services-marquee, .hero-fade-up";

/** Scroll progress bar, reveal-on-scroll, and back-to-top (demo motion). */
export function PageEffects() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setShowTop(window.scrollY > 500);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canIo = "IntersectionObserver" in window;

    function markIn(el: Element) {
      el.setAttribute("data-rv-in", "");
      el.classList.add("rv-in");
    }

    function markPending(el: Element) {
      if (el.matches(SKIP_REVEAL) || el.closest(SKIP_REVEAL)) return false;
      // Skip containers that only wrap the hero
      if (el.closest(".demo-hero")) return false;
      if (!el.hasAttribute("data-rv")) el.setAttribute("data-rv", "");
      return true;
    }

    if (reduce || !canIo) {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (markPending(el)) markIn(el);
      });
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            markIn(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );

    const seen = new WeakSet<Element>();

    function scan() {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (seen.has(el) || el.hasAttribute("data-rv-in")) return;
        if (!markPending(el)) return;
        seen.add(el);
        io.observe(el);
      });
    }

    let debounce: number | undefined;
    function scheduleScan() {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(scan, 60);
    }

    function revealIfInView() {
      document.querySelectorAll("[data-rv]:not([data-rv-in])").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 48) {
          markIn(el);
          io.unobserve(el);
        }
      });
    }

    scan();
    const timers = [100, 500, 1500, 3000].map((ms) =>
      window.setTimeout(() => {
        scan();
        revealIfInView();
      }, ms),
    );
    window.addEventListener("astroalok-intro-done", () => {
      scan();
      revealIfInView();
    });
    window.addEventListener("load", scan);
    window.addEventListener("scroll", revealIfInView, { passive: true });

    const mo = new MutationObserver(scheduleScan);
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true, subtree: true });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(debounce);
      window.removeEventListener("astroalok-intro-done", scan);
      window.removeEventListener("load", scan);
      window.removeEventListener("scroll", revealIfInView);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  if (pathname?.startsWith("/advisor") || pathname?.startsWith("/partners")) return null;

  return (
    <>
      <div
        className="scrollbar"
        style={{ position: "fixed", top: 0, left: 0, right: 0, transform: `scaleX(${progress / 100})` }}
        aria-hidden
      />
      <button
        type="button"
        className={`fab-top${showTop ? " show" : ""}`}
        aria-label="Back to top"
        style={{ position: "fixed", right: 22, bottom: 88, left: "auto", top: "auto" }}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑
      </button>
    </>
  );
}
