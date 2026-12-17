export function defaultDeadlineTime(period: string) {
  if (period === "Buổi sáng" || period === "MORNING") return "12:00";
  if (period === "Buổi chiều" || period === "AFTERNOON") return "18:00";
  if (period === "Buổi tối" || period === "EVENING") return "21:00";
  return "23:59";
}

/** Keep calendar/period checks consistent with deadlines, which use Vietnam time. */
export function isChorePeriodAvailable(
  day: string,
  period: string,
  now = new Date(),
) {
  if (
    ![
      "Buổi sáng",
      "Buổi chiều",
      "Buổi tối",
      "MORNING",
      "AFTERNOON",
      "EVENING",
    ].includes(period)
  )
    return true;
  const vietnam = new Date(now.getTime() + 7 * 3600000).toISOString();
  if (day !== vietnam.slice(0, 10)) return true;
  return vietnam.slice(11, 16) < defaultDeadlineTime(period);
}

export function normalizeStartTime(period: string, time: string) {
  if (!time) return time;
  const start =
    period === "Buổi sáng" || period === "MORNING"
      ? "08:00"
      : period === "Buổi chiều" || period === "AFTERNOON"
        ? "12:00"
        : period === "Buổi tối" || period === "EVENING"
          ? "18:00"
          : null;
  if (start && (time < start || time >= defaultDeadlineTime(period)))
    return start;
  const [hour, minute] = defaultDeadlineTime(period).split(":").map(Number);
  const latestMinutes = hour * 60 + minute - 30;
  const latest = `${String(Math.floor(latestMinutes / 60)).padStart(2, "0")}:${String(latestMinutes % 60).padStart(2, "0")}`;
  return time > latest ? latest : time;
}

export function normalizeStartDate(period: string, date: Date) {
  const time = normalizeStartTime(
    period,
    `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`,
  );
  const [hours, minutes] = time.split(":").map(Number);
  const adjusted = new Date(date);
  adjusted.setHours(hours, minutes, 0, 0);
  return adjusted;
}

export function clampDeadlineTime(
  period: string,
  time: string,
  startTime?: string,
) {
  if (!time) return time;
  startTime = startTime ? normalizeStartTime(period, startTime) : startTime;
  if (startTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
    const [hour, minute] = startTime.split(":").map(Number);
    const endMinutes = hour * 60 + minute + 30;
    const minimum = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
    if (time < minimum) time = minimum;
  }
  const limit = defaultDeadlineTime(period);
  return time > limit ? limit : time;
}

export function choreDeadlineIso(
  day: string,
  period: string,
  time: string,
  startTime?: string,
) {
  const defaultTime = defaultDeadlineTime(period);
  const endOfDay = !time && defaultTime === "23:59";
  return new Date(
    `${day}T${clampDeadlineTime(period, time, startTime) || defaultTime}:${endOfDay ? "59.999" : "00.000"}+07:00`,
  ).toISOString();
}
