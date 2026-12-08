const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/services/incomingCallActions.ts"),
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
const { createIncomingActionHandler } = contract.exports;

function fixture() {
  const values = {
    auth: { token: "fake-session", userId: "receiver" },
    connected: true,
    current: { status: "IDLE" },
    session: { callId: "call-1", status: "RINGING", callMode: "DIRECT" },
    answers: [],
    rejections: [],
    completed: [],
    fetched: [],
    now: 1000,
  };
  const deps = {
    auth: () => values.auth,
    connected: () => values.connected,
    fetch: async (id) => {
      values.fetched.push(id);
      return values.session;
    },
    current: () => values.current,
    answer: (session) => values.answers.push(session),
    reject: (id) => values.rejections.push(id),
    complete: async (id) => {
      values.completed.push(id);
    },
    now: () => values.now,
  };
  const action = {
    callId: "call-1",
    recipientId: "receiver",
    action: "ANSWER",
    expiresAtMs: "61000",
  };
  return { values, deps, action };
}

test("lock-screen answer revalidates the call, deduplicates native/resume delivery", async () => {
  const { values, deps, action } = fixture();
  const run = createIncomingActionHandler(deps);
  await Promise.all([run(action), run(action)]);
  await run(action);
  assert.equal(values.answers.length, 1);
  assert.deepEqual(values.fetched, ["call-1"]);
});

test("decline uses authenticated HTTP while the Socket is disconnected", async () => {
  const { values, deps, action } = fixture();
  values.connected = false;
  await createIncomingActionHandler(deps)({ ...action, action: "REJECT" });
  assert.deepEqual(values.rejections, ["call-1"]);
  assert.equal(values.answers.length, 0);
  assert.equal(values.fetched.length, 0);
  assert.deepEqual(values.completed, ["call-1"]);
});

test("does not clear the pending decline before the server acknowledges it", async () => {
  const { values, deps, action } = fixture();
  let acknowledge;
  deps.reject = () =>
    new Promise((resolve) => {
      acknowledge = resolve;
    });
  const result = createIncomingActionHandler(deps)({
    ...action,
    action: "REJECT",
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(values.completed.length, 0);
  acknowledge();
  await result;
  assert.deepEqual(values.completed, ["call-1"]);
});

test("retains a failed HTTP decline for retry even without a Socket", async () => {
  const { values, deps, action } = fixture();
  values.connected = false;
  deps.reject = async () => {
    throw new Error("network unavailable");
  };
  const run = createIncomingActionHandler(deps);
  await assert.rejects(
    run({ ...action, action: "REJECT" }),
    /network unavailable/,
  );
  assert.equal(values.completed.length, 0);
  deps.reject = async (id) => {
    values.rejections.push(id);
  };
  await run({ ...action, action: "REJECT" });
  assert.deepEqual(values.rejections, ["call-1"]);
  assert.deepEqual(values.completed, ["call-1"]);
});

test("declines the native invitation even when another local call is active", async () => {
  const { values, deps, action } = fixture();
  values.current = { callId: "other-call", status: "CONNECTED" };
  await createIncomingActionHandler(deps)({ ...action, action: "REJECT" });
  assert.deepEqual(values.rejections, ["call-1"]);
  assert.deepEqual(values.current, {
    callId: "other-call",
    status: "CONNECTED",
  });
});

for (const invalid of ["signed-out", "wrong-recipient", "expired"]) {
  test(`does not submit HTTP rejection for ${invalid}`, async () => {
    const { values, deps, action } = fixture();
    if (invalid === "signed-out") values.auth.token = null;
    if (invalid === "wrong-recipient") action.recipientId = "other-user";
    if (invalid === "expired") values.now = 62000;
    await createIncomingActionHandler(deps)({ ...action, action: "REJECT" });
    assert.equal(values.rejections.length, 0);
    assert.equal(values.fetched.length, 0);
  });
}

test("keeps action pending until both authentication and socket are ready", async () => {
  const { values, deps, action } = fixture();
  const run = createIncomingActionHandler(deps);
  values.auth.token = null;
  await run(action);
  values.auth.token = "fake-session";
  values.connected = false;
  await run(action);
  assert.equal(values.completed.length, 0);
  assert.equal(values.fetched.length, 0);
  values.connected = true;
  await run(action);
  assert.equal(values.answers.length, 1);
});

for (const change of [
  "wrong-recipient",
  "expired",
  "other-call",
  "already-answered",
]) {
  test(`does not answer ${change}`, async () => {
    const { values, deps, action } = fixture();
    if (change === "wrong-recipient") action.recipientId = "another-user";
    if (change === "expired") values.now = 62000;
    if (change === "other-call")
      values.current = { callId: "call-2", status: "CONNECTED" };
    if (change === "already-answered") values.session.status = "CONNECTED";
    await createIncomingActionHandler(deps)(action);
    assert.equal(values.answers.length, 0);
    assert.equal(values.rejections.length, 0);
    assert.deepEqual(values.completed, ["call-1"]);
  });
}

test("logout/account switch during session lookup prevents signaling", async () => {
  const { values, deps, action } = fixture();
  deps.fetch = async () => {
    values.auth = { token: "different-session", userId: "another-user" };
    return values.session;
  };
  await createIncomingActionHandler(deps)(action);
  assert.equal(values.answers.length, 0);
  assert.equal(values.rejections.length, 0);
});

test("temporary network failure leaves the action available for reconnect", async () => {
  const { values, deps, action } = fixture();
  const original = deps.fetch;
  deps.fetch = async () => {
    throw new Error("offline");
  };
  const run = createIncomingActionHandler(deps);
  await assert.rejects(run(action), /offline/);
  assert.equal(values.completed.length, 0);
  deps.fetch = original;
  await run(action);
  assert.equal(values.answers.length, 1);
});

test("a terminal push during session lookup prevents a late answer", async () => {
  const { values, deps, action } = fixture();
  deps.isPending = async () => false;
  await createIncomingActionHandler(deps)(action);
  assert.equal(values.answers.length, 0);
  assert.equal(values.rejections.length, 0);
});
