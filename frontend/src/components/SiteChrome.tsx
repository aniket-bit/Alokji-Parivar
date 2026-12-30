"use client";

import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { SiteHeader } from "@/components/SiteHeader";
import { AuthModal } from "@/components/auth/AuthModal";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { PageEffects } from "@/components/PageEffects";

export function SiteChrome() {
  const pathname = usePathname();
  const isAdvisor = pathname?.startsWith("/advisor");

  if (isAdvisor) return null;

  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <AuthModal />
      <FloatingWhatsApp />
      <PageEffects />
    </>
  );
}
