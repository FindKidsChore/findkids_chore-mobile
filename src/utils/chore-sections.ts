export function choreSections<
  T extends { timeOfDay?: string; alarmTime?: string | null },
>(tasks: T[]) {
  const sections = [
    { title: "chores.morning", icon: "sun", data: [] as T[] },
    { title: "chores.afternoon", icon: "sun", data: [] as T[] },
    { title: "chores.evening", icon: "moon", data: [] as T[] },
    { title: "chores.anytime", icon: "refresh-ccw", data: [] as T[] },
  ] as const;
  for (const task of tasks) {
    const hour = Number.parseInt(task.alarmTime ?? "", 10);
    const index =
      task.timeOfDay === "MORNING"
        ? 0
        : task.timeOfDay === "AFTERNOON"
          ? 1
          : task.timeOfDay === "EVENING"
            ? 2
            : !task.alarmTime
              ? 3
              : hour < 12
                ? 0
                : hour < 18
                  ? 1
                  : 2;
    sections[index].data.push(task);
  }
  return sections.filter((section) => section.data.length);
}
