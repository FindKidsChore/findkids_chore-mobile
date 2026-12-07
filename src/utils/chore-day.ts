// A calendar selection is midnight on the device, rather than midnight UTC.
export function choreStartIso(day: string) {
  return new Date(`${day}T00:00:00`).toISOString();
}

export function choreWindow(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { dateFrom: start.toISOString(), dateTo: end.toISOString() };
}

export function instanceIds(
  rows: readonly { baseChoreId?: string | null; dueDate?: string }[],
  day: Date,
) {
  const ids = new Set<string>();
  const target = day.toDateString();
  for (const row of rows) {
    if (
      row.baseChoreId &&
      row.dueDate &&
      new Date(row.dueDate).toDateString() === target
    )
      ids.add(row.baseChoreId);
  }
  return ids;
}
