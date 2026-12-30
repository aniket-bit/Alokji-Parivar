import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-lg px-5 py-16">
      <ForgotPasswordForm portal="site" backHref="/?signin=1" backLabel="Back to sign in" />
    </div>
  );
}
