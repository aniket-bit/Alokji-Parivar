import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function AdvisorResetPasswordPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-lg px-5 py-16">
      <Suspense fallback={<p className="text-[15px] text-[#6e6e73]">Loading…</p>}>
        <ResetPasswordForm portal="advisor" loginHref="/advisor/login" forgotHref="/advisor/forgot-password" />
      </Suspense>
    </div>
  );
}
