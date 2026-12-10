/**
 * What each calculator was checked against, and when.
 * Only move `checkedOn` when a person has re-read the official source.
 */

export type StateToolId =
  | 'court-fee-delhi'
  | 'court-fee-chandigarh'
  | 'court-fee-andhra-pradesh'
  | 'court-fee-telangana'
  | 'court-fee-tamil-nadu'
  | 'court-fee-kerala'
  | 'court-fee-haryana';

export type ToolId = 'court-fee' | 'limitation' | 'stamp-duty' | StateToolId;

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
  'court-fee-delhi': {
    checkedOn: '2026-12-10',
    scope: 'Plaint and appeal fee table, main suit types, key fixed fees and refund on settlement',
    sources: [
      { label: 'Court Fees (Delhi Amendment) Act 2026, Delhi Gazette, 6 March 2026', url: 'https://egazette.gov.in/WriteReadData/2026/270759.pdf' },
      { label: 'Delhi High Court Bar Association v Government of NCT of Delhi, 9 October 2013 (judgment)', url: 'https://www.law.cornell.edu/sites/www.law.cornell.edu/files/women-and-justice/DelhiHighCourtBarAssociationv.Govt.ofNCTofDelhi.pdf' },
      { label: 'Delhi District Courts Users Handbook (2006), fee chart', url: 'https://delhicourts.nic.in/viewdocuments/QTdPc0VsdjNtNDhWaUV3Z0x3VGVwYTJGOHZZdVpsYWtFWFJQWnZJTUV3bU5ZaVE2WjRldlZ4TFVRREZyczFLbERMeHRJdmpKZHlpTE9zNDh5dWR0R1dDT0JvT2tRUnpiTk01NFV4TEplOHM9' },
      { label: 'Court Fees (Delhi Amendment) Act 1956', url: 'https://prsindia.org/files/bills_acts/acts_states/delhi/1956/1956Delhi15.pdf' },
    ],
    changes: [
      { date: '2026-03-06', text: 'The whole court fee comes back when a suit, counter-claim or appeal is settled (Court Fees (Delhi Amendment) Act 2026). Before this, only half came back for a private settlement.' },
      { date: '2013-10-09', text: 'The Delhi High Court struck down the Court Fees (Delhi Amendment) Act 2012, which had raised fees to 2% to 4% from 1 August 2012. The old fee table stays in force.' },
    ],
  },
  'court-fee-chandigarh': {
    checkedOn: '2026-12-10',
    scope: 'Plaint and appeal fee table, land acquisition appeal and High Court fixed fees',
    sources: [
      { label: 'G.S.R. 538(E), Ministry of Home Affairs, 20 July 2009, extending the Court-fees Act to Chandigarh', url: 'https://upload.indiacode.nic.in/showfile?actid=AC_CEN_5_5_00014_196631_1517807319807&filename=Extension+of+the+Court+Fees+Act%2C+1870+to+Chandigarh+Dt.+20.07.2009.pdf&type=notification' },
      { label: 'Sarwan Singh v Jagmohan Singh, Punjab and Haryana High Court, 13 January 2025', url: 'https://www.livelaw.in/pdf_upload/rsa3311201313012025interimorder-582682.pdf' },
      { label: 'Punjab and Haryana High Court, Court Fee Table (dated 18 August 2016)', url: 'https://www.highcourtchd.gov.in/sub_pages/left_menu/Court%20Fees/Court%20Fee%20Table.pdf' },
    ],
    changes: [
      { date: '2025-01-13', text: 'The High Court held that the Punjab 2009 fee Acts do not apply to Chandigarh. The fee follows the place where the suit was first filed.' },
    ],
  },
  'court-fee-andhra-pradesh': {
    checkedOn: '2026-12-10',
    scope: 'Plaint and appeal fee scale, valuation rules, main fixed fees and refunds. Source text is from 2021; later changes were not searched in the state Gazette',
    sources: [
      { label: 'Andhra Pradesh Court-fees and Suits Valuation Act 1956 (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/471c1ca4-1b72-4062-8711-b2c812cfef18/content' },
      { label: 'Andhra Pradesh Acts 20 of 1992, 20 of 2001 and 22 of 2005 (PRS)', url: 'https://prsindia.org/files/bills_acts/acts_states/andhra-pradesh/1992/1992AP20.pdf' },
    ],
    changes: [],
  },
  'court-fee-telangana': {
    checkedOn: '2026-12-10',
    scope: 'Plaint and appeal fee scale, valuation rules, main fixed fees and refunds. Source text is from 2020; later changes were not searched in the state Gazette',
    sources: [
      { label: 'Telangana Court-fees and Suits Valuation Act 1956 (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/f774a3f6-670a-47e8-960c-0cae670206a8/content' },
      { label: 'Telangana Act 17 of 2020 with G.O.Ms.No.34 (High Court circular)', url: 'https://tshc.gov.in/documents/splofficer_2_2020_09_25_11_55_01.pdf' },
    ],
    changes: [
      { date: '2020-09-21', text: 'Section 66-A replaced by Telangana Act 17 of 2020. Fees can be paid by e-challan, NEFT and RTGS, and refunds by bank transfer.' },
      { date: '2016-06-01', text: 'The Act was adapted for Telangana by the Telangana Adaptation of Laws Order 2016. No fee changed.' },
    ],
  },
  'court-fee-tamil-nadu': {
    checkedOn: '2026-12-10',
    scope: 'Plaint and appeal fee, valuation floors, fixed fees and refunds',
    sources: [
      { label: 'Tamil Nadu Act 6 of 2017, Government Gazette Extraordinary No. 36', url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2017/36_Ex_IV_2.pdf' },
      { label: 'Commencement order, Gazette Extraordinary No. 52, 27 February 2017', url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2017/52_Ex_II_2.pdf' },
      { label: 'Tamil Nadu Act 18 of 2021, Gazette Extraordinary No. 435', url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2021/435_Ex_IV_2.pdf' },
      { label: 'Tamil Nadu Act 20 of 2021, Gazette Extraordinary No. 444', url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2021/444_Ex_IV_2.pdf' },
      { label: 'Tamil Nadu Act 43 of 2024, Gazette Extraordinary No. 417', url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2024/417_Ex_IV_2_2024.pdf' },
    ],
    changes: [
      { date: '2023-04-05', text: 'Fees for the Intellectual Property Division and commercial appeals in the High Court, applied from this date by Act 43 of 2024.' },
      { date: '2021-10-27', text: 'Writ petition fee cut from Rs. 1,000 to Rs. 750, and High Court appeal from an order from Rs. 2,000 to Rs. 1,500 (Act 20 of 2021).' },
      { date: '2021-09-23', text: 'Succession certificate fee set at 3% with a maximum of Rs. 25,000 (Act 18 of 2021).' },
      { date: '2017-03-01', text: 'A flat 3% of the value replaced the old slabs. Fractions of a rupee round up, and a settled suit gets a full refund (Act 6 of 2017).' },
    ],
  },
  'court-fee-kerala': {
    checkedOn: '2026-12-10',
    scope: 'Not published. Plaint and appeal fee, valuation floors, fixed fees and refunds',
    sources: [
      { label: 'Kerala Finance Act 2025 (Act 3 of 2025)', url: 'https://prsindia.org/files/bills_acts/acts_states/kerala/2025/Act3of2025KL.pdf' },
      { label: 'Kerala Court Fees and Suits Valuation Act 1959, consolidated to Act 2 of 2003 (PRS)', url: 'https://prsindia.org/files/bills_acts/acts_states/kerala/1960/1960KERALA10.pdf' },
    ],
    changes: [
      { date: '2025-04-01', text: 'Minimum values for many suit types raised, and the whole of Schedule II (fixed fees) replaced. The ad valorem slab table did not change.' },
    ],
  },
  'court-fee-haryana': {
    checkedOn: '2026-12-10',
    scope: 'Not published. Plaint and appeal fee table and district court fixed fees',
    sources: [
      { label: 'Haryana Act 16 of 2009, Schedules with State amendments (India Code)', url: 'https://upload.indiacode.nic.in/schedulefile?aid=AC_CEN_3_3_00023_187007_1523268447465&rid=76' },
      { label: 'Court Fees (Haryana Amendment) Act 1990 (PRS)', url: 'https://prsindia.org/files/bills_acts/acts_states/haryana/1990/1990HR3.pdf' },
    ],
    changes: [
      { date: '2009-09-10', text: 'The ad valorem fee table was replaced by Haryana Act 16 of 2009.' },
    ],
  },
};
