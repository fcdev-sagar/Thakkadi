import type { PlaceType, StampDutyInput } from '@/types/stamp-duty';
import type { StampDutyParams } from '@/lib/url-params/schemas';

const flag = (v: '1' | '0' | undefined): boolean | undefined => (v === undefined ? undefined : v === '1');
const num = (v: string | undefined): number | undefined => (v ? Number(v) : undefined);
const bit = (v: boolean | undefined): '1' | '0' | undefined => (v === undefined ? undefined : v ? '1' : '0');

// Links made before the 2026-12 rebuild used bbmp, bmrda, municipal and rural.
const PLACES: Record<NonNullable<StampDutyParams['loc']>, PlaceType> = {
  city: 'city', town: 'town', village: 'village',
  bbmp: 'city', bmrda: 'town', municipal: 'town', rural: 'village',
};

export function inputFromParams(p: StampDutyParams): StampDutyInput {
  return {
    instrumentId: p.i ?? '',
    propertyValue: num(p.pv),
    place: p.loc ? PLACES[p.loc] : undefined,
    // Links made before the questions started unanswered never stored a "no": a missing answer means no.
    inBmrda: p.loc === 'bmrda' ? true : flag(p.bm) ?? false,
    inUda: flag(p.ud) ?? false,
    isFamilyRelation: flag(p.fam),
    isFirstSaleFlat: flag(p.fs) ?? false,
    leaseTermYears: num(p.ly),
    leaseUse: p.lu,
    annualRent: num(p.ra),
    premium: num(p.pr),
    isPerpetual: flag(p.pp),
    attorneys: p.at ?? 'up_to_5',
    shareCount: num(p.sh),
  };
}

export function paramsFromInput(input: StampDutyInput): Record<string, string | undefined> {
  return {
    pv: input.propertyValue?.toString(),
    loc: input.place,
    bm: bit(input.inBmrda),
    ud: bit(input.inUda),
    fam: bit(input.isFamilyRelation),
    fs: bit(input.isFirstSaleFlat),
    ly: input.leaseTermYears?.toString(),
    lu: input.leaseUse,
    ra: input.annualRent?.toString(),
    pr: input.premium?.toString(),
    pp: bit(input.isPerpetual),
    at: input.attorneys,
    sh: input.shareCount?.toString(),
  };
}

export const CLEARED_PARAMS: Record<string, undefined> = {
  c: undefined, i: undefined, pv: undefined, loc: undefined, bm: undefined, ud: undefined, fam: undefined,
  fs: undefined, ly: undefined, lu: undefined, ra: undefined, pr: undefined, pp: undefined, at: undefined,
  sh: undefined, scst: undefined, fp: undefined,
};
