"use client";

import { useEffect, useState } from "react";
import { formatTime24, parseTime24, type Time12h } from "@/lib/time12h";

type Props = {
  value: string;
  onChange: (time24: string) => void;
  id?: string;
  required?: boolean;
  className?: string;
  selectClassName?: string;
};

const HOURS = ["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

export function TimeInput12h({
  value,
  onChange,
  id,
  required,
  className = "",
  selectClassName = "rounded-xl border border-[var(--gold-border)] bg-white/90 px-3 py-3 text-[16px] text-[var(--text-primary)] focus:border-[var(--gold)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]/40",
}: Props) {
  const [parts, setParts] = useState<Time12h>(() => parseTime24(value || "12:00"));

  useEffect(() => {
    setParts(parseTime24(value || "12:00"));
  }, [value]);

  function update(next: Partial<Time12h>) {
    const merged = { ...parts, ...next };
    setParts(merged);
    onChange(formatTime24(merged.hour, merged.minute, merged.period));
  }

  return (
    <div id={id} className={`flex flex-wrap items-center gap-2 ${className}`}>
      <select
        aria-label="Hour"
        required={required}
        value={parts.hour}
        onChange={(e) => update({ hour: e.target.value })}
        className={selectClassName}
      >
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
      <span className="text-[var(--text-muted)]">:</span>
      <select
        aria-label="Minute"
        required={required}
        value={parts.minute}
        onChange={(e) => update({ minute: e.target.value })}
        className={selectClassName}
      >
        {MINUTES.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <select
        aria-label="AM or PM"
        required={required}
        value={parts.period}
        onChange={(e) => update({ period: e.target.value as "AM" | "PM" })}
        className={selectClassName}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}
