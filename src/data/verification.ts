/**
 * What each calculator was checked against, and when.
 * Only move `checkedOn` when a person has re-read the official source.
 */

export type ToolId = 'court-fee' | 'limitation' | 'stamp-duty' | 'consumer-fee' | 'drt-fee' | 'money-recovery';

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
  'consumer-fee': {
    checkedOn: '2026-12-10',
    scope: 'Consumer commission fee, which commission to file in, time limits and online filing',
    sources: [
      { label: 'Fee table, G.S.R. 606(E), Gazette of 17 August 2023', url: 'https://egazette.gov.in/WriteReadData/2023/248158.pdf' },
      { label: 'Consumer Protection rules, Ministry of Consumer Affairs (fee rules 2020, jurisdiction rules 2021)', url: 'https://consumeraffairs.gov.in/pages/consumer-protection-acts' },
      { label: 'Consumer Protection Act, 2019 (library copy)', url: 'https://thakkadi.in/laws/consumer-protection-act-2019' },
      { label: 'PIB release on e-Jagriti, 17 August 2025', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2157241' },
    ],
    changes: [
      { date: '2025-01-01', text: 'Complaints are filed online on e-Jagriti, which replaced e-Daakhil.' },
      { date: '2023-08-17', text: 'Fee table re-issued by G.S.R. 606(E). The amounts are the same as in 2020.' },
      { date: '2021-12-30', text: 'District Commission up to Rs 50 lakh, State up to Rs 2 crore, National above (G.S.R. 912(E)).' },
      { date: '2020-07-20', text: 'Present fee amounts first set by the Consumer Disputes Redressal Commissions Rules 2020.' },
    ],
  },
  'drt-fee': {
    checkedOn: '2026-12-10',
    scope: 'DRT, DRAT and SARFAESI fees, deposits and time limits. Rows 2 to 6 of DRT rule 7 come from the DRT\'s own website copy because the 2003 Gazette was not found. Fee changes after 2020 were not confirmed',
    sources: [
      { label: 'DRT (Procedure) Rules 1993 as amended, copy on the DRT Chennai website', url: 'https://drt2chennai.tn.nic.in/ActsRules/DebtProc1993.htm' },
      { label: 'DRAT (Procedure) Rules 1994 as amended, copy on the DRT Chennai website', url: 'https://drt2chennai.tn.nic.in/ActsRules/DebtProc1994.htm' },
      { label: 'Recovery of Debts and Bankruptcy Act, 1993, SARFAESI Act, 2002 and the Security Interest (Enforcement) Rules, 2002 (India Code)', url: 'https://indiacode.gov.in' },
    ],
    changes: [
      { date: '2018-09-06', text: 'DRT does not take debts below Rs 20 lakh, up from Rs 10 lakh (S.O. 4312(E)).' },
      { date: '2016-09-01', text: 'Appeal period to the DRAT is 30 days, down from 45.' },
      { date: '2007-02-02', text: 'SARFAESI application and appeal fees set by rule 13(2) (S.O. 103(E)).' },
      { date: '2003-01-21', text: 'DRT fee table in rule 7(2) substituted (G.S.R. 44(E)).' },
    ],
  },
  'money-recovery': {
    checkedOn: '2026-12-10',
    scope: 'Court fee for a money suit, which Karnataka court hears it by value, and the time limit for a money claim',
    sources: [
      { label: 'Karnataka Court Fees and Suits Valuation Act, 1958 (consolidated copy, Karnataka Law Department)', url: 'https://dpal.karnataka.gov.in/storage/pdf-files/16%20of%201958%20(E).pdf' },
      { label: 'Baburao v State of Karnataka, Karnataka High Court, 24 September 2025 (quotes Karnataka Act 33 of 2024)', url: 'https://www.verdictum.in/pdf_upload/kahc0300556220241-1747421.pdf' },
      { label: 'Limitation Act, 1963 (library copy)', url: 'https://thakkadi.in/laws/limitation-act-1963' },
      { label: 'Commercial Courts Act, 2015 (library copy)', url: 'https://thakkadi.in/laws/commercial-courts-act-2015' },
      { label: 'Karnataka Civil Courts Act, Small Cause Courts Act and Bangalore City Civil Court Act (India Code)', url: 'https://indiacode.gov.in' },
    ],
    changes: [
      { date: '2024-06-19', text: 'Civil Judge (Junior Division) hears suits up to Rs 15 lakh, up from Rs 5 lakh (Karnataka Act 33 of 2024).' },
      { date: '2015-08-04', text: 'Court of Small Causes limits are Rs 2 lakh in Bengaluru city and Rs 1 lakh elsewhere.' },
    ],
  },
};
