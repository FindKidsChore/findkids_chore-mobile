import { translate } from "./useTranslation";
import type { Language } from "./locale";

const labels = {
  "Bất cứ lúc nào": "chores.anytimeLabel",
  "Buổi sáng": "chores.morningLabel",
  "Buổi chiều": "chores.afternoonLabel",
  "Buổi tối": "chores.eveningLabel",
  "Mỗi ngày": "chores.everyDay",
  "Một lần": "chores.once",
  "Ngày cụ thể": "chores.customDays",
  "Vào những ngày cụ thể": "chores.onSpecificDays",
} as const;

export function choreOptionLabel(language: Language, value: string) {
  if (!Object.hasOwn(labels, value)) return value;
  return translate(language, labels[value as keyof typeof labels]);
}
