import { AdvisorGuard } from "@/components/advisor/AdvisorGuard";
import { AdvisorShell } from "@/components/advisor/AdvisorShell";

export const metadata = {
  title: "Advisor workspace",
};

export default function AdvisorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdvisorGuard>
      <AdvisorShell>{children}</AdvisorShell>
    </AdvisorGuard>
  );
}
