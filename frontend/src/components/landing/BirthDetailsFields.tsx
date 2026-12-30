"use client";

import type { BirthDetailsInput } from "@/lib/astrologyTypes";
import { TimeInput12h } from "@/components/ui/TimeInput12h";
import { useLanguage } from "@/context/LanguageContext";

type Props = {
  value: BirthDetailsInput;
  onChange: (next: BirthDetailsInput) => void;
  idPrefix: string;
  showName?: boolean;
};

const inputClass =
  "w-full rounded-xl border border-[var(--gold-border)] bg-white/90 px-4 py-3.5 text-[16px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40";

const labelClass = "mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[var(--gold-dark)]";

export function BirthDetailsFields({ value, onChange, idPrefix, showName = true }: Props) {
  const { t } = useLanguage();

  function patch(partial: Partial<BirthDetailsInput>) {
    onChange({ ...value, ...partial });
  }

  return (
    <div className="space-y-4">
      {showName && (
        <label className="block">
          <span className={labelClass}>{t("formFullName")}</span>
          <input
            id={`${idPrefix}-name`}
            className={inputClass}
            value={value.name ?? ""}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder={t("formNamePlaceholder")}
          />
        </label>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{t("formDob")}</span>
          <input
            id={`${idPrefix}-date`}
            type="date"
            required
            className={inputClass}
            value={value.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </label>
        <label className="block">
          <span className={labelClass}>{t("formTime")}</span>
          <TimeInput12h
            id={`${idPrefix}-time`}
            required
            value={value.time}
            onChange={(time) => patch({ time })}
          />
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>{t("formPlace")}</span>
        <input
          id={`${idPrefix}-place`}
          required
          className={inputClass}
          value={value.place}
          onChange={(e) => patch({ place: e.target.value })}
          placeholder={t("formPlacePlaceholder")}
        />
      </label>
    </div>
  );
}

export const emptyBirthDetails = (): BirthDetailsInput => ({
  name: "",
  date: "",
  time: "12:00",
  place: "",
});
