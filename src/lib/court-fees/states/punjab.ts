import type { Filing, Provenance, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { PUNJAB_SCALE } from './scales';

const MOGA: Source = {
  label: 'Moga district court, court fee chart (PDF dated 27 February 2023)',
  url: 'https://cdnbbsr.s3waas.gov.in/s3ec013b5020bb891119b9f5130f1fea9b/uploads/2023/02/2023022777.pdf',
};
const SAS_NAGAR: Source = {
  label: 'SAS Nagar district court, court fee chart (2023)',
  url: 'https://cdnbbsr.s3waas.gov.in/s3ec0288e1ce84f9feef5a08d0df0334c5/uploads/2023/05/2023051339.pdf',
};

const CENTRAL_ACT_1999: Source = {
  label: 'Court-fees Act, 1870, section 16 (inserted by Central Act 46 of 1999)',
  url: 'https://cdnbbsr.s3waas.gov.in/s35d6646aad9bcc0be55b2c82f69750387/uploads/2023/02/2023022148.pdf',
};

const TABLE = prov(
  'Schedule I as amended by Punjab Act 1 of 2010',
  'Suits filed from 7 January 2010',
  MOGA,
  'official',
  'Read from district court charts. The Gazette text was not found.',
);

const chart = (ref: string): Provenance => prov(ref, 'District court chart of 2023', SAS_NAGAR, 'official');
const fixed = (id: string, group: string, label: string, amount: number, unit?: string): Filing => ({
  id,
  group,
  label,
  fee: { kind: 'fixed', amount, ...(unit ? { unit } : {}) },
  provenance: chart('District court chart'),
});

const SUITS = 'Suits and appeals';
const APPLICATIONS = 'Applications and petitions';
const FAMILY = 'Family and marriage';
const CRIMINAL = 'Criminal';

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: SUITS,
    label: 'Recovery suit or appeal, by value',
    hint: 'The district charts print this table for recovery suits and appeals.',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Amount claimed (Rs.)' } },
    provenance: TABLE,
  },
  {
    ...fixed('civil-suit', SUITS, 'Civil suit other than a recovery suit', 50, 'for each relief'),
    hint: 'As printed in the charts. A suit for property, such as possession or specific performance, may be charged by value. Ask the registry.',
  },
  fixed('no-money-value', SUITS, 'Suit whose value cannot be estimated in money', 50),
  {
    ...fixed('civil-appeal', SUITS, 'Regular civil appeal', 50, 'for each relief'),
    hint: 'As printed in the charts. An appeal about money or property may be charged by value. For that, choose Recovery suit or appeal, by value, or ask the registry.',
  },
  fixed('misc-appeal', SUITS, 'Civil miscellaneous appeal', 50),
  fixed('rent-appeal', SUITS, 'Rent appeal', 50),
  fixed('ejectment', SUITS, 'Ejectment petition', 50),
  fixed('customary-law', SUITS, 'Reversioner suit under Punjab customary law, or about ancestral land', 500),
  {
    id: 'civil-revision',
    group: SUITS,
    label: 'Civil revision in the District Court',
    fee: { kind: 'fixed', amount: 10 },
    provenance: prov(
      'District court chart',
      'District court chart of 2023',
      MOGA,
      'official',
      'Printed on the Moga and Amritsar charts. Not printed on the SAS Nagar or Patiala charts.',
    ),
  },
  fixed('misc-application', APPLICATIONS, 'Civil miscellaneous application', 10),
  fixed('execution', APPLICATIONS, 'Execution application', 10),
  fixed('pauper', APPLICATIONS, 'Pauper application', 10),
  fixed('caveat', APPLICATIONS, 'Caveat petition', 25),
  fixed('mact', APPLICATIONS, 'Motor accident claim petition', 10),
  fixed('succession-application', APPLICATIONS, 'Succession application (the application only)', 10),
  fixed('guardians', APPLICATIONS, 'Guardian and Wards Act petition', 50),
  {
    id: 'arbitration',
    group: APPLICATIONS,
    label: 'Arbitration petition',
    fee: {
      kind: 'choice',
      label: 'Which section?',
      options: [
        { id: 's34', label: 'Section 34, to set aside an award', amount: 300 },
        { id: 's9', label: 'Section 9, interim measures', amount: 150 },
        { id: 's36', label: 'Section 36, execution of an award', amount: 200 },
      ],
    },
    provenance: chart('District court chart'),
  },
  fixed('vakalatnama', APPLICATIONS, 'Power of attorney (vakalatnama)', 10),
  fixed('hma', FAMILY, 'Hindu Marriage Act petition', 50),
  fixed('special-marriage', FAMILY, 'Special Marriage Act case', 100),
  fixed('parsi', FAMILY, 'Parsi Marriage and Divorce Act plaint or appeal', 500),
  fixed('complaint', CRIMINAL, 'Private criminal complaint', 50),
  fixed('cheque-bounce', CRIMINAL, 'Cheque bounce complaint (section 138)', 50),
  fixed('maintenance', CRIMINAL, 'Maintenance petition under section 125', 50),
  fixed('anticipatory-bail', CRIMINAL, 'Anticipatory bail application', 10),
  fixed('criminal-misc', CRIMINAL, 'Criminal miscellaneous application', 10),
  fixed('criminal-appeal', CRIMINAL, 'Criminal appeal where the accused is on bail', 10),
  fixed('criminal-revision', CRIMINAL, 'Criminal revision', 10),
];

export const PUNJAB: StateCourtFees = {
  slug: 'punjab',
  name: 'Punjab',
  published: true,
  verificationId: 'court-fee-punjab',
  law: {
    name: 'Court-fees Act, 1870, as amended in Punjab',
    summary:
      'Punjab district courts charge the 2009 Second Amendment fees, Punjab Act 1 of 2010. This page covers district courts only.',
  },
  metaTitle: 'Punjab Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out Punjab district court fees for a recovery suit or common filing. Fee chart and worked examples from official court charts.',
  firstLine: 'A recovery suit in Punjab pays a slab fee. Enter the amount claimed to see the district court fee.',
  rounding: {
    mode: 'none',
    text: 'No source gives a rounding rule, so this calculator shows the exact amount to the paisa. No maximum is printed above Rs. 4,00,000.',
  },
  scales: { main: PUNJAB_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Fee for recovery suits and appeals',
  mainScaleProvenance: TABLE,
  filings,
  refunds: [
    {
      id: 'section-16-adr',
      event: 'Court refers the suit to settlement under section 89 of the Code of Civil Procedure',
      fraction: [1, 1],
      text: 'The plaintiff receives a certificate from the court for the full fee paid on the plaint.',
      provenance: prov('Section 16, Court-fees Act, 1870', 'Central Act 46 of 1999', CENTRAL_ACT_1999, 'official'),
    },
  ],
  traps: [
    {
      title: 'Older suits use the old table',
      text: 'A suit filed in Punjab before 7 January 2010 pays under the old table. That covers its appeals too. The High Court held this in Sarwan Singh on 13 January 2025. Do not use this calculator for those suits.',
    },
    {
      title: 'High Court fees are not shown',
      text: 'This page covers Punjab district courts only. Fixed fees for Punjab matters in the High Court are not confirmed.',
    },
    {
      title: 'Chandigarh is different',
      text: 'The 2009 Act does not apply to Chandigarh. Use the Chandigarh page for suits first filed there.',
    },
  ],
  notConfirmed: [
    'The Gazette text of Punjab Act 1 of 2010 was not found. The figures come from district court charts.',
    'Above Rs. 4,00,000 the charts print 2¼, and this page reads it as 2.25%. A private copy words it per Rs. 100 or part. The two differ by at most Rs. 2.25.',
    'The charts end the Rs. 60,000 row at 70,000. This page uses 75,000, because only that gives the printed maximum of Rs. 3,975.',
    'Suits charged by value under section 7 of the Act, such as possession and specific performance. The charts do not list them separately.',
    'High Court fixed fees for Punjab matters.',
    'Probate and succession certificate rates, review fees and the possession fee under section 6.',
    'Suits filed from 4 August 2009 to 6 January 2010, which fall under Punjab Act 13 of 2009.',
    'Other refund rules, such as remand, review or a private compromise, and rounding of the final fee.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Top of a row. The maximum is printed in the district charts.' },
    { filingId: 'plaint', value: 400000, basis: 'Top of a row. The maximum is printed in the district charts.' },
    { filingId: 'plaint', value: 1000000, basis: 'Worked out from the chart, reading the top rate as 2.25%.' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
  related: { slug: 'chandigarh', text: 'Chandigarh uses the old table. See court fees in Chandigarh.' },
};
