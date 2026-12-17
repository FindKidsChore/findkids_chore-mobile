const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/utils/chore-deadline.ts"),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const contract = { exports: {} };
new Function("exports", "module", compiled)(contract.exports, contract);
const {
  clampDeadlineTime,
  choreDeadlineIso,
  normalizeStartTime,
  normalizeStartDate,
  isChorePeriodAvailable,
} = contract.exports;

for (const [period, time, expected] of [
  ["Buổi sáng", "11:59", true],
  ["Buổi sáng", "12:00", false],
  ["Buổi chiều", "17:59", true],
  ["Buổi chiều", "18:00", false],
  ["Buổi tối", "20:59", true],
  ["Buổi tối", "21:00", false],
  ["Buổi sáng", "18:46", false],
  ["Buổi chiều", "18:46", false],
  ["Buổi tối", "18:46", true],
  ["Bất cứ lúc nào", "18:46", true],
  ["Bất cứ lúc nào", "23:59", true],
  ["Buổi tối", "10:00", true],
])
  test(`today at ${time}: ${period} available=${expected}`, () => {
    assert.equal(
      isChorePeriodAvailable(
        "2030-01-01",
        period,
        new Date(`2030-01-01T${time}:00+07:00`),
      ),
      expected,
    );
  });
test("future dates enable every period; changing the clock rechecks the same selection", () => {
  const now = new Date("2030-01-01T21:15:00+07:00");
  for (const period of ["Buổi sáng", "Buổi chiều", "Buổi tối"])
    assert.equal(isChorePeriodAvailable("2030-01-02", period, now), true);
  assert.equal(
    isChorePeriodAvailable(
      "2030-01-01",
      "Buổi chiều",
      new Date("2030-01-01T17:59:59+07:00"),
    ),
    true,
  );
  assert.equal(
    isChorePeriodAvailable(
      "2030-01-01",
      "Buổi chiều",
      new Date("2030-01-01T18:00:00+07:00"),
    ),
    false,
  );
});
test("the selected calendar day is compared in Vietnam time", () => {
  const now = new Date("2030-01-01T17:30:00Z"); // January 2, 00:30 in Vietnam.
  assert.equal(isChorePeriodAvailable("2030-01-02", "Buổi sáng", now), true);
  assert.equal(isChorePeriodAvailable("2030-01-02", "Buổi tối", now), true);
});
for (const [period, selected, expected] of [
  ["Buổi sáng", "13:00", "08:00"],
  ["Buổi sáng", "12:00", "08:00"],
  ["Buổi sáng", "07:59", "08:00"],
  ["Buổi sáng", "08:00", "08:00"],
  ["Buổi sáng", "11:59", "11:30"],
  ["Buổi chiều", "11:59", "12:00"],
  ["Buổi chiều", "18:00", "12:00"],
  ["Buổi chiều", "17:59", "17:30"],
  ["Buổi tối", "17:59", "18:00"],
  ["Buổi tối", "21:00", "18:00"],
  ["Buổi tối", "23:00", "18:00"],
  ["Buổi tối", "20:59", "20:30"],
  ["Bất cứ lúc nào", "23:59", "23:29"],
  ["Buổi sáng", "11:30", "11:30"],
  ["Bất cứ lúc nào", "23:00", "23:00"],
  ["Buổi sáng", "", ""],
])
  test(`start ${period} ${selected} -> ${expected}`, () =>
    assert.equal(normalizeStartTime(period, selected), expected));
test("correcting a start preserves its calendar date and rechecks the end", () => {
  const original = new Date(2030, 0, 1, 13, 45);
  const adjusted = normalizeStartDate("Buổi sáng", original);
  assert.equal(adjusted.getDate(), original.getDate());
  assert.equal(adjusted.getHours(), 8);
  assert.equal(original.getHours(), 13);
  assert.equal(clampDeadlineTime("Buổi sáng", "01:00", "13:00"), "08:30");
});
for (const [period, selected, expected] of [
  ["Buổi sáng", "13:00", "12:00"],
  ["Buổi sáng", "12:01", "12:00"],
  ["Buổi sáng", "12:00", "12:00"],
  ["Buổi sáng", "11:59", "11:59"],
  ["Buổi chiều", "18:01", "18:00"],
  ["Buổi tối", "21:01", "21:00"],
  ["Bất cứ lúc nào", "23:59", "23:59"],
  ["Buổi sáng", "", ""],
]) {
  test(`${period}: ${selected || "default"} -> ${expected || "default"}`, () => {
    assert.equal(clampDeadlineTime(period, selected), expected);
  });
}
test("a later selected time cannot leak into the submitted timestamp", () => {
  assert.equal(
    choreDeadlineIso("2030-01-01", "Buổi sáng", "12:01"),
    "2030-01-01T05:00:00.000Z",
  );
  assert.equal(
    choreDeadlineIso("2030-01-01", "Bất cứ lúc nào", ""),
    "2030-01-01T16:59:59.999Z",
  );
});

for (const [period, start, selected, expected] of [
  ["Buổi sáng", "08:00", "01:00", "08:30"],
  ["Buổi sáng", "08:35", "01:00", "09:05"],
  ["Buổi sáng", "11:30", "01:00", "12:00"],
  ["Buổi sáng", "08:00", "08:00", "08:30"],
  ["Buổi sáng", "08:00", "08:29", "08:30"],
  ["Buổi sáng", "08:00", "08:30", "08:30"],
  ["Buổi sáng", "08:00", "08:31", "08:31"],
  ["Buổi sáng", "11:59", "11:59", "12:00"],
  ["Buổi chiều", "17:59", "17:59", "18:00"],
  ["Buổi tối", "20:59", "20:59", "21:00"],
  ["Buổi sáng", "08:00", "09:30", "09:30"],
  ["Buổi chiều", "14:00", "01:00", "14:30"],
  ["Buổi tối", "20:30", "01:00", "21:00"],
  ["Bất cứ lúc nào", "23:30", "01:00", "23:59"],
]) {
  test(`${period}: end ${selected} with start ${start} becomes ${expected}`, () => {
    assert.equal(clampDeadlineTime(period, selected, start), expected);
  });
}
test("the corrected end time is also used by the request timestamp", () => {
  assert.equal(
    choreDeadlineIso("2030-01-01", "Buổi sáng", "01:00", "08:00"),
    "2030-01-01T01:30:00.000Z",
  );
  assert.equal(clampDeadlineTime("Buổi sáng", "01:00"), "01:00");
});
