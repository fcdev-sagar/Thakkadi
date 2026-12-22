import type { AddOnRule, InstrumentDefinition, PlaceType, StampDutyInput } from '@/types/stamp-duty';
import { FAMILY_DUTY } from '../constants/rates';

export function isFamilyDeal(instrument: InstrumentDefinition, input: StampDutyInput): boolean {
  return instrument.familyKind !== undefined && input.isFamilyRelation === true;
}

export function addOnApplies(rule: AddOnRule, input: StampDutyInput): boolean {
  if (rule === 'yes') return true;
  if (rule === 'if_perpetual') return input.isPerpetual === true;
  return false;
}

export interface PlaceQuestions {
  readonly place: boolean;  // Greater Bengaluru / town / village
  readonly bmrda: boolean;  // inside the Bengaluru Metropolitan Region (family duty only)
  readonly uda: boolean;    // inside an Urban Development Authority area (partition only)
}

/** Which place questions change the result for this instrument and these answers. */
export function placeQuestions(instrument: InstrumentDefinition, input: StampDutyInput): PlaceQuestions {
  const usesSurcharge = addOnApplies(instrument.surcharge, input);
  const usesFamilyTier = isFamilyDeal(instrument, input) && instrument.familyKind !== 'poa';
  const usesPartitionTier =
    instrument.dutyMethod === 'per_share' &&
    instrument.perShare !== undefined &&
    instrument.perShare.urban !== instrument.perShare.other;

  const place = usesSurcharge || usesFamilyTier || usesPartitionTier;
  const notCity = input.place === 'town' || input.place === 'village';
  return {
    place,
    bmrda: usesFamilyTier && notCity,
    uda: usesPartitionTier && input.place === 'village',
  };
}

/** Family fixed duty: 5,000 in BMRDA, Greater Bengaluru or a city corporation; 3,000 in a municipal council or town panchayat; 1,000 elsewhere. */
export function familyFixedDuty(place: PlaceType, inBmrda: boolean): number {
  if (place === 'city' || inBmrda) return FAMILY_DUTY.highest;
  if (place === 'town') return FAMILY_DUTY.middle;
  return FAMILY_DUTY.other;
}

/** Partition tier: corporation, urban development authority, municipal council or town panchayat is the higher one. */
export function isUrbanPartition(place: PlaceType, inUda: boolean): boolean {
  return place !== 'village' || inUda;
}
