const BLOCKED_SIGNUP_DOMAINS = new Set([
  "phone.astroalok.local",
  "astro.local",
  "astroalok.local",
  "localhost",
  "example.com",
  "example.org",
  "test.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamail.biz",
  "grr.la",
  "sharklasers.com",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "10minutemail.net",
  "minutemail.com",
  "throwaway.email",
  "getnada.com",
  "maildrop.cc",
  "dispostable.com",
  "fakeinbox.com",
  "trashmail.com",
  "trashmail.net",
  "mailnesia.com",
  "mintemail.com",
  "mytemp.email",
  "emailondeck.com",
  "spamgourmet.com",
  "mailcatch.com",
  "mohmal.com",
  "burnermail.io",
  "tempail.com",
  "dropmail.me",
  "inboxkitten.com",
  "mailpoof.com",
  "mailsac.com",
  "tmpmail.org",
  "tmpmail.net",
]);

export function emailDomain(email: string): string {
  return email.trim().toLowerCase().split("@")[1] ?? "";
}

export function isDisposableEmail(email: string): boolean {
  const domain = emailDomain(email);
  if (!domain) return false;
  if (BLOCKED_SIGNUP_DOMAINS.has(domain)) return true;
  const parts = domain.split(".");
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (BLOCKED_SIGNUP_DOMAINS.has(parts.slice(i).join("."))) return true;
  }
  return false;
}

export function isInternalSignupEmail(email: string): boolean {
  const domain = emailDomain(email);
  return domain.endsWith(".local") || domain === "test.com" || domain === "example.com" || domain === "example.org";
}
