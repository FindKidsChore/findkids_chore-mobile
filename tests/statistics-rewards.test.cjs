const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/components/statistics/statistics-rewards.ts"),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const contract = { exports: {} };
new Function("exports", "module", compiled)(contract.exports, contract);
const { groupStatisticsRewards } = contract.exports;

test("adds different spending amounts for the same name across reward IDs", () => {
  const [group] = groupStatisticsRewards(
    [
      { id: "a", name: "Tiền", amount: 30 },
      { id: "b", name: "Tiền", amount: 15 },
      { id: "c", name: "Tiền", amount: 5 },
    ],
    "vi",
  );
  assert.equal(group.amount, 50);
  assert.deepEqual(group.sourceIds, ["a", "b", "c"]);
});

test("normalizes case, whitespace and Unicode without removing Vietnamese accents", () => {
  const groups = groupStatisticsRewards(
    [
      { id: "a", name: "  Một   món quà ", amount: 10 },
      { id: "b", name: "MỘT\nMÓN QUÀ".normalize("NFD"), amount: 20 },
      { id: "c", name: "Mot mon qua", amount: 5 },
    ],
    "vi",
  );
  assert.equal(groups.length, 2);
  assert.equal(groups[0].name, "Một món quà");
  assert.equal(groups[0].amount, 30);
});

test("keeps the total historical spend unchanged and API data immutable", () => {
  const rewards = Object.freeze([
    Object.freeze({ id: "a", name: "Tiền", amount: 30 }),
    Object.freeze({ id: "b", name: "Tiền", amount: 15 }),
    Object.freeze({ id: "c", name: "Kem", amount: 12 }),
  ]);
  const before = JSON.stringify(rewards);
  const grouped = groupStatisticsRewards(rewards, "vi");
  assert.equal(
    grouped.reduce((sum, reward) => sum + reward.amount, 0),
    rewards.reduce((sum, reward) => sum + reward.amount, 0),
  );
  assert.equal(JSON.stringify(rewards), before);
});

test("sorts by combined spending then localized name", () => {
  const grouped = groupStatisticsRewards(
    [
      { id: "z", name: "Zoo", amount: 10 },
      { id: "b", name: "Books", amount: 10 },
      { id: "a", name: "Apples", amount: 10 },
      { id: "b2", name: "books", amount: 5 },
    ],
    "en",
  );
  assert.deepEqual(
    grouped.map((reward) => reward.name),
    ["Books", "Apples", "Zoo"],
  );
});

test("combines missing names into an unknown bucket separate from named rewards", () => {
  const grouped = groupStatisticsRewards(
    [
      { id: null, name: null, amount: 8 },
      { id: "deleted", name: "  ", amount: 5 },
      { id: "known", name: "Phần thưởng đã đổi", amount: 1 },
    ],
    "vi",
  );
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].name, null);
  assert.equal(grouped[0].amount, 13);
  assert.deepEqual(grouped[0].sourceIds, [null, "deleted"]);
});

test("handles an empty spending report", () => {
  assert.deepEqual(groupStatisticsRewards([], "en"), []);
});
