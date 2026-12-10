/**
 * What each calculator was checked against, and when.
 * Only move `checkedOn` when a person has re-read the official source.
 */

export type ToolId = 'court-fee' | 'limitation' | 'stamp-duty';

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
    scope: 'Suits, cheque bounce complaints, consumer complaints, written statements, arbitration, and appeals, review, revision and execution after a judgment',
    sources: [
      {
        label: 'Limitation Act, 1963 (official India Code copy)',
        url: 'https://thakkadi.in/laws/limitation-act-1963',
      },
      {
        label: 'Supreme Court Rules, 2013',
        url: 'https://thakkadi.in/laws/sc-rules-2013',
      },
      {
        label: 'Negotiable Instruments Act, 1881 and Arbitration and Conciliation Act, 1996 (India Code)',
        url: 'https://indiacode.gov.in',
      },
      {
        label: 'Consumer Protection Act, 2019',
        url: 'https://thakkadi.in/laws/consumer-protection-act-2019',
      },
      {
        label: 'Code of Civil Procedure (Karnataka Amendment) Act, 2024 (Karnataka Act 40 of 2025)',
        url: 'https://dpal.karnataka.gov.in/uploads/media_to_upload1749208664.pdf',
      },
      {
        label: 'Supreme Court order of 10 January 2022 on the COVID-19 exclusion (M.A. 21 of 2022)',
        url: 'https://ibbi.gov.in/uploads/order/2022-01-13-125847-lhdpo-f3d9abb903127694db460aa9c7f4d7be.pdf',
      },
      {
        label: 'RBI circular of 4 November 2011 on three-month cheque validity',
        url: 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=6805&Mode=0',
      },
    ],
    changes: [
      { date: '2026-12-10', text: 'Added the last day to file a suit (common articles of the Limitation Act), a cheque bounce timeline, consumer complaints, written statements and arbitration (sections 34 and 37).' },
      { date: '2026-12-10', text: 'The Supreme Court order of 10 January 2022 now moves any period that runs through 15 March 2020 to 28 February 2022.' },
      { date: '2026-12-10', text: 'Added the City Civil Court, Bengaluru: appeal to the High Court in 90 days (section 9, Bangalore City Civil Court Act).' },
      { date: '2025-06-05', text: 'In any Karnataka civil suit a written statement is shut out after 120 days from service of summons, and no court can extend the time (Karnataka Act 40 of 2025).' },
      { date: '2024-06-19', text: 'In Karnataka the Civil Judge (Junior Division) hears suits up to Rs 15 lakh, and every appeal from a Senior Civil Judge goes to the District Court within 30 days (Karnataka Act 33 of 2024).' },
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
};
