import { useCallback } from "react";
import en from "./locales/en.json";
import vi from "./locales/vi.json";
import { getLanguage, useLanguage, type Language } from "./locale";

type TranslationKey = keyof typeof vi;
type Params = Record<string, string | number>;
const dictionaries: Record<
  Language,
  Partial<Record<TranslationKey, string>>
> = { vi, en };

export function translate(
  language: Language,
  key: TranslationKey,
  params?: Params,
): string {
  const value = dictionaries[language][key] ?? vi[key];
  return params
    ? value.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
        const parameter = params[name];
        return typeof parameter === "number"
          ? new Intl.NumberFormat(language).format(parameter)
          : (parameter ?? placeholder);
      })
    : value;
}

export function translateCurrent(key: TranslationKey, params?: Params) {
  return translate(getLanguage(), key, params);
}

export function useTranslation() {
  const language = useLanguage();
  return {
    language,
    t: useCallback(
      (key: TranslationKey, params?: Params) =>
        translate(language, key, params),
      [language],
    ),
  };
}

export const LANGUAGE_LABELS = { vi: "Tiếng Việt", en: "English" } as const;
