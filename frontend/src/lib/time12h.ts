export type Time12h = {
  hour: string;
  minute: string;
  period: "AM" | "PM";
};

/** Parse 24h "HH:MM" into 12-hour parts. */
export function parseTime24(value: string): Time12h {
  const [hStr, mStr] = (value || "12:00").split(":");
  let h = Number.parseInt(hStr, 10);
  if (Number.isNaN(h)) h = 12;
  const minute = (mStr || "00").slice(0, 2).padStart(2, "0");
  const period: "AM" | "PM" = h >= 12 ? "PM" : "AM";
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return { hour: String(h), minute, period };
}

/** Convert 12-hour parts to 24h "HH:MM". */
export function formatTime24(hour: string, minute: string, period: "AM" | "PM"): string {
  let h = Number.parseInt(hour, 10);
  if (Number.isNaN(h) || h < 1) h = 12;
  if (h > 12) h = 12;
  const m = minute.padStart(2, "0").slice(0, 2);
  if (period === "AM") {
    if (h === 12) h = 0;
  } else if (h !== 12) {
    h += 12;
  }
  return `${String(h).padStart(2, "0")}:${m}`;
}

/** Split "YYYY-MM-DDTHH:mm" into date + 24h time. */
export function splitDateTimeLocal(value: string): { date: string; time: string } {
  if (!value) return { date: "", time: "12:00" };
  const [date, time = "12:00"] = value.split("T");
  return { date, time: time.slice(0, 5) };
}

/** Join date + 12-hour parts into "YYYY-MM-DDTHH:mm". */
export function joinDateTimeLocalParts(date: string, hour: string, minute: string, period: "AM" | "PM"): string {
  if (!date) return "";
  return `${date}T${formatTime24(hour, minute, period)}`;
}

/** Display 24h time as "h:mm AM/PM". */
export function displayTime12h(time24: string): string {
  const { hour, minute, period } = parseTime24(time24);
  return `${hour}:${minute} ${period}`;
}
