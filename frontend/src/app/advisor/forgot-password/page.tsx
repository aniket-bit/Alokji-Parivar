import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function AdvisorForgotPasswordPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-lg px-5 py-16">
      <ForgotPasswordForm
        portal="advisor"
        backHref="/advisor/login"
        subtitle="Enter the email on your advisor account. We’ll send a reset link."
      />
    </div>
  );
}
