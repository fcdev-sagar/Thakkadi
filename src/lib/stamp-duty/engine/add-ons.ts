import type { PlaceType } from '@/types/stamp-duty';
import { CESS_PERCENT, SURCHARGE_PERCENT } from '../constants/rates';

const MORTGAGE_SURCHARGE_EXEMPT_IDS: readonly string[] = [
  'mortgage_with_possession',
  'mortgage_without_possession',
];

/**
 * KM Act 1964 s. 99(1) Proviso exempts municipal mortgages where the amount secured does not exceed Rs 2,500;
 * KPR Act 1993 s. 205(1) First Proviso exempts Gram Panchayat mortgages where the amount secured does not exceed Rs 2,000.
 */
export function isSmallMortgageSurchargeExempt(
  instrumentId: string,
  place: PlaceType,
  amountSecured: number,
): boolean {
  if (!MORTGAGE_SURCHARGE_EXEMPT_IDS.includes(instrumentId)) return false;
  if (place === 'town' && amountSecured <= 2_500) return true;
  if (place === 'village' && amountSecured <= 2_000) return true;
  return false;
}

/** Additional duty (cess), section 3B: 10% of the duty. */
export const computeCess = (duty: number) => Math.ceil((duty * CESS_PERCENT) / 100);

/** Surcharge: 2% of the duty in urban areas, 3% in rural (taluk panchayat) areas, subject to small-mortgage provisos. */
export const computeSurcharge = (
  duty: number,
  place: PlaceType,
  options?: { readonly instrumentId?: string; readonly amountSecured?: number },
): number => {
  if (
    options?.instrumentId &&
    options.amountSecured !== undefined &&
    isSmallMortgageSurchargeExempt(options.instrumentId, place, options.amountSecured)
  ) {
    return 0;
  }
  return Math.ceil((duty * SURCHARGE_PERCENT[place]) / 100);
};
