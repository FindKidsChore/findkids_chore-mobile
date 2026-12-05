import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";

export type WeekStart = 0 | 1;

const storageKey = "week-start-preferences.json";
const preferencesFile = () => new File(Paths.document, storageKey);

function loadPreferences(): Record<string, WeekStart> {
  try {
    const raw =
      Platform.OS === "web"
        ? globalThis.localStorage.getItem(storageKey)
        : preferencesFile().textSync();
    const stored: unknown = JSON.parse(raw ?? "{}");
    if (!stored || typeof stored !== "object") return {};
    return Object.fromEntries(
      Object.entries(stored).filter(
        (entry): entry is [string, WeekStart] =>
          entry[1] === 0 || entry[1] === 1,
      ),
    );
  } catch {
    return {};
  }
}

const usePreferences = create<{ accounts: Record<string, WeekStart> }>(() => ({
  accounts: loadPreferences(),
}));

export function useWeekStart(): WeekStart {
  const userId = useAuthStore((state) => state.userId);
  return usePreferences(
    (state) => (userId ? state.accounts[userId] : undefined) ?? 0,
  );
}

export function saveWeekStart(userId: string, weekStart: WeekStart) {
  const accounts = {
    ...usePreferences.getState().accounts,
    [userId]: weekStart,
  };
  const raw = JSON.stringify(accounts);
  if (Platform.OS === "web") {
    globalThis.localStorage.setItem(storageKey, raw);
  } else {
    const file = preferencesFile();
    if (!file.exists) file.create();
    file.write(raw);
  }
  usePreferences.setState({ accounts });
}
