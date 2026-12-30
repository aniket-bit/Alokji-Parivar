"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { translations, type Lang, type TranslationKey } from "@/i18n/translations";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "astroalok-lang";
export const LANG_CHANGE_EVENT = "astro-lang-change";

function readStoredLang(): Lang {
  if (typeof window === "undefined") return "hi";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "en" || stored === "hi" ? stored : "hi";
  } catch {
    return "hi";
  }
}

function applyDocumentLang(next: Lang) {
  document.documentElement.lang = next;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("hi");

  useEffect(() => {
    const stored = readStoredLang();
    setLangState(stored);
    applyDocumentLang(stored);
  }, []);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) {
        const next = readStoredLang();
        setLangState(next);
        applyDocumentLang(next);
      }
    }
    function onLangChange() {
      const next = readStoredLang();
      setLangState(next);
      applyDocumentLang(next);
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(LANG_CHANGE_EVENT, onLangChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(LANG_CHANGE_EVENT, onLangChange);
    };
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode */
    }
    applyDocumentLang(next);
    window.dispatchEvent(new CustomEvent(LANG_CHANGE_EVENT, { detail: next }));
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key] ?? translations.en[key] ?? key,
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
