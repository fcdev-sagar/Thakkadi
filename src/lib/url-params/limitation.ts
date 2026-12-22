import type { CaseInput } from '@/types/limitation';
import type { LimitationParams } from './schemas';

/** Rebuild the saved case from the address; null when the link lacks the four required answers. */
export function caseInputFromParams(p: LimitationParams | null): CaseInput | null {
  if (!p?.ct || !p.cl || !p.jt || !p.jd) return null;
  return {
    caseType: p.ct,
    courtLevel: p.cl,
    judgmentType: p.jt,
    judgmentDate: p.jd,
    certifiedCopy: p.ca || p.cr || p.cb ? { appliedDate: p.ca, readyDate: p.cb, receivedDate: p.cr } : undefined,
    certificateDate: p.cd,
  };
}

export function paramsFromCaseInput(input: CaseInput): Record<string, string | undefined> {
  return {
    ct: input.caseType,
    cl: input.courtLevel,
    jt: input.judgmentType,
    jd: input.judgmentDate,
    ca: input.certifiedCopy?.appliedDate,
    cb: input.certifiedCopy?.readyDate,
    cr: input.certifiedCopy?.receivedDate,
    cd: input.certificateDate,
  };
}

export const CLEARED_LIMITATION_PARAMS: Record<string, undefined> = {
  ct: undefined, cl: undefined, jt: undefined, jd: undefined, ca: undefined, cb: undefined, cr: undefined, cd: undefined,
};
