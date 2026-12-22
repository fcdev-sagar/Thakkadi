import type { FilingInput, FilingPath } from '@/types/filing';
import type { LimitationParams } from './schemas';

/**
 * Where each date of a "what are you filing" path lives in the address.
 * suit:        fk article, f1 time starts, f2 found out (s.17), f3 acknowledgment (ss.18-19), f4 and f5 wrong court (s.14)
 * cheque:      f1 cheque date, f2 bank memo, f3 notice received
 * consumer:    fk order kind, f1 cause of action, f2 order date, f4 and f5 wrong court
 * written:     fk kind, f1 summons served, f2 suit filed (Karnataka)
 * arbitration: fk kind, f1 award or order date, f4 and f5 wrong court
 */

const opt = (v?: string) => (v ? v : undefined);

/** Rebuild the saved case from the address; null when the required answers are missing. */
export function filingInputFromParams(p: LimitationParams | null): FilingInput | null {
  if (!p?.fp || p.fp === 'judgment') return null;
  switch (p.fp) {
    case 'suit':
      if (!p.fk || !p.f1) return p.fk === 'partition' || p.fk === 'injunction' ? { path: 'suit', articleId: p.fk, startDate: '' } : null;
      return { path: 'suit', articleId: p.fk, startDate: p.f1, discoveryDate: opt(p.f2), acknowledgmentDate: opt(p.f3), wrongCourtFrom: opt(p.f4), wrongCourtTo: opt(p.f5) };
    case 'cheque':
      return p.f1 && p.f2 ? { path: 'cheque', chequeDate: p.f1, returnMemoDate: p.f2, noticeReceivedDate: opt(p.f3) } : null;
    case 'consumer': {
      if (!p.f1) return null;
      const kind = p.fk === 'district' || p.fk === 'state' || p.fk === 'national' ? p.fk : undefined;
      return { path: 'consumer', causeDate: p.f1, orderDate: kind ? opt(p.f2) : undefined, orderKind: kind, wrongCourtFrom: opt(p.f4), wrongCourtTo: opt(p.f5) };
    }
    case 'written':
      if (!p.fk || !p.f1 || !['ordinary', 'commercial', 'karnataka', 'drt', 'consumer'].includes(p.fk)) return null;
      if (p.fk === 'karnataka') return p.f2 ? { path: 'written', kind: 'karnataka', serviceDate: p.f1, suitFiledDate: p.f2 } : null;
      return { path: 'written', kind: p.fk as 'ordinary', serviceDate: p.f1 };
    case 'arbitration':
      return p.fk && p.f1 && ['s34', 's37_commercial', 's37_high_court', 's37_other_court', 's37_within_high_court'].includes(p.fk)
        ? { path: 'arbitration', kind: p.fk as 's34', startDate: p.f1, wrongCourtFrom: opt(p.f4), wrongCourtTo: opt(p.f5) }
        : null;
  }
}

export function paramsFromFilingInput(input: FilingInput): Record<string, string | undefined> {
  const base = { ...CLEARED_FILING_PARAMS, fp: input.path };
  switch (input.path) {
    case 'suit': return { ...base, fk: input.articleId, f1: input.startDate, f2: input.discoveryDate, f3: input.acknowledgmentDate, f4: input.wrongCourtFrom, f5: input.wrongCourtTo };
    case 'cheque': return { ...base, f1: input.chequeDate, f2: input.returnMemoDate, f3: input.noticeReceivedDate };
    case 'consumer': return { ...base, fk: input.orderKind, f1: input.causeDate, f2: input.orderDate, f4: input.wrongCourtFrom, f5: input.wrongCourtTo };
    case 'written': return { ...base, fk: input.kind, f1: input.serviceDate, f2: input.kind === 'karnataka' ? input.suitFiledDate : undefined };
    case 'arbitration': return { ...base, fk: input.kind, f1: input.startDate, f4: input.wrongCourtFrom, f5: input.wrongCourtTo };
  }
}

/** The address with every path field removed. The after-judgment fields are cleared by CLEARED_LIMITATION_PARAMS. */
export const CLEARED_FILING_PARAMS: Record<string, undefined> = {
  fp: undefined, fk: undefined, f1: undefined, f2: undefined, f3: undefined, f4: undefined, f5: undefined,
};

/** Link for an answer page: the calculator opened on a path, with a kind chosen. */
export function filingPresetHref(path: FilingPath, kind?: string): string {
  const query = new URLSearchParams({ fp: path });
  if (kind) query.set('fk', kind);
  return `/limitation-calculator?${query.toString()}`;
}
