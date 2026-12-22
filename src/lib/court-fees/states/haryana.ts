import type { Filing, Provenance, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { HARYANA_SCALE } from './scales';

/**
 * Haryana is built and tested but NOT published.
 * Two figures in the 2009 Act as printed look like drafting slips and need confirming first.
 */

const ACT_2009: Source = {
  label: 'Court Fees (Haryana Amendment) Act 2009, Haryana Act 16 of 2009 (India Code, Schedules with State amendments)',
  url: 'https://upload.indiacode.nic.in/schedulefile?aid=AC_CEN_3_3_00023_187007_1523268447465&rid=76',
};
const ACT_1990: Source = {
  label: 'Court Fees (Haryana Amendment) Act 1990, Haryana Act 3 of 1990 (PRS)',
  url: 'https://prsindia.org/files/bills_acts/acts_states/haryana/1990/1990HR3.pdf',
};
const CHART: Source = {
  label: 'Haryana district court, Court Fees Payable with Annexure A (PDF dated 25 May 2023)',
  url: 'https://cdnbbsr.s3waas.gov.in/s3ec02ac45088df2e8d3cd2d8fbafceb92/uploads/2023/05/2023052547.pdf',
};
const HC_TABLE: Source = {
  label: 'Punjab and Haryana High Court, Court Fee Table (PDF dated 18 August 2016)',
  url: 'https://www.highcourtchd.gov.in/sub_pages/left_menu/Court%20Fees/Court%20Fee%20Table.pdf',
};

const chart = (ref: string): Provenance =>
  prov(ref, 'District court chart dated 25 May 2023', CHART, 'official', 'The district that published the chart was not identified.');
const hc = (ref: string): Provenance =>
  prov(ref, 'High Court table dated 18 August 2016', HC_TABLE, 'official', 'Written before the 13 January 2025 ruling.');

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: 'Suits and appeals',
    label: 'Plaint or appeal, by value',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Amount or value of the claim (Rs.)' } },
    provenance: prov(
      'Schedule I, table of ad valorem fees',
      '10 September 2009',
      ACT_2009,
      'official',
      'Matched to the district court chart. Two figures in the printed Act look like drafting slips: the row at Rs. 30 lakh starts at 1,38,000, and the top row charges Rs. 25 per Rs. 500.',
    ),
  },
  {
    id: 'la-appeal',
    group: 'Suits and appeals',
    label: 'Land acquisition appeal',
    fee: { kind: 'fixed', amount: 100 },
    provenance: prov('Section 8, proviso', '28 March 1990', ACT_1990, 'official'),
  },
  {
    id: 'district-small',
    group: 'District court filings',
    label: 'Application, petition or appeal with a Rs. 10 fee',
    fee: {
      kind: 'choice',
      label: 'Which filing?',
      options: [
        { id: 'guardianship', label: 'Guardianship', amount: 10 },
        { id: 'succession', label: 'Succession', amount: 10 },
        { id: 'mact', label: 'Motor accident claim', amount: 10 },
        { id: 'transfer', label: 'Transfer application', amount: 10 },
        { id: 'misc-appeal', label: 'Civil miscellaneous appeal', amount: 10 },
        { id: 'bail', label: 'Bail, criminal miscellaneous, maintenance (section 125), criminal revision or criminal appeal', amount: 10 },
      ],
    },
    provenance: chart('District court chart, miscellaneous items'),
  },
  {
    id: 'district-rent',
    group: 'District court filings',
    label: 'Rent petition, rent appeal or execution',
    fee: { kind: 'fixed', amount: 15 },
    provenance: chart('District court chart'),
  },
  {
    id: 'district-hma',
    group: 'District court filings',
    label: 'Hindu Marriage Act case',
    fee: { kind: 'fixed', amount: 25 },
    provenance: chart('District court chart'),
  },
  {
    id: 'district-arbitration',
    group: 'District court filings',
    label: 'Arbitration application',
    fee: {
      kind: 'choice',
      label: 'Which section?',
      options: [
        { id: 's34', label: 'Section 34', amount: 300 },
        { id: 's9', label: 'Section 9', amount: 150 },
      ],
    },
    provenance: chart('District court chart'),
  },
  {
    id: 'hc-writ',
    group: 'High Court filings',
    label: 'Civil writ petition',
    fee: { kind: 'fixed', amount: 50, unit: 'for each petitioner' },
    provenance: hc('High Court Court Fee Table, civil writ petition'),
  },
  {
    id: 'hc-rent-revision',
    group: 'High Court filings',
    label: 'Rent revision',
    fee: { kind: 'fixed', amount: 15 },
    provenance: hc('High Court Court Fee Table, civil revision'),
  },
  {
    id: 'hc-matrimonial-appeal',
    group: 'High Court filings',
    label: 'Matrimonial appeal (also from the Family Court)',
    fee: { kind: 'fixed', amount: 24.5 },
    provenance: hc('High Court Court Fee Table, matrimonial appeal'),
  },
];

export const HARYANA: StateCourtFees = {
  slug: 'haryana',
  name: 'Haryana',
  published: false,
  verificationId: 'court-fee-haryana',
  law: {
    name: 'Court-fees Act, 1870, as amended in Haryana',
    summary:
      'Haryana uses the central Court-fees Act 1870 with local changes. Its fee table was replaced by Haryana Act 16 of 2009.',
  },
  metaTitle: 'Haryana Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Haryana for a plaint, appeal or common filing. Full fee chart and worked examples, checked against the law.',
  firstLine: 'Court fees in Haryana follow a slab table from 2.5% to 7.5%. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'none',
    text: 'No source gives a rounding rule, so this calculator shows the exact amount to the paisa.',
  },
  scales: { main: HARYANA_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, table of ad valorem fees)',
  mainScaleProvenance: prov('Schedule I, table of ad valorem fees', '10 September 2009', ACT_2009, 'official'),
  filings,
  refunds: [],
  traps: [
    {
      title: 'The Act as printed has two odd figures',
      text: 'The row at Rs. 30 lakh starts at Rs. 1,38,000 although the row before it ends at Rs. 1,38,800. The top row charges Rs. 25 per Rs. 500, which is 5%, right after a 0.5% row. Both are kept as printed.',
    },
  ],
  notConfirmed: [
    'Rounding of the final fee.',
    'The current Schedule II: the 1990 Act and the 2023 district chart give different amounts for applications.',
    'Probate rates (3%, 5%, 6% in a private copy), valuation of farm land and the Rs. 25 minimum for declaration and injunction suits: private copy only.',
    'Cheque bounce complaint fee: not found.',
    'Refund on settlement under section 89: not read from official text.',
  ],
  examples: [
    { filingId: 'plaint', value: 15000, basis: 'Slab start printed in the Act.' },
    { filingId: 'plaint', value: 500000, basis: 'Slab start printed in the Act.' },
    { filingId: 'plaint', value: 1000000, basis: 'Slab start printed in the Act.' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
};
