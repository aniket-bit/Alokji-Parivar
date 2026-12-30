"use client";

type Props = {
  value: number | null | undefined;
  count?: number;
  size?: "sm" | "md";
  interactive?: boolean;
  userValue?: number | null;
  onRate?: (stars: number) => void;
  disabled?: boolean;
  className?: string;
};

function StarIcon({ filled, size }: { filled: boolean; size: "sm" | "md" }) {
  const dim = size === "sm" ? 16 : 20;
  return (
    <svg width={dim} height={dim} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.2 22 12 18.56 5.8 22 7 14.14l-5-4.87 7.1-1.01L12 2z"
        fill={filled ? "#fbbf24" : "none"}
        stroke={filled ? "#fbbf24" : "currentColor"}
        strokeWidth="1.5"
        className={filled ? "" : "text-white/30"}
      />
    </svg>
  );
}

export function StarRating({
  value,
  count = 0,
  size = "sm",
  interactive = false,
  userValue,
  onRate,
  disabled,
  className = "",
}: Props) {
  const display = value ?? 0;
  const rounded = Math.round(display);

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-0.5" role={interactive ? "group" : undefined} aria-label={`Rating ${display} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => {
            if (interactive) {
              const active = (userValue ?? rounded) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  disabled={disabled}
                  title={`Rate ${star} star${star === 1 ? "" : "s"}`}
                  onClick={() => onRate?.(star)}
                  className="rounded p-0.5 transition hover:scale-110 disabled:opacity-50"
                >
                  <StarIcon filled={active} size={size} />
                </button>
              );
            }
            return <StarIcon key={star} filled={rounded >= star} size={size} />;
          })}
        </div>
        {value != null && value > 0 && (
          <span className={`tabular-nums text-white/80 ${size === "sm" ? "text-[12px]" : "text-[13px]"}`}>
            {value.toFixed(1)}
            {count > 0 && <span className="text-white/50"> ({count})</span>}
          </span>
        )}
      </div>
      {interactive && !value && (
        <span className="text-[11px] text-white/50">Tap to rate this product</span>
      )}
    </div>
  );
}
