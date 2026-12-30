import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function PartnerForgotPasswordPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-lg px-5 py-16">
      <ForgotPasswordForm portal="partner" backHref="/partners/login" />
    </div>
  );
}
