const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const compiled = ts.transpileModule(
  fs.readFileSync(path.join(__dirname, "../src/utils/chore-detail.ts"), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const mod = { exports: {} };
new Function("exports", "module", compiled)(mod.exports, mod);
const { resolveChoreDetail } = mod.exports;
test("open details follow the latest expiry, penalty and reminder count from the query", () => {
  const selected = { id: "chore", status: "PENDING", reminderCount: 0 };
  const current = {
    id: "chore",
    status: "EXPIRED",
    reminderCount: 3,
    penaltyActual: 2,
  };
  assert.equal(resolveChoreDetail(selected, [current]), current);
  assert.equal(selected.status, "PENDING");
});
test("a newly generated occurrence replaces a selected recurring template", () => {
  const template = { id: "template", status: "PENDING" };
  const occurrence = {
    id: "instance",
    baseChoreId: "template",
    status: "EXPIRED",
  };
  assert.equal(
    resolveChoreDetail(template, [template, occurrence]),
    occurrence,
  );
});
test("unrelated updates do not switch the selected task", () => {
  const selected = { id: "a" };
  assert.equal(resolveChoreDetail(selected, [{ id: "b" }]), selected);
  assert.equal(resolveChoreDetail(null, [{ id: "b" }]), null);
});
