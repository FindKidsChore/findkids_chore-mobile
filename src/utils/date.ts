import { translate } from "../i18n/useTranslation";
import type { Language } from "../i18n/locale";

export function formatMessageDate(
  isoString: string,
  language: Language,
): string {
  if (!isoString) return "";

  const date = new Date(isoString);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return date.toLocaleTimeString(language, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (isYesterday) {
    return translate(language, "common.yesterday");
  } else {
    // Other days: DD/MM
    return date.toLocaleDateString(language, {
      day: "2-digit",
      month: "2-digit",
    });
  }
}
