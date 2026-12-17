import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { getApiUrl } from "../configs/envConfig";

export interface SavedAuthSession {
  token: string;
  role: "PARENT" | "KID";
  userId: string;
}
export interface AuthSessionStorage {
  read: () => Promise<SavedAuthSession | null>;
  write: (session: SavedAuthSession) => Promise<void>;
  clear: () => Promise<void>;
}

// Never restore a local backend's session against production, or vice versa.
const key = `findkids.auth.v1.${encodeURIComponent(getApiUrl()).replace(/%/g, "_")}`;
const options: SecureStore.SecureStoreOptions = {
  // Supports cold-start incoming calls after the device's first unlock.
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};
export function parseAuthSession(raw: string | null): SavedAuthSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (
      value?.version !== 1 ||
      typeof value.token !== "string" ||
      !value.token.trim() ||
      typeof value.userId !== "string" ||
      !value.userId.trim() ||
      (value.role !== "PARENT" && value.role !== "KID")
    )
      return null;
    return { token: value.token, role: value.role, userId: value.userId };
  } catch {
    return null;
  }
}
export const authSessionStorage: AuthSessionStorage = {
  async read() {
    if (Platform.OS === "web") return null;
    const raw = await SecureStore.getItemAsync(key, options);
    const session = parseAuthSession(raw);
    if (raw && !session) await SecureStore.deleteItemAsync(key, options);
    return session;
  },
  async write(session) {
    if (Platform.OS === "web") return;
    await SecureStore.setItemAsync(
      key,
      JSON.stringify({ version: 1, ...session }),
      options,
    );
  },
  async clear() {
    if (Platform.OS === "web") return;
    await SecureStore.deleteItemAsync(key, options);
  },
};
