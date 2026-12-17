const statusPriority: Record<string, number> = {
  REJECTED: 0,
  PENDING: 1,
  WAITING_APPROVAL: 2,
  APPROVED: 3,
};

/** Keep tied cards in place when a refetch returns rows in a different order. */
export function compareKidChores(
  a: { id: string; status: string; dueDate?: string | null },
  b: { id: string; status: string; dueDate?: string | null },
) {
  const priority =
    (statusPriority[a.status] ?? 99) - (statusPriority[b.status] ?? 99);
  if (priority) return priority;
  const deadline = (a.dueDate ?? "").localeCompare(b.dueDate ?? "");
  return deadline || a.id.localeCompare(b.id);
}
