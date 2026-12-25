import { wholeRupeesUp } from '@/lib/court-fee/utils/whole-rupees';
const LOWER_LIMIT = 1_000;
const UPPER_LIMIT = 3_00_000;
const UPPER_PART_CAP = 30_000;

/** Shown whenever the part above Rs 3 lakh is charged, because the Act's wording can be read two ways. */
export const PROBATE_CAP_NOTE =
  'Read literally, the Rs.\u00a030,000 limit applies only to the 5% charged on the part above Rs.\u00a03\u00a0lakh. Some read it as a cap on the whole fee.';

/** "Rs. 8,970" with a non-breaking space so an amount never splits across lines. */
export const rs = (amount: number) => `Rs.\u00a0${amount.toLocaleString('en-IN')}`;

/**
 * Compute the probate / letters of administration fee.
 * Schedule I, Article 6 - Karnataka Court Fees & Suits Valuation Act, 1958
 * (as substituted by Act 12 of 2000):
 *   (a) 3% on the part above Rs. 1,000 up to Rs. 3 lakh;
 *   (b) on the part above Rs. 3 lakh, 5% or Rs. 30,000, whichever is less.
 */
export function computeProbateFee(value: number): { fee: number; tierDescription: string } {
  const roundedValue = Math.round(value);

  if (roundedValue <= LOWER_LIMIT) {
    return { fee: 0, tierDescription: `Up to ${rs(1_000)}: no fee.` };
  }

  const lowerPart = wholeRupeesUp((Math.min(roundedValue, UPPER_LIMIT) - LOWER_LIMIT) * 0.03);
  if (roundedValue <= UPPER_LIMIT) {
    return {
      fee: lowerPart,
      tierDescription: `3% on the part from ${rs(1_000)} to ${rs(roundedValue)} comes to ${rs(lowerPart)}.`,
    };
  }

  const fivePercent = wholeRupeesUp((roundedValue - UPPER_LIMIT) * 0.05);
  const upperPart = Math.min(fivePercent, UPPER_PART_CAP);
  const fee = lowerPart + upperPart;
  return {
    fee,
    tierDescription:
      `3% on the part from ${rs(1_000)} to ${rs(3_00_000)} comes to ${rs(lowerPart)}. ` +
      `5% on the part above ${rs(3_00_000)} comes to ${rs(fivePercent)}; limited to ${rs(30_000)}, that is ${rs(upperPart)}. ` +
      `Total: ${rs(fee)}.`,
  };
}

/** Schedule II, Article 11(l): the application has its own fee, separate from this one. */
export const PROBATE_APPLICATION_NOTE =
  'The application itself also pays a small fixed fee under Schedule II, Article 11(l).';

/** Proviso to Article 11(l): a contested probate or letters application. */
export const PROBATE_CONTEST_NOTE =
  'If a caveat is filed and the case is registered as a suit, half the Schedule I, Article 1 fee on the market value of the estate is charged, less the fee already paid on the application.';

export function probateFeeNeedsCapNote(value: number): boolean {
  return Math.round(value) > UPPER_LIMIT;
}
