/** The backend owns the attempt counter, terminal state and star award. */
export function proofOutcome(proof: {
  status: string;
  aiRoute?: string | null;
  aiAttemptCount?: number;
  aiFeedback?: string | null;
}) {
  if (proof.status === "APPROVED") return { kind: "approved" } as const;
  if (proof.status === "WAITING_APPROVAL") return { kind: "parent" } as const;
  if (
    proof.aiRoute !== "UNAVAILABLE" &&
    proof.status === "PENDING" &&
    (proof.aiAttemptCount === 1 || proof.aiAttemptCount === 2)
  ) {
    return {
      kind: "retake",
      message: `${proof.aiFeedback || "Bé xem lại việc vừa làm nhé."}\nCòn ${3 - proof.aiAttemptCount} lần đánh giá.`,
    } as const;
  }
  return {
    kind: "retry",
    message:
      (proof.aiRoute === "UNAVAILABLE" && proof.aiFeedback) ||
      "Chưa có kết quả mới. Con thử lại hoặc gửi phụ huynh nhé.",
  } as const;
}
