/** "Rs 1,00,000" with a non-breaking space so an amount never splits across lines. */
export const rs = (amount: number) => `Rs ${Math.round(amount).toLocaleString('en-IN')}`;
