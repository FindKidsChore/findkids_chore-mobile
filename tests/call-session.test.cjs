const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function createStore() {
  const source = fs.readFileSync(
    path.join(__dirname, "../src/store/useCallStore.ts"),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const contract = { exports: {} };
  new Function("require", "exports", "module", compiled)(
    require,
    contract.exports,
    contract,
  );
  return contract.exports.useCallStore;
}

const incomingFromA = Object.freeze({
  callId: "call-a-to-b",
  threadId: "a_b",
  roomName: "a_b",
  callerId: "a",
  callerName: "Person A",
  callerAvatarUrl: "https://example.test/a.png",
  // Signaling can carry the caller device's display fields for its recipient.
  displayName: "Person B",
  displayAvatarUrl: "https://example.test/b.png",
  callType: "AUDIO",
  callMode: "DIRECT",
});

for (const callType of ["AUDIO", "VIDEO"]) {
  test(`${callType}: A sees B while ringing; B sees A after answering`, () => {
    const caller = createStore();
    const receiver = createStore();
    const payload = Object.freeze({ ...incomingFromA, callType });
    caller.getState().setPreparingCall(payload);
    caller.getState().setOutgoingCall(payload);
    assert.equal(caller.getState().session.displayName, "Person B");
    assert.equal(
      caller.getState().session.displayAvatarUrl,
      incomingFromA.displayAvatarUrl,
    );

    receiver.getState().setIncomingCall(payload);
    assert.equal(receiver.getState().status, "INCOMING_RINGING");
    assert.equal(receiver.getState().session.displayName, "Person A");
    assert.equal(
      receiver.getState().session.displayAvatarUrl,
      incomingFromA.callerAvatarUrl,
    );
    receiver
      .getState()
      .setCredentials({ token: "fixture", wsUrl: "wss://example.test" });
    receiver.getState().setConnecting();
    receiver.getState().setConnected();
    caller.getState().setConnected();
    assert.equal(
      receiver.getState().session.displayAvatarUrl,
      incomingFromA.callerAvatarUrl,
    );
    assert.equal(
      caller.getState().session.displayAvatarUrl,
      incomingFromA.displayAvatarUrl,
    );
    assert.equal(payload.displayAvatarUrl, incomingFromA.displayAvatarUrl);
    assert.equal(receiver.getState().session.callId, payload.callId);
    assert.equal(receiver.getState().session.callerId, payload.callerId);
  });
}

test("missing caller avatar uses the generic fallback instead of B's own photo", () => {
  const receiver = createStore();
  receiver
    .getState()
    .setIncomingCall({ ...incomingFromA, callerAvatarUrl: undefined });
  const session = receiver.getState().session;
  assert.equal(session.displayName, "Person A");
  assert.equal(session.displayAvatarUrl || session.callerAvatarUrl, undefined);
});

test("incoming notification/session restore without display fields uses A", () => {
  const receiver = createStore();
  const { displayName, displayAvatarUrl, ...restored } = incomingFromA;
  receiver.getState().setIncomingCall(restored);
  receiver.getState().setConnecting();
  assert.equal(receiver.getState().session.displayName, "Person A");
  assert.equal(
    receiver.getState().session.displayAvatarUrl,
    incomingFromA.callerAvatarUrl,
  );
});

test("group calls preserve the family's display identity", () => {
  const receiver = createStore();
  const group = {
    ...incomingFromA,
    callMode: "GROUP",
    threadId: "FAMILY_fixture",
    roomName: "FAMILY_fixture",
    displayName: "Fixture family",
    displayAvatarUrl: "https://example.test/family.png",
  };
  receiver.getState().setIncomingCall(group);
  receiver.getState().setConnected();
  assert.equal(receiver.getState().session.displayName, group.displayName);
  assert.equal(
    receiver.getState().session.displayAvatarUrl,
    group.displayAvatarUrl,
  );
});

test("a later B-to-A call does not retain either device's previous avatar", () => {
  const receiver = createStore();
  receiver.getState().setIncomingCall(incomingFromA);
  receiver.getState().setConnected();
  receiver.getState().setTerminalStatus("ENDED");
  receiver.getState().resetCallState();
  const reverse = {
    ...incomingFromA,
    callId: "call-b-to-a",
    callerId: "b",
    callerName: "Person B",
    callerAvatarUrl: incomingFromA.displayAvatarUrl,
    displayName: "Person A",
    displayAvatarUrl: incomingFromA.callerAvatarUrl,
  };
  receiver.getState().setIncomingCall(reverse);
  receiver.getState().setConnecting();
  receiver.getState().setConnected();
  assert.equal(receiver.getState().session.displayName, "Person B");
  assert.equal(
    receiver.getState().session.displayAvatarUrl,
    reverse.callerAvatarUrl,
  );
  assert.equal(receiver.getState().credentials, null);
});
