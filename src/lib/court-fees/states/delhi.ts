import type { Filing, RefundRule, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { PUNJAB_OLD_SCALE } from './scales';

const HANDBOOK: Source = {
  label: 'Delhi District Courts Users Handbook (2006), chapter 15 and Annexure A',
  url: 'https://delhicourts.nic.in/viewdocuments/QTdPc0VsdjNtNDhWaUV3Z0x3VGVwYTJGOHZZdVpsYWtFWFJQWnZJTUV3bU5ZaVE2WjRldlZ4TFVRREZyczFLbERMeHRJdmpKZHlpTE9zNDh5dWR0R1dDT0JvT2tRUnpiTk01NFV4TEplOHM9',
};
const JUDGMENT: Source = {
  label: 'Delhi High Court Bar Association v Government of NCT of Delhi, W.P.(C) 4770/2012, 9 October 2013',
  url: 'https://www.law.cornell.edu/sites/www.law.cornell.edu/files/women-and-justice/DelhiHighCourtBarAssociationv.Govt.ofNCTofDelhi.pdf',
};
const ACT_1956: Source = {
  label: 'Court Fees (Delhi Amendment) Act 1956',
  url: 'https://prsindia.org/files/bills_acts/acts_states/delhi/1956/1956Delhi15.pdf',
};
const ACT_2026: Source = {
  label: 'Court Fees (Delhi Amendment) Act 2026, Delhi Gazette, 6 March 2026',
  url: 'https://egazette.gov.in/WriteReadData/2026/270759.pdf',
};
const ORDER_2026: Source = {
  label: 'Delhi High Court, RFA(COMM) 305/2025, order of 21 September 2026',
  url: 'https://www.livelaw.in/pdf_upload/2026/09/24/rfacomm-305-2025-702314.pdf',
};

const TABLE_A_NOTE =
  'Read from the official Delhi district court chart and the High Court judgment. The words of the Schedule were read only in a private copy.';
const PLAINT = prov('Schedule I, Article 1', '1959; not changed since (the 2012 slabs were struck down)', JUDGMENT, 'official', TABLE_A_NOTE);
const HANDBOOK_NOTE = 'Read from an official handbook of 2006. The Act itself was not read for this item, so check it at the registry.';

const VALUE = { label: 'Amount or value of the claim (Rs.)', help: 'The amount claimed, or the value you state for the relief.' };

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: 'Suits and appeals',
    label: 'Plaint, counter-claim or appeal, by value',
    hint: 'Also covers a written statement with a set-off and a memorandum of cross-objection.',
    fee: { kind: 'scale', scale: 'main', input: VALUE },
    provenance: PLAINT,
  },
  {
    id: 'possession-sra6',
    group: 'Suits and appeals',
    label: 'Suit for possession under section 6, Specific Relief Act',
    hint: 'Half of the plaint fee on the value of the property.',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: 'Possession is valued at the market value on the day of filing.' },
      feeFraction: [1, 2],
      feeFractionText: 'Half of that fee',
    },
    provenance: prov('Schedule I, Article 2', 'Since 1959', JUDGMENT, 'official', 'Read in paragraph 398 of the High Court judgment.'),
  },
  {
    id: 'possession-property',
    group: 'Suits and appeals',
    label: 'Suit for possession of a house or building',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: 'Market value on the day of filing.' },
    },
    provenance: prov('Section 7(v)', 'Since 1959', JUDGMENT, 'official', 'Read in paragraph 399 of the High Court judgment. Farm land is valued differently under the central Act; that is not covered here.'),
  },
  {
    id: 'partition-share',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff not in possession',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Value of the plaintiff\'s share (Rs.)', help: 'The value of the share you claim.' },
    },
    provenance: prov('Section 7(iv)(b)', 'Since 1959', JUDGMENT, 'official', 'Read in paragraphs 404 to 406 of the High Court judgment.'),
  },
  {
    id: 'partition-possession',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff already in possession',
    fee: { kind: 'fixed', amount: 19.5 },
    provenance: prov('Schedule II, Article 17(vi)', 'Since 1959', JUDGMENT, 'official', 'Amount read in paragraph 406 of the High Court judgment.'),
  },
  {
    id: 'injunction',
    group: 'Suits and appeals',
    label: 'Suit for an injunction',
    hint: 'Fee on the value you put on the relief, and never less than Rs. 13 for each injunction.',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Value you put on the relief (Rs.)', help: 'The plaintiff states this value.' },
      minFee: 13,
    },
    provenance: prov('Section 7(iv)(d)', 'Per the 2006 handbook', HANDBOOK, 'official', HANDBOOK_NOTE),
  },
  {
    id: 'declaration-fixed',
    group: 'Suits and appeals',
    label: 'Declaration only, set aside an award or adoption, or a suit that cannot be valued in money',
    fee: { kind: 'fixed', amount: 19.5 },
    provenance: prov('Schedule II, Article 17', 'Since 1959', JUDGMENT, 'official', 'Amount read in paragraph 406 of the High Court judgment.'),
  },
  {
    id: 'succession-certificate',
    group: 'Succession',
    label: 'Succession certificate',
    hint: 'Charged on the debts and securities named in the certificate.',
    fee: {
      kind: 'percent',
      pct: 2.5,
      input: { label: 'Debts and securities in the certificate (Rs.)' },
    },
    provenance: prov('Schedule I, Article 12', 'Per the 2006 handbook', HANDBOOK, 'official', `${HANDBOOK_NOTE} Items added later pay 4%.`),
  },
  {
    id: 'application',
    group: 'Applications and petitions',
    label: 'Application or petition',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'district', label: 'District courts', amount: 1.25 },
        { id: 'high-court', label: 'High Court', amount: 2.65 },
      ],
    },
    provenance: prov('Schedule II, Article 1', 'Per the 2006 handbook and the 2013 judgment', HANDBOOK, 'official', HANDBOOK_NOTE),
  },
  {
    id: 'execution',
    group: 'Applications and petitions',
    label: 'Execution petition',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'district', label: 'District courts', amount: 1.25 },
        { id: 'high-court', label: 'High Court', amount: 2.65 },
      ],
    },
    provenance: prov('Schedule II', 'Per the 2013 judgment', JUDGMENT, 'official', 'Read in paragraph 413 of the High Court judgment.'),
  },
  {
    id: 'vakalatnama',
    group: 'Applications and petitions',
    label: 'Vakalatnama',
    hint: 'The advocates welfare stamp is extra and is not included.',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'district', label: 'District courts', amount: 1.25 },
        { id: 'high-court', label: 'High Court', amount: 2.65 },
      ],
    },
    provenance: prov('Schedule II, Article 10', 'Per the 2006 handbook', HANDBOOK, 'official', `${HANDBOOK_NOTE} No fee if the party is in custody.`),
  },
  {
    id: 'matrimonial',
    group: 'Applications and petitions',
    label: 'Divorce or other petition under the Hindu Marriage Act or Special Marriage Act',
    fee: { kind: 'fixed', amount: 15 },
    provenance: prov('Schedule II, Article 14-A', '27 October 1956', ACT_1956, 'official'),
  },
  {
    id: 'complaint',
    group: 'Criminal',
    label: 'Complaint of a non-cognizable offence, including a cheque bounce complaint (section 138, NI Act)',
    fee: { kind: 'fixed', amount: 1.25 },
    provenance: prov('Schedule II, Article 1(b)', 'Per the 2013 judgment and 2006 handbook', JUDGMENT, 'official', 'Read in paragraph 421 of the High Court judgment and section 11.6 of the handbook.'),
  },
  {
    id: 'bail',
    group: 'Criminal',
    label: 'Bail application',
    hint: 'No fee if the person is in custody.',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'magistrate', label: 'Magistrate', amount: 1.25 },
        { id: 'sessions', label: 'Sessions court', amount: 1.5 },
        { id: 'high-court', label: 'High Court', amount: 2.65 },
      ],
    },
    provenance: prov('Schedule II', 'Per the 2013 judgment', JUDGMENT, 'official', 'Read in paragraph 417 of the High Court judgment.'),
  },
];

const refunds: readonly RefundRule[] = [
  {
    id: 'settlement-2026',
    event: 'Suit, counter-claim or appeal settled or compromised, at any stage',
    fraction: [1, 1],
    text: 'The whole fee comes back. It does not matter if the court helped. Mediation under section 89 of the Code of Civil Procedure is not needed either. The court issues a certificate and the Collector pays.',
    provenance: prov('Section 16 (new)', '6 March 2026', ACT_2026, 'official', 'On 21 September 2026 the High Court told courts to order this refund themselves, without a separate application.'),
  },
  {
    id: 'settlement-old',
    event: 'Private settlement before 6 March 2026 (old rule)',
    fraction: [1, 2],
    historical: true,
    text: 'Half the fee came back for a private settlement. The whole fee came back only when the court had sent the parties to settle under section 89. Whether the new full refund also reaches cases closed before 6 March 2026 is not settled.',
    provenance: prov('Section 16A (removed)', '11 February 2010 to 5 March 2026', ACT_2026, 'official', 'A Division Bench reference on the older cases was still pending in April 2026.'),
  },
];

export const DELHI: StateCourtFees = {
  slug: 'delhi',
  name: 'Delhi',
  published: true,
  verificationId: 'court-fee-delhi',
  law: {
    name: 'Court-fees Act, 1870, as it applies in Delhi',
    summary:
      'Delhi uses the central Court-fees Act 1870 with the old Punjab fee table of 1958. It has no Court Fees Act of its own.',
  },
  metaTitle: 'Delhi Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Delhi for a plaint, appeal or common filing. Full fee chart, worked examples and the 2026 refund rule, checked against the law.',
  firstLine:
    'Court fees in Delhi follow the old Punjab fee table of 1958. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'none',
    text: 'The value is rounded up to the top of its step. The fee itself is not rounded, so it can end in paise. No source says whether courts round the final fee to a rupee.',
  },
  scales: { main: PUNJAB_OLD_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: PLAINT,
  filings,
  refunds,
  traps: [
    {
      title: 'The 2012 slabs are not in force',
      text: 'A Delhi Act of 2012 raised fees to 2%, 3% and 4%. The Delhi High Court struck the whole Act down on 9 October 2013 and ordered refunds. The 2026 Delhi Gazette treats the old law as the law in force. Any site showing 2% to 4% slabs for Delhi is wrong.',
    },
    {
      title: 'Full refund when a case settles, from 6 March 2026',
      text: 'Since 6 March 2026 the whole court fee comes back when a suit, counter-claim or appeal is settled. Before that date only half came back for a private settlement.',
    },
    {
      title: 'There is no maximum fee',
      text: 'The fee keeps rising with the value. A claim of Rs. 1 crore pays Rs. 99,944.',
    },
    {
      title: 'A part of a step counts as a whole step',
      text: 'Above Rs. 50,000 each Rs. 5,000 or part adds Rs. 48.80. A claim of Rs. 4,00,001 pays Rs. 6,296.80, not Rs. 6,248.',
    },
    {
      title: 'Printed charts have typing errors',
      text: 'The official Delhi district court chart prints a few wrong amounts, for example Rs. 589.00 for Rs. 4,600. This calculator uses the formula, which matches the High Court chart row for row.',
    },
    {
      title: 'Fixed fees come from older sources',
      text: 'The only official Delhi fee chart found is the 2006 district court handbook. Fixed fees marked with it are from that handbook. A labour court petition has no court fee.',
    },
  ],
  notConfirmed: [
    'Writ petition under Article 226: sources disagree on the fee, so no amount is shown. Ask the High Court registry.',
    'Probate and letters of administration: sources disagree on the rates, so no amount is shown.',
    'Review application, caveat, appeal not from a decree, arbitration and rent control application: found only in a private copy.',
    'Motor accident claim petition: the only official figure is from 2006 and needs a recheck.',
    'The advocates welfare stamp on a vakalatnama: today\'s amount was not checked.',
    'Refund when an appeal succeeds against a rejected plaint, or on remand: found only in a private copy.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Printed in the official chart: Rs. 1,00,000 gives Rs. 3,320.00.' },
    { filingId: 'plaint', value: 400000, basis: 'Printed in the official chart and stated in words by the High Court.' },
    { filingId: 'plaint', value: 1000000, basis: 'Worked out from the official rule. Not printed in any chart.' },
    { filingId: 'plaint', value: 400001, basis: 'Worked out from the official rule. Shows that part of a step counts.' },
    { filingId: 'possession-sra6', value: 1000000, basis: 'Worked out from the official rule. Half of the Rs. 10 lakh plaint fee.' },
  ],
  checkpoints: [10000, 50000, 100000, 500000, 1000000, 5000000, 10000000],
};
