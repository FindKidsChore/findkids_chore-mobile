type Alarm = {
  id: string;
  title: string;
  body: string;
  at: Date;
  type: string;
  taskId: string;
};
export function plannedAlarms(tasks: any[], now: Date) {
  const desired = new Map<string, Alarm>();
  for (const task of tasks) {
    if (
      !task.id ||
      task.status !== "PENDING" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(task.alarmTime)
    )
      continue;
    const [h, m] = task.alarmTime.split(":").map(Number);
    const due = new Date(now);
    due.setHours(h, m, 0, 0);
    const minutes = task.reminderOffset ?? 10;
    const add = (type: string, at: Date, title: string, body: string) => {
      if (!(at > now)) return;
      const id = `findkids:${type}:${task.id}`;
      desired.set(id, { id, type, taskId: task.id, at, title, body });
    };
    if (minutes > 0)
      add(
        "CHORE_WARNING",
        new Date(+due - minutes * 60000),
        "⏳ Sắp đến giờ làm việc!",
        `Còn ${minutes} phút nữa đến giờ làm nhiệm vụ "${task.title}".`,
      );
    add(
      "CHORE_REMINDER",
      due,
      "⏰ Đến giờ làm việc rồi bé ơi!",
      `Hoàn thành nhiệm vụ "${task.title}" để nhận +${task.reward || task.starsReward || 0} ⭐ nhé!`,
    );
  }
  return desired;
}

type Scheduled = {
  identifier: string;
  content: {
    title?: string | null;
    body?: string | null;
    data?: Record<string, unknown> | null;
  };
};
export function alarmChanges(
  tasks: any[],
  scheduled: readonly Scheduled[],
  now: Date,
) {
  const desired = plannedAlarms(tasks, now);
  const cancel: string[] = [];
  for (const item of scheduled) {
    const data = item.content.data;
    if (
      !data?.taskId ||
      !["CHORE_WARNING", "CHORE_REMINDER"].includes(String(data.type))
    )
      continue;
    const next = desired.get(item.identifier);
    if (
      next &&
      data.at === +next.at &&
      item.content.title === next.title &&
      item.content.body === next.body
    ) {
      desired.delete(item.identifier);
    } else {
      cancel.push(item.identifier);
    }
  }
  return { cancel, desired };
}
