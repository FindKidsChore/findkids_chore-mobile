const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const compiled = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/components/ui/SpeechButton.tsx"),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  },
).outputText;
function setup({
  language = "vi",
  voices = [{ identifier: "vi-voice", language: "vi-VN" }],
  stopOnClose = false,
} = {}) {
  const alerts = [],
    spoken = [],
    intents = [];
  let cleanup,
    stops = 0;
  const speech = {
    getAvailableVoicesAsync: async () => voices,
    stop: async () => {
      stops++;
    },
    speak: (...args) => spoken.push(args),
  };
  const modules = {
    react: {
      useRef: (value) => ({ current: value }),
      useEffect: (fn) => {
        cleanup = fn();
      },
    },
    "react/jsx-runtime": {
      jsx: (type, props) => ({ type, props }),
      jsxs: (type, props) => ({ type, props }),
    },
    "react-native": {
      StyleSheet: { create: (x) => x },
      TouchableOpacity: "button",
      Platform: { OS: "android" },
      Alert: { alert: (...args) => alerts.push(args) },
      Linking: {
        sendIntent: async (action) => {
          intents.push(action);
        },
      },
    },
    "@expo/vector-icons": { Ionicons: "icon" },
    "expo-haptics": {
      impactAsync: async () => {},
      ImpactFeedbackStyle: { Medium: "medium" },
    },
    "expo-speech": speech,
    "../../i18n/useTranslation": {
      useTranslation: () => ({ language, t: (key) => key }),
    },
  };
  const mod = { exports: {} };
  new Function("require", "exports", "module", compiled)(
    (name) => {
      if (!modules[name]) throw new Error(name);
      return modules[name];
    },
    mod.exports,
    mod,
  );
  const button = mod.exports.SpeechButton({ text: "Test task", stopOnClose });
  return {
    press: button.props.onPress,
    speech,
    alerts,
    spoken,
    intents,
    cleanup: () => cleanup(),
    stops: () => stops,
  };
}
test("selects a matching voice and replaces previous playback", async () => {
  const f = setup();
  await f.press();
  assert.equal(f.stops(), 1);
  assert.equal(f.spoken[0][1].voice, "vi-voice");
  assert.equal(f.spoken[0][1].volume, 1);
});
test("missing Vietnamese voice offers speech settings instead of silently failing", async () => {
  const f = setup({ voices: [{ identifier: "english", language: "en-US" }] });
  await f.press();
  assert.equal(f.spoken.length, 0);
  assert.equal(f.alerts.length, 1);
  await f.alerts[0][2][1].onPress();
  assert.deepEqual(f.intents, ["com.android.settings.TTS_SETTINGS"]);
});
test("uses English voice for English UI", async () => {
  const f = setup({
    language: "en",
    voices: [{ identifier: "english", language: "en-US" }],
  });
  await f.press();
  assert.equal(f.spoken[0][1].voice, "english");
});
test("reports native synthesis errors", async () => {
  const f = setup();
  await f.press();
  f.spoken[0][1].onError(new Error());
  assert.equal(f.alerts.length, 1);
});
test("closing feedback during voice loading prevents delayed playback", async () => {
  const f = setup({ stopOnClose: true });
  let resolve;
  f.speech.getAvailableVoicesAsync = () =>
    new Promise((r) => {
      resolve = r;
    });
  const pending = f.press();
  f.cleanup();
  resolve([{ identifier: "vi", language: "vi-VN" }]);
  await pending;
  assert.equal(f.spoken.length, 0);
});
test("only the latest tap can start speaking after asynchronous voice loading", async () => {
  const f = setup();
  const resolves = [];
  f.speech.getAvailableVoicesAsync = () => new Promise((r) => resolves.push(r));
  const first = f.press(),
    second = f.press();
  resolves[1]([{ identifier: "vi", language: "vi-VN" }]);
  await second;
  resolves[0]([{ identifier: "vi", language: "vi-VN" }]);
  await first;
  assert.equal(f.spoken.length, 1);
});
