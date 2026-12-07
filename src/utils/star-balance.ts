interface StarBalanceFields {
  starBalance?: number;
  stars?: number;
  points?: number;
}

// Current API balance takes precedence, including a balance of zero.
export function getStarBalance(member?: StarBalanceFields | null): number {
  return member?.starBalance ?? member?.stars ?? member?.points ?? 0;
}
