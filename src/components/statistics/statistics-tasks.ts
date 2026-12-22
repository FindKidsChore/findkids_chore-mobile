import type { ChildStatisticsDtoTasksItem } from "../../api/child-statistics/schemas";

export type StatisticsTaskGroup = {
  key: string;
  title: string;
  imageUrl: string | null;
  sourceIds: string[];
  completed: number;
  total: number;
};

/** Group report rows for display without changing their source records or counts. */
export function groupStatisticsTasks(
  tasks: readonly ChildStatisticsDtoTasksItem[],
  language: string,
): StatisticsTaskGroup[] {
  const groups = new Map<string, StatisticsTaskGroup>();
  for (const task of tasks) {
    const title = task.title.normalize("NFC").trim().replace(/\s+/gu, " ");
    const key = title
      ? `title:${title.toLocaleLowerCase("vi")}`
      : `id:${task.id}`;
    const group = groups.get(key);
    if (group) {
      group.completed += task.completed;
      group.total += task.total;
      group.sourceIds.push(task.id);
      group.imageUrl ||= task.imageUrl;
    } else {
      groups.set(key, {
        key,
        title,
        imageUrl: task.imageUrl,
        sourceIds: [task.id],
        completed: task.completed,
        total: task.total,
      });
    }
  }

  const collator = new Intl.Collator(language);
  return [...groups.values()].sort(
    (a, b) => b.total - a.total || collator.compare(a.title, b.title),
  );
}
