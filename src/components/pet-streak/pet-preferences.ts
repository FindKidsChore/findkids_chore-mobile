import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

export type PetPosition = { x: number; y: number };
export type PetPreferences = {
  position: PetPosition;
  hidden: boolean;
  // Local names from older app versions are only used to prefill the editor.
  name: string;
};

export const defaultPetPreferences: PetPreferences = {
  position: { x: 1, y: 0.8 },
  hidden: false,
  name: "",
};

export function removePetPreferences(kidId: string) {
  const key = preferenceKey(kidId);
  if (Platform.OS === "web") globalThis.localStorage?.removeItem(key);
  else {
    const file = new File(Paths.document, key);
    if (file.exists) file.delete();
  }
}

const preferenceKey = (kidId: string) =>
  `be-bong-${encodeURIComponent(kidId)}.json`;

const isFraction = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;

export async function loadPetPreferences(
  kidId: string,
): Promise<PetPreferences> {
  try {
    const key = preferenceKey(kidId);
    const raw =
      Platform.OS === "web"
        ? globalThis.localStorage?.getItem(key)
        : await new File(Paths.document, key).text();
    const data = JSON.parse(raw ?? "null");
    if (isFraction(data?.position?.x) && isFraction(data?.position?.y)) {
      return {
        position: data.position,
        hidden: data.hidden === true,
        name: typeof data.name === "string" ? data.name.trim() : "",
      };
    }
  } catch {
    // A missing or invalid preference file uses the defaults.
  }
  return defaultPetPreferences;
}

export function savePetPreferences(kidId: string, preferences: PetPreferences) {
  try {
    const key = preferenceKey(kidId);
    const raw = JSON.stringify(preferences);
    if (Platform.OS === "web") globalThis.localStorage?.setItem(key, raw);
    else {
      const file = new File(Paths.document, key);
      if (!file.exists) file.create();
      file.write(raw);
    }
  } catch {
    // The preferences still apply for this session.
  }
}
