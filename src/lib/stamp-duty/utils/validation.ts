import { z } from 'zod';
import type { InstrumentDefinition } from '@/types/stamp-duty';
import { isFamilyDeal, placeQuestions } from '../engine/place';

// Max ~Rs 9,999 crore - well within Number.MAX_SAFE_INTEGER
const MAX_VALUE = 99_99_99_99_999;
const money = z.number({ error: 'Enter a valid amount' }).nonnegative('Value cannot be negative').max(MAX_VALUE, 'Value exceeds maximum limit').optional();

const baseInputSchema = z.object({
  instrumentId: z.string().min(1, 'Instrument is required'),
  propertyValue: money,
  place: z.enum(['city', 'town', 'village']).optional(),
  inBmrda: z.boolean().optional(),
  inUda: z.boolean().optional(),
  isFamilyRelation: z.boolean().optional(),
  isFirstSaleFlat: z.boolean().optional(),
  leaseTermYears: z.number({ error: 'Enter the lease term in years' }).positive('Lease term must be greater than zero').max(999, 'Lease term cannot be more than 999 years').optional(),
  leaseUse: z.enum(['residential', 'commercial']).optional(),
  annualRent: money,
  premium: money,
  isPerpetual: z.boolean().optional(),
  attorneys: z.enum(['up_to_5', 'six_to_ten']).optional(),
  shareCount: z.number({ error: 'Enter the number of shares' }).int('Enter a whole number of shares').positive('Number of shares must be at least 1').max(100, 'Number of shares cannot be more than 100').optional(),
});

/**
 * Validate stamp duty input against instrument requirements.
 * Returns { success: true, data } or { success: false, error }.
 */
export function validateStampDutyInput(
  input: unknown,
  instrument: InstrumentDefinition,
): { success: true; data: z.infer<typeof baseInputSchema> } | { success: false; error: string; field: string } {
  const parsed = baseInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input', field: String(parsed.error.issues[0]?.path[0] ?? '') };
  }
  const data = parsed.data;

  if (instrument.familyKind && data.isFamilyRelation === undefined) {
    return { success: false, error: 'Please say whether this is between family members', field: 'family-yes' };
  }

  if (instrument.asksFirstSaleFlat && data.isFirstSaleFlat === undefined) {
    return { success: false, error: 'Please say whether this is the first sale of a new flat or apartment from the builder', field: 'firstSale-yes' };
  }

  const valueRequired = instrument.requiresValue && !isFamilyDeal(instrument, { instrumentId: data.instrumentId, isFamilyRelation: data.isFamilyRelation });
  if (valueRequired && (!data.propertyValue || data.propertyValue <= 0)) {
    return { success: false, error: 'Value must be greater than zero', field: 'propertyValue' };
  }

  if (instrument.asksPerpetual && data.isPerpetual === undefined) {
    return { success: false, error: 'Please say whether the lease is in perpetuity', field: 'perpetual-yes' };
  }

  if (instrument.requiresLeaseAmounts && !(data.annualRent && data.annualRent > 0) && !(data.premium && data.premium > 0) && !instrument.requiresValue) {
    return { success: false, error: 'Lease rent or premium must be greater than zero', field: 'annualRent' };
  }

  if (instrument.requiresLeaseTerm) {
    if (!data.leaseTermYears || data.leaseTermYears <= 0) {
      return { success: false, error: 'Lease term (in years) is required', field: 'leaseTermYears' };
    }
    if (data.leaseTermYears > 30) {
      return { success: false, error: 'For a lease above 30 years, choose "Lease (above 30 years or perpetual)"', field: 'leaseTermYears' };
    }
    if (data.leaseTermYears <= 1 && !data.leaseUse) {
      return { success: false, error: 'Please say whether the leased property is residential or commercial', field: 'leaseUse-residential' };
    }
  }

  if (instrument.asksAttorneys && data.attorneys === undefined) {
    return { success: false, error: 'Please say how many people are given the power', field: 'attorneys-up_to_5' };
  }

  if (instrument.requiresShareCount && (!data.shareCount || data.shareCount < 1)) {
    return { success: false, error: 'Number of shares must be at least 1', field: 'shareCount' };
  }

  if (placeQuestions(instrument, data).place && !data.place) {
    return { success: false, error: 'Please select where the property is', field: 'place-city' };
  }

  const questions = placeQuestions(instrument, data);
  if (questions.bmrda && data.inBmrda === undefined) {
    return { success: false, error: 'Please say whether the property is inside the Bengaluru Metropolitan Region (BMRDA)', field: 'bmrda-yes' };
  }
  if (questions.uda && data.inUda === undefined) {
    return { success: false, error: 'Please say whether the property is inside an Urban Development Authority (UDA) area', field: 'uda-yes' };
  }

  return { success: true, data };
}

