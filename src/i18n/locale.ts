import { File, Paths } from "expo-file-system";
import { getLocales } from "expo-localization";
import { Platform } from "react-native";
import { create } from "zustand";
import { APP_ROLES, useAuthStore, type Role } from "../store/useAuthStore";

export type Language = "vi" | "en";

export function isLanguage(value: unknown): value is Language {
  return value === "vi" || value === "en";
}

export function chooseLanguage(
  locales: readonly {
    languageCode: string | null;
    regionCode: string | null;
  }[],
): Language {
  for (const { languageCode } of locales) {
    const code = languageCode?.toLowerCase();
    if (isLanguage(code)) return code;
  }
  return locales[0]?.regionCode?.toUpperCase() === "VN" ? "vi" : "en";
}

type Preferences = { last?: Language; accounts: Record<string, Language> };
const storageKey = "language-preferences.json";
const languageFile = () => new File(Paths.document, storageKey);

function loadPreferences(): Preferences {
  try {
    const raw =
      Platform.OS === "web"
        ? globalThis.localStorage?.getItem(storageKey)
        : languageFile().textSync();
    const value = JSON.parse(raw ?? "null");
    const accounts = Object.fromEntries(
      Object.entries(value?.accounts ?? {}).filter(([, language]) =>
        isLanguage(language),
      ),
    ) as Record<string, Language>;
    return { last: isLanguage(value?.last) ? value.last : undefined, accounts };
  } catch {
    return { accounts: {} };
  }
}

export const useLanguagePreferences = create<Preferences>(() =>
  loadPreferences(),
);

export function rememberLanguage(accountId: string, language: Language) {
  const { role, userId } = useAuthStore.getState();
  if (role !== APP_ROLES.PARENT || userId !== accountId) return;
  const preferences = useLanguagePreferences.getState();
  if (
    preferences.last === language &&
    preferences.accounts[accountId] === language
  )
    return;
  const next = {
    last: language,
    accounts: { ...preferences.accounts, [accountId]: language },
  };
  useLanguagePreferences.setState(next);
  try {
    const raw = JSON.stringify(next);
    if (Platform.OS === "web")
      globalThis.localStorage?.setItem(storageKey, raw);
    else {
      const file = languageFile();
      if (!file.exists) file.create();
      file.write(raw);
    }
  } catch {
    // The confirmed language still applies for the rest of this session.
  }
}

function activeLanguage(
  role: Role,
  id: string | null,
  preferences: Preferences,
): Language {
  if (role === APP_ROLES.KID) return "vi";
  return (
    (id ? preferences.accounts[id] : undefined) ??
    preferences.last ??
    chooseLanguage(getLocales())
  );
}

export function getLanguage() {
  const { role, userId } = useAuthStore.getState();
  return activeLanguage(role, userId, useLanguagePreferences.getState());
}

export function useLanguage() {
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  const preferences = useLanguagePreferences();
  return activeLanguage(role, userId, preferences);
}
