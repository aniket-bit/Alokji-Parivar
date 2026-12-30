import type { Metadata } from "next";
import { PartnerHeader } from "@/components/partners/PartnerHeader";

export const metadata: Metadata = {
  title: "Partner portal | Alok Ji Parivar",
  description: "Channel partner wallet, referral codes, and commissions.",
};

export default function PartnersLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <PartnerHeader />
      <main className="mx-auto max-w-[1000px] px-5 py-10">{children}</main>
    </div>
  );
}
