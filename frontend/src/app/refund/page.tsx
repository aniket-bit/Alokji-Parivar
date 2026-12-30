import type { Metadata } from "next";
import { RefundPolicyContent } from "@/components/legal/RefundPolicyContent";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Refund and cancellation policy for Alok Ji Parivar shop orders and consultation bookings.",
};

export default function RefundPage() {
  return (
    <main className="min-h-screen pb-16">
      <RefundPolicyContent />
    </main>
  );
}
