const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function compile(file, modules) {
  const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "exports", "module", code)(name => {
    if (!(name in modules)) throw new Error(`Missing fixture module ${name}`);
    return modules[name];
  }, mod.exports, mod);
  return mod.exports;
}
function deferred() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
}
function storageFixture() {
  const state = { session: null, reads: 0, writes: 0, clears: 0, readError: false, writeError: false };
  const storage = {
    async read() { state.reads++; if (state.readError) throw new Error("Fixture storage locked"); return state.session; },
    async write(session) { state.writes++; if (state.writeError) throw new Error("Fixture write failure"); state.session = structuredClone(session); },
    async clear() { state.clears++; state.session = null; },
  };
  return { state, storage };
}
const { createAuthStore } = compile("src/store/useAuthStore.ts", {
  zustand: require("zustand"),
  "../services/authSessionStorage": { authSessionStorage: storageFixture().storage },
});

for (const role of ["PARENT", "KID"]) {
  test(`${role}: a fresh JS store restores the same saved identity after process death`, async () => {
    const f = storageFixture();
    const first = createAuthStore(f.storage);
    await first.getState().hydrateAuth();
    await first.getState().setAuth(`fixture-${role}`, role, `user-${role}`, "Display name", "https://example.test/avatar.png", "Alias");
    assert.deepEqual(Object.keys(f.state.session).sort(), ["role", "token", "userId"]);
    const reopened = createAuthStore(f.storage);
    assert.equal(reopened.getState().hasHydrated, false);
    await reopened.getState().hydrateAuth();
    assert.equal(reopened.getState().hasHydrated, true);
    assert.equal(reopened.getState().token, `fixture-${role}`);
    assert.equal(reopened.getState().role, role);
    assert.equal(reopened.getState().userId, `user-${role}`);
    assert.equal(reopened.getState().name, null); // profile metadata is fetched again from /me
    assert.equal(f.state.writes, 1);
    await reopened.getState().logout();
    const loggedOut = createAuthStore(f.storage);
    await loggedOut.getState().hydrateAuth();
    assert.equal(loggedOut.getState().token, null);
  });
}

test("sliding-session replacement survives a restart; metadata refresh does not rewrite credentials", async () => {
  const f = storageFixture(), store = createAuthStore(f.storage);
  await store.getState().setAuth("fixture-original", "PARENT", "parent");
  await store.getState().setAuth("fixture-original", "PARENT", "parent", "Updated profile");
  assert.equal(f.state.writes, 1);
  await store.getState().updateToken("fixture-rotated");
  const reopened = createAuthStore(f.storage);
  await reopened.getState().hydrateAuth();
  assert.equal(reopened.getState().token, "fixture-rotated");
});

test("logout waits behind an in-flight write so a late save cannot revive the old session", async () => {
  const f = storageFixture(), wait = deferred();
  const originalWrite = f.storage.write;
  f.storage.write = async session => { await wait.promise; await originalWrite(session); };
  const store = createAuthStore(f.storage);
  const login = store.getState().setAuth("fixture-old", "KID", "kid");
  const logout = store.getState().logout();
  assert.equal(store.getState().token, null);
  wait.resolve();
  await Promise.all([login, logout]);
  assert.equal(f.state.session, null);
});

test("logout during restoration does not resurrect the saved account", async () => {
  const f = storageFixture(), read = deferred();
  f.storage.read = () => read.promise;
  const store = createAuthStore(f.storage);
  const restoring = store.getState().hydrateAuth();
  const logout = store.getState().logout();
  read.resolve({ token: "fixture-old", role: "KID", userId: "old" });
  await Promise.all([restoring, logout]);
  assert.equal(store.getState().token, null);
  assert.equal(store.getState().hasHydrated, true);
});

test("a new sign-in wins over a delayed restore and writes the new account last", async () => {
  const f = storageFixture(), read = deferred();
  f.storage.read = () => read.promise;
  const store = createAuthStore(f.storage);
  const restoring = store.getState().hydrateAuth();
  const login = store.getState().setAuth("fixture-new", "PARENT", "new");
  read.resolve({ token: "fixture-old", role: "KID", userId: "old" });
  await Promise.all([restoring, login]);
  assert.equal(store.getState().userId, "new");
  assert.equal(f.state.session.token, "fixture-new");
});

test("a locked secure store shows a retryable restoration error without discarding the session", async () => {
  const f = storageFixture();
  f.state.session = { token: "fixture-existing", role: "KID", userId: "kid" };
  f.state.readError = true;
  const store = createAuthStore(f.storage);
  await store.getState().hydrateAuth();
  assert.equal(store.getState().hasHydrated, false);
  assert.equal(store.getState().storageError, "restore");
  assert.equal(f.state.clears, 0);
  f.state.readError = false;
  await store.getState().retryAuthStorage();
  assert.equal(store.getState().token, "fixture-existing");
  assert.equal(store.getState().storageError, null);
});

test("failed persistence is visible and recoverable without losing the active identity", async () => {
  const f = storageFixture(), store = createAuthStore(f.storage);
  f.state.writeError = true;
  await store.getState().setAuth("fixture-session", "PARENT", "parent");
  assert.equal(store.getState().storageError, "save");
  assert.equal(store.getState().role, "PARENT");
  f.state.writeError = false;
  await store.getState().retryAuthStorage();
  assert.equal(f.state.session.userId, "parent");
  assert.equal(store.getState().storageError, null);
});

function nativeAdapter(shared, api = "http://127.0.0.1:3000", platform = "android") {
  return compile("src/services/authSessionStorage.ts", {
    "expo-secure-store": {
      AFTER_FIRST_UNLOCK: 1,
      async getItemAsync(key) { return shared.get(key) ?? null; },
      async setItemAsync(key, value) { shared.set(key, value); },
      async deleteItemAsync(key) { shared.delete(key); },
    },
    "react-native": { Platform: { OS: platform } },
    "../configs/envConfig": { getApiUrl: () => api },
  });
}

test("adapter validates saved roles/version and strips unrelated fields", async () => {
  const shared = new Map(), adapter = nativeAdapter(shared);
  for (const value of ["broken-json", "null", JSON.stringify({ version: 1, token: "t", userId: "u", role: "ADMIN" }), JSON.stringify({ version: 2, token: "t", userId: "u", role: "KID" })]) {
    assert.equal(adapter.parseAuthSession(value), null);
  }
  await adapter.authSessionStorage.write({ token: "fixture", userId: "kid", role: "KID" });
  const [key] = shared.keys();
  shared.set(key, "broken-json");
  assert.equal(await adapter.authSessionStorage.read(), null);
  assert.equal(shared.size, 0);
});

test("local and production sessions use different secure storage keys", async () => {
  const shared = new Map();
  const local = nativeAdapter(shared).authSessionStorage;
  const production = nativeAdapter(shared, "https://api.example.test").authSessionStorage;
  await local.write({ token: "local-fixture", role: "KID", userId: "local-kid" });
  assert.equal(await production.read(), null);
  await production.write({ token: "production-fixture", role: "PARENT", userId: "parent" });
  await local.clear();
  assert.equal((await production.read()).userId, "parent");
});

test("web does not fall back to plaintext localStorage for credentials", async () => {
  const shared = new Map(), adapter = nativeAdapter(shared, "https://example.test", "web").authSessionStorage;
  await adapter.write({ token: "fixture", role: "PARENT", userId: "parent" });
  assert.equal(await adapter.read(), null);
  assert.equal(shared.size, 0);
});
