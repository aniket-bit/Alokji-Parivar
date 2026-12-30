"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/context/LanguageContext";

const STORAGE_KEY = "astroalok-intro-seen";

type Props = {
  children: React.ReactNode;
};

/** Demo-style phone parchment intro — centered card on dark starfield, zoom-out exit. */
export function IntroGate({ children }: Props) {
  const { t } = useLanguage();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(STORAGE_KEY) === "1";
      setOpen(!seen);
    } catch {
      setOpen(true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [ready, open]);

  function dismiss() {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setOpen(false);
      setLeaving(false);
      window.dispatchEvent(new Event("astroalok-intro-done"));
    }, 900);
  }

  return (
    <>
      {children}
      {ready && open ? (
        <div
          className={`intro-gate${leaving ? " leaving" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={t("introOpenHint")}
        >
          <div className="intro-stars" aria-hidden />
          <div className="intro-lang">
            <LanguageToggle compact />
          </div>

          <div className="intro-card">
            <Image
              src="/img/intro.jpg"
              alt=""
              fill
              priority
              sizes="(max-width: 900px) 100vw, 420px"
              className="intro-art"
            />
            <div className="intro-center">
              <p className="intro-kicker">{t("introKicker")}</p>
              <h1 className="intro-title">{t("brandName")}</h1>
              <p className="intro-mantra" lang="hi">
                {t("introMantra")}
              </p>
              <p className="intro-mean">{t("introMeaning")}</p>
              <button type="button" className="intro-seal-btn" onClick={dismiss} aria-label={t("introOpenHint")}>
                <span className="intro-seal-glow" aria-hidden />
                <span className="intro-seal-face">ॐ</span>
              </button>
              <p className="intro-hint">{t("introOpenHint")}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
