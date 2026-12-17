const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/utils/kid-chore-order.ts"),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const contract = { exports: {} };
new Function("exports", "module", compiled)(contract.exports, contract);
const { compareKidChores } = contract.exports;
const chore = (id, overrides = {}) => ({
  id,
  title: "Dọn giường",
  status: "PENDING",
  dueDate: "2026-12-17T16:59:59.999Z",
  aiAttemptCount: 0,
  ...overrides,
});
const ids = (rows) => [...rows].sort(compareKidChores).map((row) => row.id);

test("Later and refetch keep identical task cards in place after an AI rejection", () => {
  const a = chore("a");
  const b = chore("b");
  const c = chore("c");
  assert.deepEqual(ids([a, b, c]), ["a", "b", "c"]);
  // Updating A can move its DB tuple behind B/C when deadlines are tied.
  const rejectedA = {
    ...a,
    aiAttemptCount: 1,
    updatedAt: "2026-12-17T08:00:00Z",
  };
  assert.deepEqual(ids([b, c, rejectedA]), ["a", "b", "c"]);
  const secondVerdictA = { ...rejectedA, aiAttemptCount: 2 };
  assert.deepEqual(ids([c, b, secondVerdictA]), ["a", "b", "c"]);
  assert.equal(
    [c, b, secondVerdictA].sort(compareKidChores)[0].aiAttemptCount,
    2,
  );
});

test("status and deadline retain precedence over the stable task ID", () => {
  assert.deepEqual(
    ids([
      chore("a", { status: "APPROVED" }),
      chore("b"),
      chore("c", { dueDate: "2026-12-17T10:00:00.000Z" }),
      chore("d", { status: "REJECTED" }),
      chore("e", { status: "WAITING_APPROVAL" }),
    ]),
    ["d", "c", "b", "e", "a"],
  );
});
