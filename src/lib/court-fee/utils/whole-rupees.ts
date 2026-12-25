/**
 * Rounds up to whole rupees.
 * Binary fractions make 7% of 1,75,000 come out as 12250.000000000002, so drop that noise first or it rounds up to 12,251.
 */
export function wholeRupeesUp(amount: number): number {
  return Math.ceil(Number(amount.toFixed(4)));
}
