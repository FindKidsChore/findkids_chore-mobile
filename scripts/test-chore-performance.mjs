import assert from "node:assert/strict";
import test from "node:test";
import { alarmChanges } from "../src/utils/chore-alarms.ts";
import { choreWindow, instanceIds } from "../src/utils/chore-day.ts";

test("alarm reconciliation is idempotent and preserves unrelated notifications", () => {
  const now = new Date(2026, 10, 20, 7);
  const tasks = Array.from({ length: 100 }, (_, id) => ({
    id: String(id),
    title: "Task",
    status: "PENDING",
    alarmTime: "09:00",
  }));
  const planned = Array.from(alarmChanges(tasks, [], now).desired.values());
  const existing = planned.map((a) => ({
    identifier: a.id,
    content: {
      title: a.title,
      body: a.body,
      data: { taskId: a.taskId, type: a.type, at: +a.at },
    },
  }));
  existing.push({
    identifier: "unrelated",
    content: { data: { type: "OTHER" } },
  });
  const unchanged = alarmChanges(tasks, existing, now);
  assert.equal(planned.length, 200);
  assert.equal(unchanged.desired.size, 0);
  assert.equal(unchanged.cancel.length, 0);
  const changed = alarmChanges(
    [{ ...tasks[0], alarmTime: "10:00" }, ...tasks.slice(1)],
    existing,
    now,
  );
  assert.equal(changed.cancel.length, 2);
  assert.equal(changed.desired.size, 2);
  assert.ok(!changed.cancel.includes("unrelated"));
});

test("day index agrees with nested scan at local midnight; synthetic work counts", () => {
  const date = new Date(2026, 10, 20, 12);
  const { dateFrom, dateTo } = choreWindow(date);
  for (const n of [100, 1000, 10000]) {
    const rows = Array.from({ length: n }, (_, i) => ({
      baseChoreId: String(i),
      dueDate: i % 2 ? dateFrom : dateTo,
    }));
    const ids = instanceIds(rows, date);
    let visits = 0;
    for (let i = 0; i < 100; i++) {
      const expected = rows.some((r) => {
        visits++;
        return (
          r.baseChoreId === String(i) &&
          new Date(r.dueDate).toDateString() === date.toDateString()
        );
      });
      assert.equal(ids.has(String(i)), expected);
    }
    console.info({
      rows: n,
      lookups: 100,
      previousRowVisits: visits,
      indexRowVisits: n,
    });
  }
});
