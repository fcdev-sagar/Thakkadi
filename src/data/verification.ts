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
  | 'court-fee-haryana'
  | 'court-fee-punjab'
  | 'court-fee-maharashtra'
  | 'court-fee-rajasthan';

export type ToolId = 'court-fee' | 'limitation' | 'stamp-duty' | 'consumer-fee' | 'drt-fee' | 'money-recovery' | 'ipc-bns' | 'crpc-bnss' | 'iea-bsa' | StateToolId;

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
      { date: '2026-12-11', text: 'Added answer pages for divorce petitions, caveats, cheque bounce complaints and commercial suits, with the Schedule II fees for petitions, caveats and criminal complaints in the calculator.' },
      { date: '2020-07-31', text: 'Refund on settlement through mediation, Lok Adalat and other ADR is 100% of the court fee (section 66 of the Court Fees Act, as amended by Karnataka Act 37 of 2020).' },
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
      { date: '2026-12-11', text: 'A last day on a Saturday is no longer moved to Monday, because many courts sit on some Saturdays. The result says when the last day is a Saturday.' },
      { date: '2026-07-28', text: 'The Karnataka High Court held that the 120-day written statement rule covers only suits filed from 5 June 2025, and that a court may accept a late written statement in exceptionally rare cases (Basavaraj S. v. State of Karnataka).' },
      { date: '2025-06-05', text: 'In a Karnataka civil suit filed from this date, a written statement is shut out after 120 days from service of summons (Karnataka Act 40 of 2025).' },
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
      { date: '2020-11-19', text: 'First sale of a flat worth up to Rs 20 lakh at 2%, and above Rs 20 lakh up to Rs 35 lakh at 3%, introduced (Act 55 of 2020).' },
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
      { label: 'Delhi High Court, RFA(COMM) 305/2025, order of 21 September 2026', url: 'https://www.livelaw.in/pdf_upload/2026/09/24/rfacomm-305-2025-702314.pdf' },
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
      { label: 'Court-fees Act, 1870, section 16 (inserted by Central Act 46 of 1999)', url: 'https://cdnbbsr.s3waas.gov.in/s35d6646aad9bcc0be55b2c82f69750387/uploads/2023/02/2023022148.pdf' },
    ],
    changes: [
      { date: '2025-01-13', text: 'The High Court held that the Court Fees (Punjab Second Amendment) Act, 2009 does not apply to Chandigarh. The fee follows the place where the suit was first filed.' },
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
      { label: 'Tamil Nadu Court Fees and Suits Valuation Act, 1955, copy noting Tamil Nadu Act 30 of 2020 (PRS)', url: 'https://prsindia.org/files/bills_acts/acts_states/tamil-nadu/1955/1955TN14.pdf' },
      { label: 'Consolidated Act as amended to 15 June 2003, on an eCourts site', url: 'https://cdnbbsr.s3waas.gov.in/s3ec04e3ea33961a7c5b1ec04d6c97aa3b/uploads/2023/10/2023102867.pdf' },
    ],
    changes: [
      { date: '2023-04-05', text: 'Fees for the Intellectual Property Division and commercial appeals in the High Court, applied from this date by Act 43 of 2024.' },
      { date: '2021-09-28', text: 'Act 20 of 2021 published. It cut the writ petition fee from Rs. 1,000 to Rs. 750, and High Court appeal from an order from Rs. 2,000 to Rs. 1,500. Its start date was set by a separate notification.' },
      { date: '2021-09-23', text: 'Succession certificate fee set at 3% with a maximum of Rs. 25,000 (Act 18 of 2021).' },
      { date: '2017-03-01', text: 'A flat 3% of the value replaced the old slabs. Fractions of a rupee round up, and a settled suit gets a full refund (Act 6 of 2017).' },
    ],
  },
  'court-fee-kerala': {
    checkedOn: '2026-12-23',
    scope: 'Plaint and appeal fee, valuation floors, fixed fees and refunds. Enforcement of awards is not covered',
    sources: [
      { label: 'Kerala Court Fees and Suits Valuation Act 1959, Law Department text of 9 December 2020 (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/1b4a08a7-149d-41ee-8003-30d21ff1b338/content' },
      { label: 'Kerala Finance Act 2025 (Act 3 of 2025)', url: 'https://keralataxes.gov.in/wp-content/uploads/2018/04/THE_KERALA_FINANCEACT_2025.pdf' },
      { label: 'Kerala Finance Act 2013 (Act 29 of 2013)', url: 'https://keralataxes.gov.in/wp-content/uploads/2018/04/FIN.ACT_.13R.pdf' },
    ],
    changes: [
      { date: '2025-04-01', text: 'Minimum values for many suit types raised, and the whole of Schedule II (fixed fees) replaced. The ad valorem slab table did not change.' },
    ],
  },
  'court-fee-haryana': {
    checkedOn: '2026-12-23',
    scope: 'Plaint and appeal fee table, district court fixed fees and main High Court fees',
    sources: [
      { label: 'Court Fees (Haryana Amendment) Act 2009, signed Act copy (Haryana Vidhan Sabha)', url: 'https://haryanaassembly.gov.in/hrauploads/bills-doc/Act/Assented%20Bill%20No%2031%20of%202009.pdf' },
      { label: 'Court Fees (Haryana Amendment) Act 1990 (PRS)', url: 'https://prsindia.org/files/bills_acts/acts_states/haryana/1990/1990HR3.pdf' },
      { label: 'Haryana district court chart (25 May 2023)', url: 'https://cdnbbsr.s3waas.gov.in/s3ec02ac45088df2e8d3cd2d8fbafceb92/uploads/2023/05/2023052547.pdf' },
      { label: 'Punjab and Haryana High Court, Court Fee Table (PDF dated 18 August 2016)', url: 'https://www.highcourtchd.gov.in/sub_pages/left_menu/Court%20Fees/Court%20Fee%20Table.pdf' },
      { label: 'Court-fees Act, 1870, section 16 (inserted by Central Act 46 of 1999)', url: 'https://cdnbbsr.s3waas.gov.in/s35d6646aad9bcc0be55b2c82f69750387/uploads/2023/02/2023022148.pdf' },
    ],
    changes: [
      { date: '2009-09-10', text: 'The ad valorem fee table was replaced by Haryana Act 16 of 2009.' },
    ],
  },
  'court-fee-punjab': {
    checkedOn: '2026-12-23',
    scope: 'District court recovery suit table, district fixed fees and the refund on a court-referred settlement only. High Court and probate fees are not covered',
    sources: [
      { label: 'Moga district court, court fee chart (27 February 2023)', url: 'https://cdnbbsr.s3waas.gov.in/s3ec013b5020bb891119b9f5130f1fea9b/uploads/2023/02/2023022777.pdf' },
      { label: 'SAS Nagar district court, court fee chart (2023)', url: 'https://cdnbbsr.s3waas.gov.in/s3ec0288e1ce84f9feef5a08d0df0334c5/uploads/2023/05/2023051339.pdf' },
      { label: 'Sarwan Singh v Jagmohan Singh, Punjab and Haryana High Court, 13 January 2025', url: 'https://www.livelaw.in/pdf_upload/rsa3311201313012025interimorder-582682.pdf' },
      { label: 'Court-fees Act, 1870, section 16 (inserted by Central Act 46 of 1999)', url: 'https://cdnbbsr.s3waas.gov.in/s35d6646aad9bcc0be55b2c82f69750387/uploads/2023/02/2023022148.pdf' },
    ],
    changes: [
      { date: '2025-01-13', text: 'The High Court held that suits filed in Punjab after the 2009 Second Amendment pay its fees.' },
      { date: '2010-01-07', text: 'The Court Fees (Punjab Second Amendment) Act, 2009 was published as Punjab Act 1 of 2010.' },
    ],
  },
  'court-fee-maharashtra': {
    checkedOn: '2026-12-23',
    scope: 'Plaint and appeal fee, probate, cheque complaint, main fixed fees and refunds, on the fee table in force before the 2018 Act',
    sources: [
      { label: 'Maharashtra Court-fees Act 1959, text as on 9 May 2024 (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/3d85e245-f1fa-4c98-b801-6d21f59a264d/content' },
      { label: 'Satyam A. Surana v High Court of Bombay, 25 August 2026 (copy on LiveLaw)', url: 'https://www.livelaw.in/pdf_upload/2026/08/31/satyam-a-surana-v-the-high-court-of-bombay-through-registrar-general-697221.pdf' },
      { label: 'Notification of 17 June 2017 under section 43(2) (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/5ef23bea-5cac-4adc-b352-aabba3028b82/content' },
    ],
    changes: [
      { date: '2026-08-25', text: 'The Bombay High Court recorded that the 2018 amending Act is not yet notified.' },
      { date: '2008-07-01', text: 'A fee on cheque bounce complaints was added (Mah. 17 of 2008).' },
    ],
  },
  'court-fee-rajasthan': {
    checkedOn: '2026-12-23',
    scope: 'Plaint and appeal fee, valuation rules, main fixed fees and refunds. Finance Acts of 2021 to 2026 were not opened one by one',
    sources: [
      { label: 'Rajasthan Court Fees and Suits Valuation Act 1961 (India Code)', url: 'https://indiacode.gov.in/server/api/core/bitstreams/643003a4-95b2-43b7-9ba7-ba5ceb5081de/content' },
      { label: 'Rajasthan Finance Act 2007, Gazette of 10 April 2007', url: 'https://law.rajasthan.gov.in/content/dam/law-justice/Law%20%26%20Legal%20Affairs%20Department/PDF/ActsRules/12-4.pdf' },
      { label: 'Rajasthan Act 11 of 2020, Gazette of 30 March 2020', url: 'https://law.rajasthan.gov.in/content/dam/law-justice/Parliamentary%20affairs%20department%20rajasthan/Library/Act/Act-11of2020.pdf' },
    ],
    changes: [
      { date: '2020-03-30', text: 'Damages for defamation now pay at most Rs. 25,000 (Act 11 of 2020).' },
      { date: '2007-04-10', text: 'The plaint and appeal fee table was replaced by Act 4 of 2007.' },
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
    scope: 'DRT, DRAT and SARFAESI fees, deposits, refunds and time limits. Rows 2 to 6 of DRT rule 7 come from the DRT\'s own website copy because the 2003 Gazette was not found. Fee table changes after 2020 were not confirmed',
    sources: [
      { label: 'DRT (Procedure) Rules 1993 as amended, copy on the DRT Chennai website', url: 'https://drt2chennai.tn.nic.in/ActsRules/DebtProc1993.htm' },
      { label: 'DRAT (Procedure) Rules 1994 as amended, copy on the DRT Chennai website', url: 'https://drt2chennai.tn.nic.in/ActsRules/DebtProc1994.htm' },
      { label: 'Debts Recovery Tribunals (Refund of Court Fee) Rules, 2013 and Amendment Rules, 2026 (G.S.R. 372(E), 19 May 2026), copy on IBC Law', url: 'https://ibclaw.in/drt-refund-of-court-fee-rules-2013/' },
      { label: 'Recovery of Debts and Bankruptcy Act, 1993, SARFAESI Act, 2002 and the Security Interest (Enforcement) Rules, 2002 (India Code home page, search for each)', url: 'https://indiacode.gov.in' },
    ],
    changes: [
      { date: '2026-05-19', text: 'DRT (Refund of Court Fee) Amendment Rules, 2026 (G.S.R. 372(E)) allow an individual refund application by the applicant (50% before hearing, 25% before final order), removing the mandatory joint-application requirement.' },
      { date: '2018-09-06', text: 'DRT does not take debts below Rs 20 lakh, up from Rs 10 lakh (S.O. 4312(E)).' },
      { date: '2016-09-01', text: 'Appeal period to the DRAT is 30 days, down from 45.' },
      { date: '2013-05-15', text: 'DRT (Refund of Court Fee) Rules, 2013 notified: 50% refund on settlement before hearing, 25% after hearing starts and before final order.' },
      { date: '2007-02-02', text: 'SARFAESI application and appeal fees set by rule 13(2) (S.O. 103(E)).' },
      { date: '2003-01-21', text: 'DRT fee table in rule 7(2) substituted (G.S.R. 44(E)), per secondary sources. The Gazette copy was not found.' },
    ],
  },
  'money-recovery': {
    checkedOn: '2026-12-10',
    scope: 'Court fee for a money suit, which Karnataka court hears it by value, and the time limit for a money claim',
    sources: [
      { label: 'Karnataka Court Fees and Suits Valuation Act, 1958 (consolidated copy, Karnataka Law Department)', url: 'https://dpal.karnataka.gov.in/storage/pdf-files/16%20of%201958%20(E).pdf' },
      { label: 'Baburao v State of Karnataka, Karnataka High Court, 24 September 2025 (quotes Karnataka Act 33 of 2024; modified on appeal on 8 July 2026)', url: 'https://www.verdictum.in/pdf_upload/kahc0300556220241-1747421.pdf' },
      { label: 'Limitation Act, 1963 (library copy)', url: 'https://thakkadi.in/laws/limitation-act-1963' },
      { label: 'Commercial Courts Act, 2015 (library copy)', url: 'https://thakkadi.in/laws/commercial-courts-act-2015' },
      { label: 'Karnataka Civil Courts Act, Small Cause Courts Act and Bangalore City Civil Court Act (India Code)', url: 'https://indiacode.gov.in' },
    ],
    changes: [
      { date: '2024-06-19', text: 'Civil Judge (Junior Division) hears suits up to Rs 15 lakh, up from Rs 5 lakh (Karnataka Act 33 of 2024).' },
      { date: '2015-08-04', text: 'Court of Small Causes limits are Rs 2 lakh in Bengaluru city and Rs 1 lakh elsewhere.' },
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
