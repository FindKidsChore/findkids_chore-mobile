// Resolve from the live query rather than retaining the status captured on tap.
// A recurring template can be replaced by its concrete occurrence after refetch.
export function resolveChoreDetail<
  T extends { id: string; baseChoreId?: string | null },
>(selected: T | null, rows: readonly T[]): T | null {
  if (!selected) return null;
  return (
    rows.find((row) => row.baseChoreId === selected.id) ??
    rows.find((row) => row.id === selected.id) ??
    selected
  );
}
