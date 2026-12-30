"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useAuthUi } from "@/context/AuthUiContext";

function AuthQueryInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { openSignIn, openSignUp } = useAuthUi();

  useEffect(() => {
    const s = searchParams.get("signin");
    const u = searchParams.get("signup");
    if (s === "1" || s === "true") {
      openSignIn();
      router.replace(pathname || "/", { scroll: false });
    } else if (u === "1" || u === "true") {
      openSignUp();
      router.replace(pathname || "/", { scroll: false });
    }
  }, [searchParams, router, pathname, openSignIn, openSignUp]);

  return null;
}

export function GlobalAuthQuery() {
  return (
    <Suspense fallback={null}>
      <AuthQueryInner />
    </Suspense>
  );
}
