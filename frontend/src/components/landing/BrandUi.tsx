import type { ReactNode } from "react";

export function PageGlow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-[rgba(142,68,173,0.18)] blur-3xl"
    />
  );
}

/** Optional subtle glass — forms / small clusters only */
export function CosmosGlass({
  children,
  className = "",
  translate,
}: {
  children: ReactNode;
  className?: string;
  translate?: "yes" | "no";
}) {
  return (
    <div className={`cosmos-glass ${className}`} translate={translate}>
      {children}
    </div>
  );
}

export function GoldRule({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-[3px] w-12 rounded-full bg-gradient-to-r from-[var(--gold-dark)] via-[var(--gold-bright)] to-[var(--gold)] ${className}`}
      aria-hidden
    />
  );
}

export function SectionHeading({
  title,
  subtitle,
  align = "left",
  id,
}: {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  id?: string;
}) {
  const centered = align === "center";
  return (
    <div id={id} className={centered ? "text-center" : ""}>
      <div className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
        {!centered && (
          <span
            className="h-10 w-1 shrink-0 rounded-full bg-gradient-to-b from-[var(--gold-bright)] to-[var(--gold-dark)]"
            aria-hidden
          />
        )}
        <h2 className="cosmos-heading text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-tight tracking-wide">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p
          className={`cosmos-body mt-4 max-w-2xl text-[15px] leading-relaxed sm:text-[17px] ${
            centered ? "mx-auto" : "ml-4 sm:ml-5"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--gold-dark)] sm:text-[12px]">
      {children}
    </p>
  );
}

export function CardShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`cosmos-glass overflow-hidden rounded-2xl transition hover:border-[var(--gold)] ${className}`}>
      <div
        className="h-0.5 w-full bg-gradient-to-r from-transparent via-[var(--gold-bright)] to-transparent"
        aria-hidden
      />
      {children}
    </div>
  );
}

export function BtnPrimary({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      className={`btn-gold inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-[13px] font-bold tracking-wide transition active:scale-[0.99] disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function BtnOutline({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      className={`btn-ghost-gold inline-flex items-center justify-center rounded-full px-6 py-2.5 text-[14px] font-medium transition disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
