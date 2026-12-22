import type { Filing, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { PUNJAB_OLD_SCALE } from './scales';

const NOTIFICATION: Source = {
  label: 'G.S.R. 538(E), Ministry of Home Affairs, 20 July 2009, with Punjab Act 7 of 1999',
  url: 'https://upload.indiacode.nic.in/showfile?actid=AC_CEN_5_5_00014_196631_1517807319807&filename=Extension+of+the+Court+Fees+Act%2C+1870+to+Chandigarh+Dt.+20.07.2009.pdf&type=notification',
};
const HC_TABLE: Source = {
  label: 'Punjab and Haryana High Court, Court Fee Table (PDF dated 18 August 2016)',
  url: 'https://www.highcourtchd.gov.in/sub_pages/left_menu/Court%20Fees/Court%20Fee%20Table.pdf',
};
const CENTRAL_ACT_1999: Source = {
  label: 'Court-fees Act, 1870, section 16 (inserted by Central Act 46 of 1999)',
  url: 'https://cdnbbsr.s3waas.gov.in/s35d6646aad9bcc0be55b2c82f69750387/uploads/2023/02/2023022148.pdf',
};

const HC_NOTE =
  'From the High Court\'s own table dated August 2016. It was written before the 13 January 2025 ruling, so confirm at the registry.';
const hc = (ref: string) => prov(ref, 'High Court table dated 18 August 2016', HC_TABLE, 'official', HC_NOTE);

const PLAINT = prov(
  'Schedule I, Article 1',
  'Punjab law as on 20 July 2009',
  NOTIFICATION,
  'official',
  'That the pre-2009 Punjab table applies here rests on the High Court chart and the 2025 ruling. Both were read.',
);

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: 'Suits and appeals',
    label: 'Plaint or appeal, by value',
    hint: 'Also covers a written statement with a set-off or counter-claim.',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Amount or value of the claim (Rs.)', help: 'The amount claimed, or the value you state for the relief.' },
    },
    provenance: PLAINT,
  },
  {
    id: 'la-appeal',
    group: 'Suits and appeals',
    label: 'Land acquisition appeal in the High Court',
    fee: { kind: 'fixed', amount: 100 },
    provenance: prov('Section 8, proviso', '19 April 1999', NOTIFICATION, 'official', 'Punjab Act 7 of 1999, annexed to the notification. Also in the High Court table.'),
  },
  {
    id: 'hc-civil-writ',
    group: 'High Court filings',
    label: 'Civil writ petition',
    fee: { kind: 'fixed', amount: 50, unit: 'for each petitioner' },
    provenance: hc('High Court Court Fee Table, civil writ petition'),
  },
  {
    id: 'hc-appeal-fixed',
    group: 'High Court filings',
    label: 'Appeal or revision with a fixed fee',
    fee: {
      kind: 'choice',
      label: 'Which filing?',
      options: [
        { id: 'efa', label: 'Execution first appeal', amount: 25 },
        { id: 'esa', label: 'Execution second appeal', amount: 5.25 },
        { id: 'sao', label: 'Second appeal against an order', amount: 5.25 },
        { id: 'rev115', label: 'Revision under section 115 of the Code of Civil Procedure', amount: 5.25 },
        { id: 'lpa', label: 'Letters Patent appeal', amount: 5.25 },
        { id: 'mact', label: 'Motor accident claims tribunal appeal', amount: 5.25 },
        { id: 'itax', label: 'Income tax appeal', amount: 5.25 },
        { id: 'vat', label: 'VAT appeal', amount: 100 },
        { id: 'matrimonial', label: 'Matrimonial appeal (also from the Family Court)', amount: 19.5 },
        { id: 'divorce-act', label: 'Appeal under the Divorce Act', amount: 39 },
      ],
    },
    provenance: hc('High Court Court Fee Table, civil cases'),
  },
  {
    id: 'hc-petition-fixed',
    group: 'High Court filings',
    label: 'Petition or application with a fixed fee',
    fee: {
      kind: 'choice',
      label: 'Which filing?',
      options: [
        { id: 'rev227', label: 'Civil revision under Article 227 of the Constitution', amount: 2.65 },
        { id: 'misc', label: 'Civil miscellaneous application', amount: 2.65 },
        { id: 'contempt', label: 'Contempt petition', amount: 2.65 },
        { id: 'transfer', label: 'Transfer petition', amount: 2.65 },
        { id: 'probate', label: 'Probate case', amount: 2.65 },
        { id: 'rent-revision', label: 'Rent revision', amount: 13 },
        { id: 'caveat', label: 'Caveat', amount: 6.5 },
        { id: 'winding-up', label: 'Company winding up petition', amount: 260 },
        { id: 'company-other', label: 'Other company petition, appeal or application', amount: 13 },
        { id: 'anticipatory-bail', label: 'Anticipatory bail, quashing, criminal revision or criminal miscellaneous', amount: 2.65 },
      ],
    },
    provenance: hc('High Court Court Fee Table, civil and criminal cases'),
  },
];

export const CHANDIGARH: StateCourtFees = {
  slug: 'chandigarh',
  name: 'Chandigarh',
  published: true,
  verificationId: 'court-fee-chandigarh',
  law: {
    name: 'Court-fees Act, 1870, as in force in Punjab on 20 July 2009',
    summary:
      'Chandigarh uses the central Court-fees Act 1870 as Punjab had it on 20 July 2009. That means the old Punjab fee table. The 2009 Punjab fee changes do not apply.',
  },
  metaTitle: 'Chandigarh Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Chandigarh for a plaint, appeal or High Court filing. Full fee chart and worked examples, checked against the law.',
  firstLine:
    'Court fees in Chandigarh follow the old Punjab fee table. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'none',
    text: 'The value is rounded up to the top of its step. The fee itself is not rounded, so it can end in paise. No source says whether courts round the final fee to a rupee.',
  },
  scales: { main: PUNJAB_OLD_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: PLAINT,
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
      title: 'Chandigarh does not use the 2009 Punjab fee table',
      text: 'On 13 January 2025 a Division Bench of the Punjab and Haryana High Court ruled on this. The Court Fees (Punjab Second Amendment) Act, 2009 does not apply to Chandigarh. Higher Punjab figures you see online are for Punjab suits only.',
    },
    {
      title: 'The fee follows where the suit was first filed',
      text: 'An appeal in the High Court from a Chandigarh suit pays under Chandigarh law. An appeal from a Punjab suit pays under Punjab law, and one from a Haryana suit under Haryana law. The High Court sits in Chandigarh, but that does not change this.',
    },
    {
      title: 'The High Court table is from 2016',
      text: 'The High Court\'s own fee table is dated August 2016. It still says the Punjab 2009 schedules are stayed. It was written before the 2025 ruling. The fixed fees in it are shown with that date.',
    },
    {
      title: 'There is no maximum fee',
      text: 'The fee keeps rising with the value. A claim of Rs. 1 crore pays Rs. 99,944.',
    },
    {
      title: 'A part of a step counts as a whole step',
      text: 'Above Rs. 50,000 each Rs. 5,000 or part adds Rs. 48.80. A claim of Rs. 4,00,001 pays Rs. 6,296.80.',
    },
    {
      title: 'No fee for regular bail or filings by a person in custody',
      text: 'The High Court table lists regular bail, and any filing by a person in custody, as nil.',
    },
  ],
  notConfirmed: [
    'Fixed fees in Chandigarh district courts: not read for Chandigarh. They are expected to match the old Punjab amounts, but that is not confirmed.',
    'Probate and succession certificate rates: found only in a private copy.',
    'Valuation rules for injunction, declaration and similar suits: found only in a private copy of the Punjab text.',
    'Private settlement outside section 89 of the Code of Civil Procedure: no separate Chandigarh refund rule was confirmed.',
    'Whether the 2016 Punjab e-stamping amendment was extended to Chandigarh: not confirmed.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Printed in the High Court chart: Rs. 1,00,000 gives Rs. 3,320.00.' },
    { filingId: 'plaint', value: 400000, basis: 'Printed in the High Court chart.' },
    { filingId: 'plaint', value: 2000000, basis: 'Worked out from the official rule. Not printed in any chart.' },
    { filingId: 'la-appeal', basis: 'Fixed by Punjab Act 7 of 1999, which applies in Chandigarh.' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
  related: { slug: 'delhi', text: 'Delhi uses the same fee table. See court fees in Delhi.' },
};
