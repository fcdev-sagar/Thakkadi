/**
 * What each calculator was checked against, and when.
 * Only move `checkedOn` when a person has re-read the official source.
 */

export type ToolId = 'court-fee' | 'limitation' | 'stamp-duty' | 'ipc-bns' | 'crpc-bnss' | 'iea-bsa';

export interface OfficialSource {
  readonly label: string;
  readonly url: string;
}

export interface RuleChange {
  readonly date: string; // ISO date the change took effect
  readonly text: string;
}

export interface VerificationRecord {
  readonly checkedOn: string; // ISO date
  readonly checkedBy?: string; // a named person who re-read the source; omit unless true
  readonly scope: string;
  readonly sources: readonly OfficialSource[];
  readonly changes: readonly RuleChange[];
}

export const VERIFICATION: Record<ToolId, VerificationRecord> = {
  'court-fee': {
    checkedOn: '2026-12-10',
    scope: 'All suit types, fixed fees, probate fees and refunds',
    sources: [
      {
        label: 'Karnataka Court Fees and Suits Valuation Act, 1958 (consolidated copy, Karnataka Law Department)',
        url: 'https://dpal.karnataka.gov.in/storage/pdf-files/16%20of%201958%20(E).pdf',
      },
    ],
    changes: [
      { date: '2020-07-31', text: 'Refund on settlement through mediation, Lok Adalat and other ADR is 100% of the court fee (Karnataka Act 37 of 2020, section 66).' },
    ],
  },
  limitation: {
    checkedOn: '2026-12-10',
    scope: 'Appeal, revision, review and execution time limits',
    sources: [
      {
        label: 'Limitation Act, 1963 (official India Code copy)',
        url: 'https://thakkadi.in/laws/limitation-act-1963',
      },
      {
        label: 'Supreme Court Rules, 2013',
        url: 'https://thakkadi.in/laws/sc-rules-2013',
      },
    ],
    changes: [
      { date: '2024-06-19', text: 'In Karnataka every appeal from a Senior Civil Judge goes to the District Court within 30 days (Karnataka Act 33 of 2024).' },
    ],
  },
  'stamp-duty': {
    checkedOn: '2026-12-10',
    scope: 'Stamp duty, additional duty (cess), surcharge and the 2% registration fee',
    sources: [
      {
        label: 'Karnataka Stamp Act, 1957 (DPAL consolidated up to Act 30 of 2025)',
        url: 'https://dpal.karnataka.gov.in/uploads/media_to_upload1795258890.pdf',
      },
      {
        label: 'Registration fee notification RD/46/MNMU/2025 (Stamps and Registration Department)',
        url: 'https://igr.karnataka.gov.in/storage/pdf-files/RegistrationFee.pdf',
      },
    ],
    changes: [
      { date: '2025-08-31', text: 'Registration fee raised from 1% to 2% of the value (notification RD/46/MNMU/2025).' },
      { date: '2024-02-03', text: 'Fixed duties and the 0.5% rates raised by the Karnataka Stamp (Amendment) Act 2023 (Act 04 of 2024).' },
      { date: '2021-10-05', text: 'First sale of a flat worth Rs 35 lakh to Rs 45 lakh brought under the 3% rate (Act 26 of 2021).' },
      { date: '2020-11-19', text: 'First sale of a flat worth up to Rs 20 lakh at 2%, and above that at 3%, introduced (Act 55 of 2020).' },
    ],
  },
  'ipc-bns': {
    checkedOn: '2026-12-10',
    scope: 'Every IPC and BNS section, both directions, with sub-sections',
    sources: [
      { label: 'NCRB Sankalan comparison table, IPC and BNS (National Crime Records Bureau)', url: 'https://www.ncrb.gov.in/uploads/SankalanPortal/SectionTableBNS.html' },
      { label: 'Bharatiya Nyaya Sanhita, 2023 (Gazette of India, 25 December 2023)', url: 'https://egazette.gov.in/WriteReadData/2023/250883.pdf' },
      { label: 'Commencement notification S.O. 850(E)', url: 'https://egazette.gov.in/WriteReadData/2024/252353.pdf' },
      {
        label: 'S.O. 2790(E): old references are read as the corresponding provisions of the new law',
        url: 'https://egazette.gov.in/WriteReadData/2024/255467.pdf',
      },
    ],
    changes: [
      { date: '2024-07-01', text: 'The Bharatiya Nyaya Sanhita came into force on 1 July 2024 (S.O. 850(E)), except section 106(2), which is not yet in force.' },
    ],
  },
  'crpc-bnss': {
    checkedOn: '2026-12-10',
    scope: 'Every CrPC and BNSS section, both directions, with sub-sections',
    sources: [
      { label: 'NCRB Sankalan comparison table, CrPC and BNSS (National Crime Records Bureau)', url: 'https://www.ncrb.gov.in/uploads/SankalanPortal/SectionTableBNSS.html' },
      { label: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Gazette of India, 25 December 2023)', url: 'https://egazette.gov.in/WriteReadData/2023/250884.pdf' },
      { label: 'Commencement notification S.O. 848(E)', url: 'https://egazette.gov.in/WriteReadData/2024/252354.pdf' },
      {
        label: 'S.O. 2790(E): old references are read as the corresponding provisions of the new law',
        url: 'https://egazette.gov.in/WriteReadData/2024/255467.pdf',
      },
    ],
    changes: [
      { date: '2024-07-01', text: 'The Bharatiya Nagarik Suraksha Sanhita came into force on 1 July 2024 (S.O. 848(E)).' },
    ],
  },
  'iea-bsa': {
    checkedOn: '2026-12-10',
    scope: 'Every Indian Evidence Act and BSA section, both directions, with sub-sections',
    sources: [
      { label: 'NCRB Sankalan comparison table, Indian Evidence Act and BSA (National Crime Records Bureau)', url: 'https://www.ncrb.gov.in/uploads/SankalanPortal/SectionTableBSA.html' },
      { label: 'Bharatiya Sakshya Adhiniyam, 2023 (Gazette of India, 25 December 2023)', url: 'https://egazette.gov.in/WriteReadData/2023/250882.pdf' },
      { label: 'Commencement notification S.O. 849(E)', url: 'https://egazette.gov.in/WriteReadData/2024/252352.pdf' },
      {
        label: 'S.O. 2790(E): old references are read as the corresponding provisions of the new law',
        url: 'https://egazette.gov.in/WriteReadData/2024/255467.pdf',
      },
    ],
    changes: [
      { date: '2024-07-01', text: 'The Bharatiya Sakshya Adhiniyam came into force on 1 July 2024 (S.O. 849(E)).' },
    ],
  },
};
