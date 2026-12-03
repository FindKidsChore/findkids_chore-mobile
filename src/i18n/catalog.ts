import en from "./catalog/en.json";
import vi from "./catalog/vi.json";
import type { Language } from "./locale";

const catalog: Record<Language, Record<string, string>> = { vi, en };

export function catalogTitle(
  language: Language,
  id: string | null | undefined,
  fallback: string,
) {
  return id && Object.hasOwn(catalog[language], id)
    ? catalog[language][id]
    : fallback;
}

export function assignedChoreTitle(
  language: Language,
  task: { title: string; catalogTemplateId?: string | null },
) {
  const id = task.catalogTemplateId;
  // A manually edited title remains as entered.
  if (!id || catalogTitle("vi", id, "") !== task.title) return task.title;
  return catalogTitle(language, id, task.title);
}
