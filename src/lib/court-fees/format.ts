/** Rupee text for the state calculators. Indian digit grouping, paise only when present. */

export function formatMoney(amount: number): string {
  const hasPaise = Math.abs(amount - Math.round(amount)) > 1e-9;
  const text = amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `Rs. ${text}`;
}

/** A fee. Whole rupees stay plain; fees with paise always show two decimals. */
export function formatFee(amount: number): string {
  return formatMoney(amount);
}

export function formatFeeFixed(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
