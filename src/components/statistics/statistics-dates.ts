export const DAY_MS = 86_400_000;
export const MAX_REPORT_DAYS = 366;
export const DEFAULT_FAMILY_TIME_ZONE = "Asia/Ho_Chi_Minh";

export type Preset = "week" | "month" | "year";
export type DateRange = { from: string; to: string };

export function localDay(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) =>
    parts.find((entry) => entry.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function shiftDay(day: string, days: number) {
  return new Date(Date.parse(day) + days * DAY_MS).toISOString().slice(0, 10);
}

export function presetRange(
  preset: Preset,
  offset: number,
  today: string,
): DateRange {
  if (preset === "year") {
    const year = Number(today.slice(0, 4)) - offset;
    return {
      from: `${year}-01-01`,
      to: offset === 0 ? today : `${year}-12-31`,
    };
  }
  if (preset === "month") {
    const to = shiftDay(today, -30 * offset);
    return { from: shiftDay(to, -29), to };
  }
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const from = shiftDay(today, -weekday - 7 * offset);
  return { from, to: shiftDay(from, 6) };
}

export function formatRange(range: DateRange, language: string, today: string) {
  const start = new Date(range.from);
  const end = new Date(range.to);
  const format = new Intl.DateTimeFormat(language, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year:
      range.from.slice(0, 4) !== today.slice(0, 4) ||
      range.to.slice(0, 4) !== today.slice(0, 4)
        ? "numeric"
        : undefined,
  });
  if (range.from === range.to) return format.format(start);
  return typeof format.formatRange === "function"
    ? format.formatRange(start, end)
    : `${format.format(start)} – ${format.format(end)}`;
}

export function completionRate(completed: number, total: number) {
  return total ? completed / total : null;
}
