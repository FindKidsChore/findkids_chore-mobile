const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
function compile(file, modules) {
  const code = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "..", file), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
  const mod = { exports: {} };
  new Function("require", "exports", "module", code)(
    (name) => {
      if (!(name in modules)) throw new Error(`Missing fixture module ${name}`);
      return modules[name];
    },
    mod.exports,
    mod,
  );
  return mod.exports;
}
function setup() {
  const listeners = new Map();
  const auth = {
    token: "current",
    userId: "kid",
    role: "KID",
    logout() {
      auth.token = null;
      auth.userId = null;
      calls.logout++;
    },
  };
  const calls = {
    logout: 0,
    reset: 0,
    clear: 0,
    device: [],
    routes: [],
    alerts: [],
  };
  const events = compile("src/utils/session-events.ts", {}).sessionEvents;
  const useAuthStore = Object.assign((selector) => selector(auth), {
    getState: () => auth,
  });
  const hook = compile("src/hooks/useProfileLifecycle.ts", {
    react: { useEffect: (fn) => fn() },
    "react-native": {
      Alert: { alert: (...args) => calls.alerts.push(args) },
      AppState: { addEventListener: () => ({ remove() {} }) },
    },
    "@tanstack/react-query": {
      useQueryClient: () => ({
        cancelQueries: async () => {},
        clear: () => calls.clear++,
        removeQueries() {},
        invalidateQueries: async () => {},
        refetchQueries: async () => {},
      }),
    },
    "expo-router": {
      useRouter: () => ({ replace: (route) => calls.routes.push(route) }),
      usePathname: () => "/kid-achievements",
      useGlobalSearchParams: () => ({}),
    },
    "./useSocket": {
      useSocket: () => ({
        socket: { on: (key, fn) => listeners.set(key, fn), off() {} },
      }),
    },
    "../store/useAuthStore": { useAuthStore },
    "../store/useCallStore": {
      useCallStore: {
        getState: () => ({ resetCallState: () => calls.reset++ }),
      },
    },
    "../utils/session-events": { sessionEvents: events },
    "../utils/clear-profile-device-data": {
      clearProfileDeviceData: async (id) => calls.device.push(id),
    },
    "../api/language/language": {
      getAuthControllerGetMeQueryKey: () => ["me"],
    },
    "../i18n/useTranslation": { useTranslation: () => ({ language: "vi" }) },
  });
  hook.useProfileLifecycle();
  return { calls, listeners, auth, events };
}
test("profile revocation clears call/cache/device state once and ignores another profile", () => {
  const f = setup();
  f.listeners.get("profile_deleted")({ userId: "other" });
  assert.equal(f.calls.logout, 0);
  f.listeners.get("profile_deleted")({ userId: "kid" });
  f.listeners.get("profile_deleted")({ userId: "kid" });
  f.events.invalidate("current");
  assert.equal(f.calls.logout, 1);
  assert.equal(f.calls.reset, 1);
  assert.equal(f.calls.clear, 1);
  assert.deepEqual(f.calls.device, ["kid"]);
  assert.deepEqual(f.calls.routes, ["/(auth)/sign-in"]);
});
test("a delayed 401 belonging to an earlier token does not sign out the new session", () => {
  const f = setup();
  f.auth.token = "new-session";
  f.events.invalidate("current");
  assert.equal(f.calls.logout, 0);
  assert.equal(f.auth.token, "new-session");
});
test("current-session 401 revokes access even when the socket event was missed", () => {
  const f = setup();
  f.events.invalidate("current");
  assert.equal(f.calls.logout, 1);
  assert.equal(f.calls.alerts.length, 1);
});
