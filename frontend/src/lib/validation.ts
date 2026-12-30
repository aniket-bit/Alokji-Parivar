import { isDisposableEmail, isInternalSignupEmail } from "@/lib/disposableEmail";

export type FieldErrors = Record<string, string>;

export type ValidateEmailOptions = {
  forSignup?: boolean;
  allowInternal?: boolean;
};

export function validateEmail(value: string, options: ValidateEmailOptions = {}): string | null {
  const { forSignup = false, allowInternal = false } = options;
  const v = value.trim();
  if (!v) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address.";
  if (forSignup && !allowInternal && isInternalSignupEmail(v)) {
    return "Use a real email address, not a test or internal address.";
  }
  if (forSignup && !allowInternal && isDisposableEmail(v)) {
    return "Temporary or disposable email addresses are not allowed. Use Gmail, Outlook, or your work email.";
  }
  return null;
}

export function validatePassword(value: string, required = true): string | null {
  if (!value.trim()) return required ? "Password is required." : null;
  if (value.length < 8) return "Password must be at least 8 characters.";
  return null;
}

export function validateRequired(value: string, label: string): string | null {
  if (!value.trim()) return `${label} is required.`;
  return null;
}

export function validatePhone(value: string, required = false): string | null {
  const v = value.trim();
  if (!v) return required ? "Mobile number is required." : null;
  const digits = v.replace(/\D/g, "");
  if (digits.length < 10) return "Mobile must be at least 10 digits (e.g. 9876543210).";
  return null;
}

export function validatePositiveNumber(value: string, label: string, required = false): string | null {
  const v = value.trim();
  if (!v) return required ? `${label} is required.` : null;
  const n = Number(v);
  if (Number.isNaN(n) || n < 0) return `${label} must be a valid number.`;
  return null;
}
