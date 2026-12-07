import assert from "node:assert/strict";
import test from "node:test";
import { mergeChatMessage } from "../src/utils/chat-pages.ts";

test("late socket event preserves order, page cursors and receipts", () => {
  const row = (n) => ({
    messageId: String(n),
    createdAt: new Date(n).toISOString(),
  });
  const cache = {
    pages: [
      { messages: [row(10), row(9)], lastKey: "cursor" },
      { messages: [row(7), row(5)], readReceipts: { k: "5" } },
    ],
    pageParams: [null, "cursor"],
  };
  const result = mergeChatMessage(cache, row(6));
  assert.equal(result.pages[0], cache.pages[0]);
  assert.equal(result.pageParams, cache.pageParams);
  assert.deepEqual(
    result.pages[1].messages.map((m) => m.messageId),
    ["7", "6", "5"],
  );
  assert.equal(result.pages[1].readReceipts, cache.pages[1].readReceipts);
  assert.equal(mergeChatMessage(result, row(6)), result);
});

test("HTTP confirmation after socket echo removes only its own optimistic row", () => {
  const row = (messageId) => ({ messageId, createdAt: "2026-11-20T12:00:00Z" });
  const result = mergeChatMessage(
    { pages: [[row("temp-a"), row("temp-b"), row("saved")]] },
    row("saved"),
    "temp-a",
  );
  assert.deepEqual(
    result.pages[0].map((m) => m.messageId),
    ["temp-b", "saved"],
  );
});
