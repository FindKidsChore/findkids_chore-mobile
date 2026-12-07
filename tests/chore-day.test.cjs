const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

if (process.argv[2] === "--probe") {
  const ts = require("typescript");
  const source = fs.readFileSync(
    path.join(__dirname, "../src/utils/chore-day.ts"),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const contract = { exports: {} };
  new Function("exports", "module", compiled)(contract.exports, contract);
  const { choreStartIso, choreWindow, instanceIds } = contract.exports;
  const start = choreStartIso("2026-12-07");
  const day = new Date(start);
  const window = choreWindow(day);
  const end = new Date(window.dateTo);
  end.setMilliseconds(-1);
  process.stdout.write(
    JSON.stringify({
      start,
      window,
      year: day.getFullYear(),
      month: day.getMonth() + 1,
      date: day.getDate(),
      instanceToday: instanceIds(
        [{ baseChoreId: "series", dueDate: end.toISOString() }],
        day,
      ).has("series"),
      instanceTomorrow: instanceIds(
        [{ baseChoreId: "series", dueDate: window.dateTo }],
        day,
      ).has("series"),
    }),
  );
} else {
  for (const [zone, expected] of [
    ["Asia/Ho_Chi_Minh", "2026-12-06T17:00:00.000Z"],
    ["America/Los_Angeles", "2026-12-07T08:00:00.000Z"],
    ["UTC", "2026-12-07T00:00:00.000Z"],
  ]) {
    test(`calendar selection stays on December 7 in ${zone}`, () => {
      const actual = JSON.parse(
        execFileSync(process.execPath, [__filename, "--probe"], {
          env: { ...process.env, TZ: zone },
          encoding: "utf8",
          windowsHide: true,
        }),
      );
      assert.equal(actual.start, expected);
      assert.deepEqual([actual.year, actual.month, actual.date], [2026, 12, 7]);
      assert.equal(actual.window.dateFrom, actual.start);
      assert.equal(actual.instanceToday, true);
      assert.equal(actual.instanceTomorrow, false);
    });
  }
}
