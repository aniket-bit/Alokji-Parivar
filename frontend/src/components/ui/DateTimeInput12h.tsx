"use client";

import { joinDateTimeLocalParts, parseTime24, splitDateTimeLocal } from "@/lib/time12h";
import { TimeInput12h } from "@/components/ui/TimeInput12h";

type Props = {
  value: string;
  onChange: (dateTimeLocal: string) => void;
  dateClassName?: string;
  timeSelectClassName?: string;
  className?: string;
};

const dateClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[15px] text-gray-900 shadow-sm focus:border-[var(--maroon)] focus:outline-none focus:ring-1 focus:ring-[var(--maroon)]";

export function DateTimeInput12h({ value, onChange, dateClassName = dateClass, timeSelectClassName, className = "" }: Props) {
  const { date, time } = splitDateTimeLocal(value);
  const parts = parseTime24(time);

  return (
    <div className={`space-y-3 ${className}`}>
      <input
        type="date"
        value={date}
        onChange={(e) => onChange(joinDateTimeLocalParts(e.target.value, parts.hour, parts.minute, parts.period))}
        className={dateClassName}
        required
      />
      <TimeInput12h
        value={time}
        onChange={(time24) => {
          const t = parseTime24(time24);
          onChange(joinDateTimeLocalParts(date, t.hour, t.minute, t.period));
        }}
        selectClassName={
          timeSelectClassName ??
          "rounded-xl border border-gray-300 bg-white px-3 py-3 text-[15px] text-gray-900 focus:border-[var(--maroon)] focus:outline-none focus:ring-1 focus:ring-[var(--maroon)]"
        }
      />
    </div>
  );
}
