import assert from "node:assert/strict";
import test from "node:test";
import { proofOutcome } from "../src/utils/proof-outcome.ts";

test("only valid first/second verdicts invite a new photo", () => {
  for (const count of [1, 2]) {
    const result = proofOutcome({
      status: "PENDING",
      aiAttemptCount: count,
      aiFeedback: "Trải chăn nhé.",
    });
    assert.equal(result.kind, "retake");
    assert.match(result.message, new RegExp(`Còn ${3 - count} lần`));
  }
});
test("technical failures keep the existing photo and do not announce success", () => {
  assert.equal(
    proofOutcome({
      status: "PENDING",
      aiAttemptCount: 2,
      aiRoute: "UNAVAILABLE",
    }).kind,
    "retry",
  );
  assert.equal(proofOutcome({ status: "UNKNOWN" }).kind, "retry");
});
test("only backend terminal status ends the review flow", () => {
  assert.equal(
    proofOutcome({ status: "WAITING_APPROVAL", aiAttemptCount: 3 }).kind,
    "parent",
  );
  assert.equal(
    proofOutcome({ status: "APPROVED", aiAttemptCount: 3 }).kind,
    "approved",
  );
});
