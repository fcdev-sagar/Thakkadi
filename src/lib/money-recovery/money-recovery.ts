import { calculateCourtFee } from '@/lib/court-fee/fee-engine/calculator';
import { courtForValue, type CourtAnswer, type CourtPlace } from '@/data/karnataka-courts';

/**
 * Money recovery in Karnataka: the claim, the court fee on it, the court, and the time limit.
 * Interest is simple interest on what the user says they will claim. The court decides interest.
 */

const MAX_CLAIM = 1_000_00_00_000;

export interface MoneyRecoveryInput {
  readonly principal: number;
  /** Per year, in percent. */
  readonly ratePercent: number;
  readonly years: number;
  readonly months: number;
  readonly place: CourtPlace;
  readonly commercial: boolean;
}

export interface MoneyRecoveryResult {
  readonly principal: number;
  readonly interest: number;
  readonly totalClaim: number;
  readonly courtFee: number;
  readonly courtFeeSection: string;
  readonly court: CourtAnswer;
}

export function simpleInterest(principal: number, ratePercent: number, totalMonths: number): number {
  return Math.round((principal * ratePercent * totalMonths) / 1200);
}

export function validateMoneyRecovery(input: MoneyRecoveryInput): string | null {
  if (!Number.isFinite(input.principal) || input.principal <= 0) return 'Enter the amount owed.';
  if (input.principal > MAX_CLAIM) return 'The amount cannot be more than Rs 1,000 crore.';
  if (!Number.isFinite(input.ratePercent) || input.ratePercent < 0 || input.ratePercent > 100) return 'Enter a yearly interest rate from 0 to 100.';
  if (!Number.isInteger(input.years) || !Number.isInteger(input.months) || input.years < 0 || input.months < 0 || input.months > 11) {
    return 'Enter years and months as whole numbers. Months go from 0 to 11.';
  }
  if (input.years > 50) return 'The period cannot be more than 50 years.';
  return null;
}

export function calculateMoneyRecovery(input: MoneyRecoveryInput): MoneyRecoveryResult {
  const error = validateMoneyRecovery(input);
  if (error) throw new RangeError(error);
  const interest = simpleInterest(input.principal, input.ratePercent, input.years * 12 + input.months);
  const totalClaim = input.principal + interest;
  if (totalClaim > MAX_CLAIM) throw new RangeError('The total claim cannot be more than Rs 1,000 crore.');
  const fee = calculateCourtFee({ suitTypeId: 'money_suit', values: { amount: totalClaim } });
  return {
    principal: input.principal,
    interest,
    totalClaim,
    courtFee: fee.fee,
    courtFeeSection: fee.section,
    court: courtForValue(totalClaim, input.place, { commercial: input.commercial, smallCausesApplies: true }),
  };
}

export interface MoneyTimeLimit {
  readonly claim: string;
  readonly article: string;
  readonly time: string;
  readonly starts: string;
}

/** Limitation Act 1963, First Division of the Schedule. Official text read. */
export const MONEY_TIME_LIMITS: readonly MoneyTimeLimit[] = [
  { claim: 'Money lent', article: 'Article 19', time: '3 years', starts: 'When the loan is made' },
  { claim: 'Money lent by cheque', article: 'Article 20', time: '3 years', starts: 'When the cheque is paid' },
  { claim: 'Money lent, payable on demand', article: 'Article 21', time: '3 years', starts: 'When the loan is made' },
  { claim: 'Price of goods sold, no credit period', article: 'Article 14', time: '3 years', starts: 'When the goods are delivered' },
  { claim: 'Price of goods sold on a fixed credit period', article: 'Article 15', time: '3 years', starts: 'When the credit period ends' },
  { claim: 'Price of work done, no payment date fixed', article: 'Article 18', time: '3 years', starts: 'When the work is done' },
  { claim: 'Deposit repayable on demand, including a bank balance', article: 'Article 22', time: '3 years', starts: 'When the demand is made' },
  { claim: 'Promissory note payable on demand', article: 'Article 35', time: '3 years', starts: 'On the date of the note, if no writing postpones the right to sue' },
  { claim: 'Money secured by a mortgage or charge on immovable property', article: 'Article 62', time: '12 years', starts: 'When the money becomes due' },
  { claim: 'Any other money claim with no article of its own', article: 'Article 113', time: '3 years', starts: 'When the right to sue arises' },
];
