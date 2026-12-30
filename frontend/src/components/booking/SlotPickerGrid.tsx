"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { displayTime12h } from "@/lib/time12h";

export type CalendarSlot = {
  id: string;
  mode: string;
  slot_start: string;
  slot_end: string;
  status: "free" | "booked";
};

type Props = {
  slots: CalendarSlot[];
  selectedId: string;
  onSelect: (slotId: string) => void;
  loading?: boolean;
  mode: "online" | "offline";
  /** Called when user opens a day that has no free slots. */
  onBookedDayOnly?: () => void;
  /** Called when user taps a booked time on a day that still has other slots. */
  onBookedSlot?: () => void;
};

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function dateToKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function localDateKey(iso: string) {
  return dateToKey(new Date(iso));
}

function slotTimeLabel(iso: string) {
  const d = new Date(iso);
  const time24 = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return displayTime12h(time24);
}

function slotDateLabel(iso: string, locale?: string) {
  return new Date(iso).toLocaleDateString(locale, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function todayKey() {
  return localDateKey(new Date().toISOString());
}

export function SlotPickerGrid({ slots, selectedId, onSelect, loading, mode, onBookedDayOnly, onBookedSlot }: Props) {
  const { t, lang } = useLanguage();
  const modeLabel = mode === "online" ? t("modeOnline") : t("modeOffline");
  const grouped = useMemo(() => {
    const map = new Map<string, CalendarSlot[]>();
    for (const slot of slots) {
      const day = localDateKey(slot.slot_start);
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(slot);
    }
    for (const [, daySlots] of map) {
      daySlots.sort((a, b) => a.slot_start.localeCompare(b.slot_start));
    }
    return map;
  }, [slots]);

  const dayStats = useMemo(() => {
    const stats = new Map<string, { free: number; booked: number }>();
    for (const [day, daySlots] of grouped) {
      stats.set(day, {
        free: daySlots.filter((s) => s.status === "free").length,
        booked: daySlots.filter((s) => s.status === "booked").length,
      });
    }
    return stats;
  }, [grouped]);

  const firstSlotMonth = useMemo(() => {
    if (slots.length === 0) return new Date();
    const d = new Date(slots[0].slot_start);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }, [slots]);

  const [viewMonth, setViewMonth] = useState(firstSlotMonth);
  const [selectedDay, setSelectedDay] = useState("");

  useEffect(() => {
    setViewMonth(firstSlotMonth);
  }, [firstSlotMonth]);

  useEffect(() => {
    if (slots.length === 0) {
      setSelectedDay("");
      return;
    }
    if (!selectedId) {
      return;
    }
    const slot = slots.find((s) => s.id === selectedId);
    if (!slot || slot.status !== "free") {
      return;
    }
    setSelectedDay(localDateKey(slot.slot_start));
    const d = new Date(slot.slot_start);
    setViewMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  }, [slots, selectedId]);

  const year = viewMonth.getFullYear();
  const mon = viewMonth.getMonth();

  const cells = useMemo(() => {
    const first = new Date(year, mon, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(year, mon + 1, 0).getDate();
    const items: { date: Date | null; key: string }[] = [];
    for (let i = 0; i < startPad; i++) items.push({ date: null, key: `pad-${i}` });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, mon, d);
      items.push({ date, key: dateToKey(date) });
    }
    return items;
  }, [year, mon]);

  const selectedDaySlots = selectedDay ? grouped.get(selectedDay) ?? [] : [];
  const freeCount = slots.filter((s) => s.status === "free").length;
  const bookedCount = slots.filter((s) => s.status === "booked").length;

  if (loading) {
    return <p className="text-[14px] text-gray-500">{t("slotsLoading")}</p>;
  }

  if (slots.length === 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-[14px] text-amber-900">
        {t("slotsEmpty").replace("{mode}", modeLabel)}
      </div>
    );
  }

  function pickDay(dayKey: string) {
    if (!grouped.has(dayKey)) return;
    setSelectedDay(dayKey);
    const daySlots = grouped.get(dayKey) ?? [];
    const hasFree = daySlots.some((s) => s.status === "free");
    if (!hasFree) {
      onSelect("");
      onBookedDayOnly?.();
      return;
    }
    const selectedOnDay = daySlots.find((s) => s.id === selectedId && s.status === "free");
    if (!selectedOnDay) {
      onSelect("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-[12px] text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
          {t("slotsFree")} ({freeCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-orange-400" />
          {t("slotsBooked")} ({bookedCount})
        </span>
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setViewMonth(new Date(year, mon - 1, 1))}
            className="rounded-lg px-2 py-1 text-[18px] text-gray-600 hover:bg-white"
            aria-label="Previous month"
          >
            ‹
          </button>
          <p className="text-[14px] font-semibold text-gray-900">
            {viewMonth.toLocaleString(lang === "hi" ? "hi-IN" : undefined, { month: "long", year: "numeric" })}
          </p>
          <button
            type="button"
            onClick={() => setViewMonth(new Date(year, mon + 1, 1))}
            className="rounded-lg px-2 py-1 text-[18px] text-gray-600 hover:bg-white"
            aria-label="Next month"
          >
            ›
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-gray-500">
          {WEEKDAY_LABELS.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map(({ date, key }) => {
            if (!date) return <div key={key} className="aspect-square" />;
            const stats = dayStats.get(key);
            const hasSlots = Boolean(stats);
            const hasFree = (stats?.free ?? 0) > 0;
            const onlyBooked = hasSlots && !hasFree;
            const isSelected = selectedDay === key;
            const isPast = key < todayKey();

            return (
              <button
                key={key}
                type="button"
                disabled={!hasSlots || isPast}
                onClick={() => pickDay(key)}
                title={
                  hasSlots
                    ? `${stats!.free} ${t("slotsFree").toLowerCase()}, ${stats!.booked} ${t("slotsBooked").toLowerCase()}`
                    : t("slotsNoSlots")
                }
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-[12px] font-semibold transition ${
                  !hasSlots || isPast
                    ? "cursor-default text-gray-300"
                    : isSelected
                      ? "ring-2 ring-[var(--maroon)] ring-offset-1"
                      : "hover:scale-105"
                } ${
                  hasFree
                    ? isSelected
                      ? "bg-emerald-600 text-white"
                      : "bg-emerald-500 text-white hover:bg-emerald-600"
                    : onlyBooked
                      ? "bg-orange-400 text-white"
                      : ""
                }`}
              >
                {date.getDate()}
                {hasSlots && hasFree && (stats?.booked ?? 0) > 0 && (
                  <span className="absolute bottom-0.5 h-1.5 w-1.5 rounded-full bg-orange-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && selectedDaySlots.length > 0 && (
        <div>
          <p className="mb-2 text-[13px] font-semibold text-gray-800">
            {slotDateLabel(selectedDaySlots[0].slot_start, lang === "hi" ? "hi-IN" : undefined)}
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedDaySlots.map((slot) => {
              const isFree = slot.status === "free";
              const isSelected = selectedId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    if (isFree) {
                      onSelect(slot.id);
                    } else {
                      onSelect("");
                      (onBookedSlot ?? onBookedDayOnly)?.();
                    }
                  }}
                  aria-disabled={!isFree}
                  className={`rounded-lg px-3 py-2 text-[13px] font-semibold tabular-nums transition ${
                    isFree
                      ? isSelected
                        ? "bg-emerald-600 text-white ring-2 ring-emerald-300 ring-offset-1"
                        : "bg-emerald-500 text-white hover:bg-emerald-600"
                      : "cursor-not-allowed bg-orange-400 text-white/90 opacity-80"
                  }`}
                >
                  {slotTimeLabel(slot.slot_start)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
