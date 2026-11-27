export function choreSections<
  T extends { timeOfDay?: string; alarmTime?: string | null },
>(tasks: T[]) {
  const sections = [
    { title: "BUỔI SÁNG", icon: "sun" as const, data: [] as T[] },
    { title: "BUỔI CHIỀU", icon: "sun" as const, data: [] as T[] },
    { title: "BUỔI TỐI", icon: "moon" as const, data: [] as T[] },
    { title: "BẤT CỨ LÚC NÀO", icon: "refresh-ccw" as const, data: [] as T[] },
  ];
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
