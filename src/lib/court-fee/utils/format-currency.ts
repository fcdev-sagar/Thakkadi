/**
 * Format a number as Indian currency: Rs. 1,00,000 (lakh system)
 */
export function formatIndianCurrency(amount: number): string {
  return `Rs. ${formatAmount(amount)}`;
}

/** Whole rupees as "1,00,000"; an amount with paise as "6.25" or "12.50". */
export function formatAmount(amount: number): string {
  if (Number.isInteger(amount)) return amount.toLocaleString('en-IN');
  const paise = Math.round(amount * 100);
  if (paise % 100 === 0) return (paise / 100).toLocaleString('en-IN');
  return (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Format a number in Indian word form: "1 lakh", "5 crore", etc.
 * Callers show it only from 1 lakh up; below that it returns the plain number.
 */
export function formatInWords(amount: number): string {
  const rounded = Math.round(amount);

  if (rounded >= 1_00_00_000) {
    const crore = rounded / 1_00_00_000;
    return crore % 1 === 0
      ? `${crore} crore`
      : `${crore.toFixed(2)} crore`;
  }

  if (rounded >= 1_00_000) {
    const lakh = rounded / 1_00_000;
    return lakh % 1 === 0
      ? `${lakh} lakh`
      : `${lakh.toFixed(2)} lakh`;
  }

  return rounded.toLocaleString('en-IN');
}

/**
 * Parse an Indian-formatted currency string back to a number.
 */
export function parseCurrencyInput(input: string): number | null {
  const cleaned = input
    .replace(/^\s*(?:Rs\.?|INR|₹)\s*/i, '')
    .replace(/[,\s]/g, '')
    .trim();
  if (!cleaned || !/^-?\d+(?:\.\d+)?$/.test(cleaned)) {
    return null;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}
