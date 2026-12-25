/**
 * Hand decisions where the NCRB table is silent or wrong. Every entry names its evidence.
 * Anything added here shows up in the disagreements file for review.
 */
import type { ConverterRow } from '../../src/lib/converter/types';
import type { PairId } from './sources';

export interface ManualRow {
  readonly row: ConverterRow;
  readonly evidence: string;
}

export const MANUAL_ROWS: Partial<Record<PairId, readonly ManualRow[]>> = {
  'ipc-bns': [
    {
      row: {
        new: ['189(2)'], old: ['142'], s: 'c', src: 'capt',
        x: ['The NCRB table gives no row for IPC 142. It maps BNS 189(2) to IPC 143 only. The BPR&D-hosted table maps BNS 189(2) to IPC 142. The Gazette text of BNS 189(2) holds both the definition of a member of an unlawful assembly (IPC 142) and its punishment (IPC 143).'],
      },
      evidence: 'BPR&D/CAPT table row "189 (2) ... 142"; Gazette of India, BNS section 189(2).',
    },
    {
      row: {
        new: ['178'], old: ['232', '247', '249'], s: 'c', src: 'capt',
        x: ['The NCRB table gives no row for IPC 232, 247 and 249, the "Indian coin" versions of IPC 231, 246 and 248. The BPR&D-hosted table covers IPC 230 to 232 and 246 to 249 under BNS 178. The Gazette text of BNS 178 speaks of "any coin" and its Explanation (5) covers diminishing weight and altering composition or appearance.'],
      },
      evidence: 'BPR&D/CAPT table row 178 ("230 to 232, 246 to 249, 255, 489A"); Gazette of India, BNS section 178 and Explanation (5).',
    },
    {
      row: {
        new: ['5(Explanation)'], old: ['55A'], s: 'c', src: 'capt',
        x: ['The NCRB table gives no row for IPC 55A (meaning of "appropriate Government"). The BPR&D-hosted table maps it to the Explanation to BNS 5, which the Gazette text confirms.'],
      },
      evidence: 'BPR&D/CAPT table row "Explanation to section 5 ... 55A"; Gazette of India, BNS section 5, Explanation.',
    },
    {
      row: {
        new: ['103(2)'], old: [], s: 'n', src: 'capt',
        x: ['New sub-section: murder by a group of five or more persons acting in concert on the ground of race, caste or community, sex, place of birth, language or personal belief. The NCRB table shows BNS 103 as one row mapped to IPC 302 and does not list 103(2) as new. The BPR&D-hosted table and the Gazette text do.'],
      },
      evidence: 'BPR&D/CAPT table row "103(2) ... -"; Gazette of India, BNS section 103(2).',
    },
    {
      row: {
        new: ['117(3)'], old: [], s: 'n', src: 'capt',
        x: ['New sub-section: grievous hurt that causes permanent disability or a persistent vegetative state, punished with at least ten years. The NCRB table does not list it as new. The BPR&D-hosted table and the Gazette text do.'],
      },
      evidence: 'BPR&D/CAPT table row "117(3) ... -"; Gazette of India, BNS section 117(3).',
    },
    {
      row: {
        new: ['117(4)'], old: [], s: 'n', src: 'capt',
        x: ['New sub-section: grievous hurt by a group of five or more persons on the ground of race, caste or community, sex, place of birth, language or personal belief. The NCRB table does not list it as new. The BPR&D-hosted table and the Gazette text do.'],
      },
      evidence: 'BPR&D/CAPT table row "117(4) ... -"; Gazette of India, BNS section 117(4).',
    },
  ],
  'iea-bsa': [
    {
      row: {
        new: ['2(2)'], old: [], s: 'n', src: 'capt',
        x: ['New sub-section: words not defined in the Adhiniyam take the meaning given in the Information Technology Act, 2000, the BNSS and the BNS. The NCRB table folds BSA 2 into one row for IEA 3 and 4. The BPR&D-hosted table and the Gazette text show 2(2) as new.'],
      },
      evidence: 'BPR&D/CAPT table row "2(2) New"; Gazette of India, BSA section 2(2).',
    },
  ],
};

/** Notes added to rows the NCRB table prints, where another source says something different or a practical caveat applies. */
export const ROW_NOTES: Partial<Record<PairId, readonly { readonly match: { readonly side: 'old' | 'new'; readonly ref: string }; readonly note: string }[]>> = {
  'ipc-bns': [
    {
      match: { side: 'old', ref: '29A' },
      note: 'The NCRB table marks IPC 29A (electronic record) as deleted. The BPR&D-hosted table maps it to BNS 2(8) and 2(39). The Gazette text of BNS 2(8) says a document "includes electronic and digital record".',
    },
    {
      match: { side: 'new', ref: '2(39)' },
      note: 'The NCRB table calls BNS 2(39) a new sub-section. The BPR&D-hosted table says it rewrites IPC 29A.',
    },
    {
      match: { side: 'new', ref: '70(2)' },
      note: 'The NCRB table lists IPC 376DA and 376DB. The BPR&D-hosted table lists only 376DB.',
    },
    {
      match: { side: 'old', ref: '124A' },
      note: 'Sedition (IPC 124A) is omitted. See BNS 152, enacted as a new offence covering acts endangering the sovereignty, unity and integrity of India (not linked to IPC 124A in the official table).',
    },
    {
      match: { side: 'old', ref: '304A' },
      note: 'Warning: BNS 106(2) (hit-and-run causing death by rash and negligent driving and escaping, up to 10 years) is not yet in force under notification S.O. 850(E) dated 23 February 2024; only BNS 106(1) (up to 5 years) is currently in force.',
    },
    ...['1', '2', '3', '4', '5'].map((n) => ({
      match: { side: 'new' as const, ref: `178(${n})` },
      note: `BNS 178 has no sub-sections. "178(${n})" means clause (${n}) of the Explanation to BNS 178.`,
    })),
    {
      match: { side: 'old', ref: '309' },
      note: 'The general offence of attempting suicide (IPC 309) is omitted. BNS 226 is a new, narrower offence covering only an attempt to commit suicide to compel or restrain a public servant from discharging official duty.',
    },
  ],
  'crpc-bnss': [
    {
      match: { side: 'old', ref: '167' },
      note: 'BNSS 187(2) allows up to 15 days of police custody in the whole or in parts at any time during the initial 40 days (out of 60) or 60 days (out of 90) of detention, whereas courts read CrPC 167(2) as allowing police custody only in the first 15 days.',
    },
  ],
  'iea-bsa': [
    {
      match: { side: 'old', ref: '27' },
      note: 'IEA 27 (how much of information received from an accused in police custody may be proved) is enacted as the Proviso to BSA 23(2), rather than a standalone section.',
    },
  ],
};

/** New provisions that the commencement notification leaves out. */
export const NOT_IN_FORCE: Partial<Record<PairId, readonly string[]>> = {
  'ipc-bns': ['106(2)'],
};
