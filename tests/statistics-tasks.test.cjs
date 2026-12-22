const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/components/statistics/statistics-tasks.ts"),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const contract = { exports: {} };
new Function("exports", "module", compiled)(contract.exports, contract);
const { groupStatisticsTasks } = contract.exports;
const row = (id, title, total = 1, completed = 0, imageUrl = null) => ({
  id,
  title,
  total,
  completed,
  imageUrl,
});

test("groups independent task IDs by normalized Vietnamese title and retains their sources", () => {
  const groups = groupStatisticsTasks(
    [
      row("a", "  Dọn   giường ", 2, 1),
      row("b", "DỌN\nGIƯỜNG", 3, 2, "bed.png"),
      row("c", "Dọn giường".normalize("NFD"), 1, 0),
    ],
    "vi",
  );
  assert.equal(groups.length, 1);
  assert.equal(groups[0].title, "Dọn giường");
  assert.equal(groups[0].total, 6);
  assert.equal(groups[0].completed, 3);
  assert.equal(groups[0].imageUrl, "bed.png");
  assert.deepEqual(groups[0].sourceIds, ["a", "b", "c"]);
});

test("uses combined occurrence counts rather than averaging percentages", () => {
  const [group] = groupStatisticsTasks(
    [row("a", "Đánh răng", 1, 1), row("b", "đánh răng", 9, 0)],
    "vi",
  );
  assert.equal(group.completed / group.total, 0.1);
});

test("preserves accents and differences in meaning", () => {
  const groups = groupStatisticsTasks(
    [
      row("a", "Dọn giường"),
      row("b", "Don giuong"),
      row("c", "Dọn dẹp phòng"),
      row("d", "Đánh răng buổi sáng"),
      row("e", "Đánh răng buổi tối"),
    ],
    "vi",
  );
  assert.equal(groups.length, 5);
});

test("keeps totals unchanged and does not mutate API data", () => {
  const tasks = Object.freeze([
    Object.freeze(row("a", "Dọn giường", 7, 3)),
    Object.freeze(row("b", "Dọn giường", 2, 1)),
    Object.freeze(row("c", "Đọc sách", 5, 2)),
    Object.freeze(row("d", "Đánh răng", 4, 0)),
  ]);
  const before = JSON.stringify(tasks);
  const groups = groupStatisticsTasks(tasks, "vi");
  for (const field of ["total", "completed"]) {
    assert.equal(
      groups.reduce((sum, task) => sum + task[field], 0),
      tasks.reduce((sum, task) => sum + task[field], 0),
    );
  }
  assert.equal(JSON.stringify(tasks), before);
});

test("sorts by combined frequency then localized name", () => {
  const tasks = [
    row("z", "Zoo", 2),
    row("b", "Bedroom", 2),
    row("a", "Apples", 2),
    row("b2", "bedroom", 3),
  ];
  assert.deepEqual(
    groupStatisticsTasks(tasks, "en").map((group) => group.title),
    ["Bedroom", "Apples", "Zoo"],
  );
});

test("handles empty reports, missing images and more than five groups", () => {
  assert.deepEqual(groupStatisticsTasks([], "vi"), []);
  const tasks = Array.from({ length: 7 }, (_, index) =>
    row(String(index), `Task ${index}`),
  );
  const groups = groupStatisticsTasks(tasks, "en");
  assert.equal(groups.length, 7);
  assert.ok(groups.every((group) => group.imageUrl === null));
});

test("keeps different unnamed source tasks separate", () => {
  assert.equal(
    groupStatisticsTasks([row("a", ""), row("b", "  ")], "vi").length,
    2,
  );
});
