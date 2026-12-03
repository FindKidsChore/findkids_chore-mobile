import { translateCurrent } from "../i18n/useTranslation";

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
      message: `${proof.aiFeedback || translateCurrent("chores.proofTryAgain")}\n${translateCurrent("chores.aiRemaining", { count: 3 - proof.aiAttemptCount })}`,
    } as const;
  }
  return {
    kind: "retry",
    message: translateCurrent(
      proof.aiRoute === "UNAVAILABLE"
        ? "chores.aiUnavailable"
        : "chores.proofUnavailable",
    ),
  } as const;
}
