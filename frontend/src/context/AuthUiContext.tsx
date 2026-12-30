"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type AuthView = "closed" | "signin" | "signup";

type AuthUiContextValue = {
  view: AuthView;
  openSignIn: () => void;
  openSignUp: () => void;
  close: () => void;
};

const AuthUiContext = createContext<AuthUiContextValue | null>(null);

export function AuthUiProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<AuthView>("closed");

  const openSignIn = useCallback(() => setView("signin"), []);
  const openSignUp = useCallback(() => setView("signup"), []);
  const close = useCallback(() => setView("closed"), []);

  const value = useMemo(
    () => ({
      view,
      openSignIn,
      openSignUp,
      close,
    }),
    [view, openSignIn, openSignUp, close],
  );

  return <AuthUiContext.Provider value={value}>{children}</AuthUiContext.Provider>;
}

export function useAuthUi() {
  const ctx = useContext(AuthUiContext);
  if (!ctx) throw new Error("useAuthUi must be used within AuthUiProvider");
  return ctx;
}
