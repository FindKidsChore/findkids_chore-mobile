const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/services/callAudioSession.ts"),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;

function fixture(os = "android") {
  const events = [];
  const state = { outputs: ["speaker", "earpiece"], failSelection: false };
  const sdk = {
    AndroidAudioTypePresets: {
      communication: { audioMode: "inCommunication" },
    },
    setupIOSAudioManagement: (speaker) => {
      events.push(["ios-policy", speaker]);
      return () => events.push(["ios-cleanup"]);
    },
    AudioSession: {
      configureAudio: async (config) => {
        events.push(["configure", config]);
      },
      startAudioSession: async () => {
        events.push(["start"]);
      },
      stopAudioSession: async () => {
        events.push(["stop"]);
      },
      getAudioOutputs: async () => state.outputs,
      selectAudioOutput: async (output) => {
        if (state.failSelection) throw new Error("native route failed");
        events.push(["select", output]);
      },
    },
  };
  const contract = { exports: {} };
  new Function("require", "exports", "module", compiled)(
    (name) => (name === "react-native" ? { Platform: { OS: os } } : sdk),
    contract.exports,
    contract,
  );
  return {
    create: contract.exports.createCallAudioSession,
    events,
    state,
    sdk,
  };
}

test("audio call prepares earpiece policy before starting; speaker toggles both ways", async () => {
  const { create, events } = fixture();
  const call = create();
  assert.deepEqual(await call.ready, { speakerEnabled: false });
  assert.deepEqual(
    events.map(([event]) => event),
    ["configure", "start"],
  );
  const config = events[0][1];
  assert.deepEqual(config.android.preferredOutputList, [
    "bluetooth",
    "headset",
    "earpiece",
    "speaker",
  ]);
  assert.equal(config.android.audioTypeOptions.audioMode, "inCommunication");
  await call.selectSpeaker(true);
  await call.selectSpeaker(false);
  await call.selectSpeaker(true);
  await call.selectSpeaker(false);
  assert.deepEqual(
    events.filter(([event]) => event === "select").map(([, output]) => output),
    ["speaker", "earpiece", "speaker", "earpiece"],
  );
  await call.stop();
});

for (const output of ["bluetooth", "headset"]) {
  test(`speaker off returns to connected ${output}, including a newly connected headset`, async () => {
    const { create, state, events } = fixture();
    const call = create();
    await call.ready;
    await call.selectSpeaker(true);
    state.outputs = ["speaker", "earpiece", output];
    await call.selectSpeaker(false);
    assert.deepEqual(events.at(-1), ["select", output]);
    await call.stop();
  });
}

test("speaker-only devices report speaker on and cannot pretend to disable it", async () => {
  const { create, state, events } = fixture();
  state.outputs = ["speaker"];
  const call = create();
  assert.deepEqual(await call.ready, { speakerEnabled: true });
  await assert.rejects(call.selectSpeaker(false), /không khả dụng/);
  assert.equal(
    events.some(([event]) => event === "select"),
    false,
  );
  await call.stop();
});

test("native routing failure rejects the action; a subsequent retry still works", async () => {
  const { create, state, events } = fixture();
  const call = create();
  await call.ready;
  state.failSelection = true;
  await assert.rejects(call.selectSpeaker(true), /native route failed/);
  state.failSelection = false;
  await call.selectSpeaker(true);
  assert.deepEqual(events.at(-1), ["select", "speaker"]);
  await call.stop();
});

test("waits for Android's asynchronous device scan before enabling controls", async () => {
  const { create, sdk } = fixture();
  let queries = 0;
  sdk.AudioSession.getAudioOutputs = async () =>
    ++queries === 1 ? [] : ["earpiece", "speaker"];
  const call = create();
  assert.deepEqual(await call.ready, { speakerEnabled: false });
  assert.equal(queries, 2);
  await call.stop();
});

test("late startup finishes and stops before the next call; repeated cleanup runs once", async () => {
  const { create, sdk, events } = fixture();
  let releaseStart;
  let notifyStarted;
  const started = new Promise((resolve) => {
    notifyStarted = resolve;
  });
  let first = true;
  sdk.AudioSession.startAudioSession = async () => {
    events.push(["start"]);
    if (first) {
      first = false;
      notifyStarted();
      await new Promise((resolve) => {
        releaseStart = resolve;
      });
    }
  };
  const oldCall = create();
  await started;
  const stopping = oldCall.stop();
  assert.equal(oldCall.stop(), stopping);
  const newCall = create();
  releaseStart();
  assert.equal(await oldCall.ready, undefined);
  await newCall.ready;
  assert.deepEqual(
    events.map(([event]) => event),
    ["configure", "start", "stop", "configure", "start"],
  );
  await assert.rejects(oldCall.selectSpeaker(true), /đã đóng/);
  await newCall.stop();
});

test("closing while a device lookup is pending cannot route audio into the next call", async () => {
  const { create, sdk, events } = fixture();
  const call = create();
  await call.ready;
  let release;
  let notifyQuery;
  const queried = new Promise((resolve) => {
    notifyQuery = resolve;
  });
  sdk.AudioSession.getAudioOutputs = () => {
    notifyQuery();
    return new Promise((resolve) => {
      release = resolve;
    });
  };
  const routing = call.selectSpeaker(true);
  await queried;
  const stopping = call.stop();
  release(["speaker", "earpiece"]);
  await assert.rejects(routing, /đã đóng/);
  await stopping;
  assert.equal(
    events.some(([event]) => event === "select"),
    false,
  );
});

test("iOS uses receiver-compatible policy and clears the speaker override when off", async () => {
  const { create, state, events } = fixture("ios");
  state.outputs = ["default", "force_speaker"];
  const call = create();
  assert.deepEqual(await call.ready, { speakerEnabled: false });
  assert.deepEqual(events[0], ["ios-policy", false]);
  assert.equal(events[1][1].ios.defaultOutput, "earpiece");
  await call.selectSpeaker(true);
  await call.selectSpeaker(false);
  assert.deepEqual(events.slice(-2), [
    ["select", "force_speaker"],
    ["select", "default"],
  ]);
  await call.stop();
  assert.deepEqual(events.slice(-2), [["stop"], ["ios-cleanup"]]);
});
