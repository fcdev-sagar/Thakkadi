import type { FixedFeeTier } from '@/types/court-fee';
import { formatAmount } from '@/lib/court-fee/utils/format-currency';

/**
 * Look up a fixed/tiered fee from a table.
 */
export function lookupFixedTieredFee(
  value: number,
  tiers: readonly FixedFeeTier[],
  source = 'fee table',
): { fee: number; tierDescription: string } {
  const roundedValue = Math.round(value);

  for (const tier of tiers) {
    const inRange =
      roundedValue >= tier.min &&
      (tier.max === null || roundedValue <= tier.max);

    if (inRange) {
      return { fee: tier.fee, tierDescription: `Fixed fee of Rs.\u00a0${formatAmount(tier.fee)} (${source})` };
    }
  }

  const lastTier = tiers[tiers.length - 1];
  return {
    fee: lastTier.fee,
    tierDescription: `Fixed fee of Rs.\u00a0${formatAmount(lastTier.fee)} (${source})`,
  };
}
