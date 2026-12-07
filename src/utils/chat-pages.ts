type Row = { messageId: string; createdAt: string };
type Page = { messages: Row[]; lastKey?: string | null };
type Cache = { pages: (Page | Row[])[] };
const rows = (page: Page | Row[]) =>
  Array.isArray(page) ? page : page.messages;
const update = (page: Page | Row[], next: Row[]) =>
  Array.isArray(page) ? next : { ...page, messages: next };
const compare = (a: Row, b: Row) =>
  b.createdAt.localeCompare(a.createdAt) ||
  b.messageId.localeCompare(a.messageId);

// Preserve cursors, pageParams, read receipts and unrelated optimistic sends.
export function mergeChatMessage<T extends Cache>(
  cache: T | undefined,
  row?: Row,
  temporaryId?: string,
): T | undefined {
  if (!cache?.pages.length) return cache;
  let changed = false;
  let present = false;
  const pages = cache.pages.map((page) => {
    const list = rows(page);
    if (row && list.some((item) => item.messageId === row.messageId))
      present = true;
    if (!temporaryId || !list.some((item) => item.messageId === temporaryId))
      return page;
    changed = true;
    return update(
      page,
      list.filter((item) => item.messageId !== temporaryId),
    );
  });
  if (row && !present) {
    let index = pages.findIndex((page) => {
      const last = rows(page).at(-1);
      return !last || compare(row, last) <= 0;
    });
    if (index < 0) index = pages.length - 1;
    pages[index] = update(
      pages[index],
      [...rows(pages[index]), row].sort(compare),
    );
    changed = true;
  }
  return changed ? { ...cache, pages } : cache;
}
