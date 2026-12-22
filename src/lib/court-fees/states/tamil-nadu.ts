import type { Filing, Provenance, RefundRule, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { TN_SCALE } from './scales';

const ACT_2017: Source = {
  label: 'Tamil Nadu Act 6 of 2017, Government Gazette Extraordinary No. 36',
  url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2017/36_Ex_IV_2.pdf',
};
const START_2017: Source = {
  label: 'G.O. (2D) No. 47, Home (Cts-VIA), Gazette Extraordinary No. 52, 27 February 2017',
  url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2017/52_Ex_II_2.pdf',
};
const ACT_2021_18: Source = {
  label: 'Tamil Nadu Act 18 of 2021, Gazette Extraordinary No. 435',
  url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2021/435_Ex_IV_2.pdf',
};
const ACT_2020_30: Source = {
  label: 'Tamil Nadu Court Fees and Suits Valuation Act, 1955, copy noting Tamil Nadu Act 30 of 2020 (PRS)',
  url: 'https://prsindia.org/files/bills_acts/acts_states/tamil-nadu/1955/1955TN14.pdf',
};
const ACT_2021_20: Source = {
  label: 'Tamil Nadu Act 20 of 2021, Gazette Extraordinary No. 444',
  url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2021/444_Ex_IV_2.pdf',
};
const ACT_2024: Source = {
  label: 'Tamil Nadu Act 43 of 2024, Gazette Extraordinary No. 417',
  url: 'https://www.stationeryprinting.tn.gov.in/extraordinary/2024/417_Ex_IV_2_2024.pdf',
};
const BASE_TEXT: Source = {
  label: 'Consolidated Act as amended to 15 June 2003, on an eCourts site',
  url: 'https://cdnbbsr.s3waas.gov.in/s3ec04e3ea33961a7c5b1ec04d6c97aa3b/uploads/2023/10/2023102867.pdf',
};

const SINCE_2017 = '1 March 2017';
const o17 = (ref: string, note?: string): Provenance => prov(ref, SINCE_2017, ACT_2017, 'official', note);
const SECONDARY_NOTE =
  'Not yet confirmed from official text. Read from a compiled copy of the Act on an eCourts site, not from the Gazette.';
const s03 = (ref: string): Provenance => prov(ref, 'As in the Act amended to 15 June 2003', BASE_TEXT, 'secondary', SECONDARY_NOTE);

const GUIDELINE = 'The guideline value fixed under section 47-AA of the Stamp Act, on the date of the plaint.';

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: 'Suits and appeals',
    label: 'Plaint or appeal, by value',
    hint: 'A flat 3% of the value. Also covers a written statement with a set-off and a memorandum of appeal.',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Amount or value of the claim (Rs.)', help: 'The amount claimed, or the value you state for the relief.' },
    },
    provenance: o17('Schedule I, Article 1; section 21-A'),
  },
  {
    id: 'declaration-possession',
    group: 'Suits and appeals',
    label: 'Declaration with possession',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: GUIDELINE, floor: 5000 },
    },
    provenance: o17('Section 25(a); section 7', 'The floor of Rs. 5,000 applies if the value is lower.'),
  },
  {
    id: 'declaration-injunction',
    group: 'Suits and appeals',
    label: 'Declaration with an injunction, immovable property',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: {
        label: 'Market value of the property (Rs.)',
        help: GUIDELINE,
        fraction: [1, 2],
        fractionText: 'Half of the market value',
        floor: 5000,
      },
    },
    provenance: o17('Section 25(b); section 7', 'The floor of Rs. 5,000 applies if the value is lower.'),
  },
  {
    id: 'declaration-other',
    group: 'Suits and appeals',
    label: 'Any other declaration',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Value stated in the plaint (Rs.)', floor: 5000 },
    },
    provenance: o17('Section 25(d)', 'The floor of Rs. 5,000 applies if the value is lower.'),
  },
  {
    id: 'possession',
    group: 'Suits and appeals',
    label: 'Suit for possession (not under section 6 of the Specific Relief Act)',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: GUIDELINE, floor: 5000 },
    },
    provenance: o17('Section 30', 'The floor of Rs. 5,000 applies if the value is lower.'),
  },
  {
    id: 'partition-possession',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff in joint possession',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'high-court', label: 'High Court', amount: 10000 },
        { id: 'other', label: 'Any other court', amount: 5000 },
      ],
    },
    provenance: o17('Section 37(2)'),
  },
  {
    id: 'injunction-title',
    group: 'Suits and appeals',
    label: 'Injunction where the defendant denies your title',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: GUIDELINE, fraction: [1, 2], fractionText: 'Half of the market value', floor: 750 },
    },
    provenance: s03('Section 27(a)'),
  },
  {
    id: 'injunction-other',
    group: 'Suits and appeals',
    label: 'Any other injunction',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Value stated in the plaint (Rs.)', floor: 1000 },
    },
    provenance: s03('Section 27(c)'),
  },
  {
    id: 'possession-sra',
    group: 'Suits and appeals',
    label: 'Suit for possession under section 6 of the Specific Relief Act',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the property (Rs.)', help: GUIDELINE, fraction: [1, 2], fractionText: 'Half of the market value', floor: 800 },
    },
    provenance: s03('Section 29'),
  },
  {
    id: 'partition-share',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff out of possession',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { label: 'Market value of the plaintiff\'s share (Rs.)', help: GUIDELINE },
    },
    provenance: s03('Section 37(1)'),
  },
  {
    id: 'appeal-order',
    group: 'Suits and appeals',
    label: 'Appeal from an order',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'lower', label: 'Courts other than the High Court', amount: 100 },
        { id: 'high-court', label: 'High Court, including a writ appeal', amount: 1500 },
        { id: 'commercial', label: 'Appeal from a Commercial Court (section 13(1-A))', amount: 2000 },
      ],
    },
    provenance: prov(
      'Schedule II, Article 3',
      '1 March 2017; High Court Rs. 1,500 by Act 20 of 2021 (start date set by notification); commercial appeals from 5 April 2023',
      ACT_2021_20,
      'official',
      'Acts 6 of 2017, 20 of 2021 and 43 of 2024 were read. That a writ appeal pays the High Court fee is from the statement of objects of the 2021 Bill.',
    ),
  },
  {
    id: 'ip-appeal',
    group: 'Suits and appeals',
    label: 'Appeal to the Intellectual Property Division of the High Court',
    fee: {
      kind: 'choice',
      label: 'Which law?',
      options: [
        { id: 'tm-patent', label: 'Trade marks or patents', amount: 10000 },
        { id: 'other-ip', label: 'Copyright, geographical indications or plant varieties', amount: 5000 },
      ],
    },
    provenance: prov('Schedule II, Article 3(ii)(B)', 'Deemed from 5 April 2023', ACT_2024, 'official'),
  },
  {
    id: 'probate',
    group: 'Succession',
    label: 'Probate or letters of administration (the grant)',
    fee: {
      kind: 'percent',
      pct: 3,
      cap: 25000,
      input: { label: 'Value of the estate (Rs.)' },
    },
    provenance: o17('Schedule I, Article 6'),
  },
  {
    id: 'succession-certificate',
    group: 'Succession',
    label: 'Succession certificate',
    fee: {
      kind: 'percent',
      pct: 3,
      cap: 25000,
      input: { label: 'Debts and securities in the certificate (Rs.)' },
    },
    provenance: prov('Schedule I, Article 7', '23 September 2021', ACT_2021_18, 'official'),
  },
  {
    id: 'arbitration-award',
    group: 'Arbitration',
    label: 'Set aside an arbitral award, or enforce a foreign award',
    fee: {
      kind: 'percent',
      pct: 3,
      cap: 100000,
      input: { label: 'Value for jurisdiction (Rs.)' },
    },
    provenance: o17('Schedule II, Article 4'),
  },
  {
    id: 'arbitration-application',
    group: 'Arbitration',
    label: 'Application under the Arbitration and Conciliation Act',
    fee: {
      kind: 'percent',
      pct: 3,
      cap: 100000,
      input: { label: 'Value of the subject matter (Rs.)' },
    },
    provenance: o17('Schedule II, Article 11(m)'),
  },
  {
    id: 'writ',
    group: 'Applications and petitions',
    label: 'Writ petition under Article 226 (not habeas corpus)',
    fee: { kind: 'fixed', amount: 750 },
    provenance: prov('Schedule II, Article 11(r)(i)', 'Act 20 of 2021, start date set by notification (Rs. 1,000 from 1 March 2017)', ACT_2021_20, 'official'),
  },
  {
    id: 'article-227',
    group: 'Applications and petitions',
    label: 'Petition under Article 227',
    fee: { kind: 'fixed', amount: 500 },
    provenance: o17('Schedule II, Article 11(r)(ii)'),
  },
  {
    id: 'revision',
    group: 'Applications and petitions',
    label: 'Civil revision petition',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'high-court', label: 'High Court', amount: 200 },
        { id: 'district', label: 'District Court', amount: 200 },
      ],
    },
    provenance: o17('Schedule II, Article 11(o) and 11(p)'),
  },
  {
    id: 'application',
    group: 'Applications and petitions',
    label: 'Application or petition',
    fee: {
      kind: 'choice',
      label: 'Which application?',
      options: [
        { id: 'general', label: 'Application or petition to any court, not covered elsewhere', amount: 20 },
        { id: 'attachment', label: 'Arrest or attachment before judgment, or temporary injunction', amount: 20 },
        { id: 'section-47', label: 'Section 47 or Order 21 rules 58 and 90', amount: 20 },
        { id: 'high-court', label: 'Other application to the High Court', amount: 20 },
      ],
    },
    provenance: o17('Schedule II, Article 11(g), (h), (i) and (s)'),
  },
  {
    id: 'original-petition-hc',
    group: 'Applications and petitions',
    label: 'Original petition in the High Court',
    fee: { kind: 'fixed', amount: 50 },
    provenance: prov('Schedule II, Article 11(l)(iii)(A)', 'Restated from 5 April 2023', ACT_2024, 'official', 'Original petitions in the Intellectual Property Division pay Rs. 10,000 or Rs. 5,000 instead.'),
  },
  {
    id: 'original-petition-lower',
    group: 'Applications and petitions',
    label: 'Original petition in a lower court',
    fee: {
      kind: 'choice',
      label: 'Which court?',
      options: [
        { id: 'munsif', label: 'District Munsif Court', amount: 10 },
        { id: 'district', label: 'City Civil, Sub or District Court', amount: 25 },
      ],
    },
    provenance: s03('Schedule II, Article 11(l)(i) and (ii)'),
  },
  {
    id: 'vakalath',
    group: 'Applications and petitions',
    label: 'Vakalath, any court',
    hint: 'Advocate welfare fund stamps come from a different Act and are not included.',
    fee: { kind: 'fixed', amount: 10 },
    provenance: o17('Schedule II, Article 16'),
  },
  {
    id: 'caveat',
    group: 'Applications and petitions',
    label: 'Caveat',
    fee: { kind: 'fixed', amount: 20 },
    provenance: o17('Schedule II, Article 18'),
  },
  {
    id: 'memo-appearance',
    group: 'Criminal',
    label: 'Memo of appearance in a criminal court, including the High Court',
    fee: { kind: 'fixed', amount: 10 },
    provenance: o17('Schedule II, Article 19'),
  },
  {
    id: 'cheque-bounce',
    group: 'Criminal',
    label: 'Cheque bounce complaint (section 138)',
    hint: 'Half a percent of the cheque amount, at most Rs. 10,000.',
    fee: {
      kind: 'percent',
      pct: 0.5,
      cap: 10000,
      input: { label: 'Amount of the cheque (Rs.)' },
    },
    provenance: o17('Schedule II, Article 20'),
  },
  {
    id: 'matrimonial-other',
    group: 'Matrimonial',
    label: 'Petition under the Divorce Act, Parsi Act, Muslim Marriages Act or Converts\' Marriage Dissolution Act',
    hint: 'Any damages claimed also pay the main scale fee.',
    fee: { kind: 'fixed', amount: 50 },
    provenance: s03('Schedule II, Article 1'),
  },
];

const refunds: readonly RefundRule[] = [
  {
    id: 'settled-before-evidence',
    event: 'Suit dismissed as settled out of court before any evidence is recorded',
    fraction: [1, 1],
    text: 'The full amount of all fees paid comes back. Before 1 March 2017 it was half.',
    provenance: o17('Section 69'),
  },
  {
    id: 'section-89',
    event: 'Court refers the parties to arbitration, conciliation, Lok Adalat or mediation (section 89)',
    fraction: [1, 1],
    text: 'The fee is refunded upon the reference. The parties do not have to wait for a settlement.',
    provenance: o17('Section 69-A (replaced)'),
  },
  {
    id: 'review',
    event: 'Review succeeds for an error apparent',
    fraction: null,
    text: 'The fee comes back, less the application fee under Article 11(g) and 11(s).',
    provenance: prov('Section 68', 'Cross-reference corrected 14 May 2020', ACT_2020_30, 'official'),
  },
  {
    id: 'rejected-delay',
    event: 'Plaint or appeal rejected for delay in re-presentation or an unpaid deficit',
    fraction: [1, 1],
    text: 'The full fee paid comes back.',
    provenance: s03('Section 66(1)'),
  },
  {
    id: 'time-barred',
    event: 'Appeal rejected as time-barred',
    fraction: [1, 2],
    text: 'Half the fee comes back.',
    provenance: s03('Section 66(2)'),
  },
  {
    id: 'remand',
    event: 'Appeal allowed and the case sent back (remand)',
    fraction: [1, 1],
    text: 'The full fee on the appeal comes back, at the court\'s direction. It does not if the party caused the remand.',
    provenance: s03('Section 67'),
  },
  {
    id: 'mistake',
    event: 'Fee paid by mistake',
    fraction: [1, 1],
    text: 'The fee comes back.',
    provenance: s03('Section 70'),
  },
];

export const TAMIL_NADU: StateCourtFees = {
  slug: 'tamil-nadu',
  name: 'Tamil Nadu',
  published: true,
  verificationId: 'court-fee-tamil-nadu',
  law: {
    name: 'Tamil Nadu Court-fees and Suits Valuation Act, 1955',
    summary:
      'Tamil Nadu has its own Court-fees and Suits Valuation Act of 1955. Since 1 March 2017 a plaint or appeal pays a flat 3% of the value.',
  },
  metaTitle: 'Tamil Nadu Court Fee Calculator and Chart',
  metaDescription:
    'Work out court fees in Tamil Nadu: a flat 3% on plaints and appeals since 2017. Fixed fees, refunds and worked examples, checked against the law.',
  firstLine:
    'Court fees in Tamil Nadu are a flat 3% of the value of a plaint or appeal. There are no slabs and no maximum. This has been so since 1 March 2017.',
  rounding: {
    mode: 'rupee-up',
    text: 'Section 21-A rounds any fraction of a rupee up to the next rupee. A fee of Rs. 999.99 is paid as Rs. 1,000.',
  },
  scales: { main: TN_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: prov(
    'Schedule I, Article 1; section 21-A',
    SINCE_2017,
    START_2017,
    'official',
    'Act 6 of 2017 read from the Gazette. Later Acts (30 of 2020, 18 and 20 of 2021, 43 of 2024) do not change the 3% in Article 1.',
  ),
  filings,
  refunds,
  traps: [
    {
      title: 'A flat 3% since 1 March 2017',
      text: 'On 1 March 2017 Tamil Nadu replaced its slabs with a flat 3% of the value. There is no minimum and no maximum. Any Tamil Nadu fee table with slabs is out of date.',
    },
    {
      title: 'Fractions of a rupee round up',
      text: 'Section 21-A rounds any fraction of a rupee up to the next rupee. A claim of Rs. 33,333 pays Rs. 1,000, not Rs. 999.99.',
    },
    {
      title: 'Property is valued at the guideline value',
      text: 'The market value of immovable property is the guideline value under section 47-AA of the Stamp Act. Use the value on the date of the plaint. A lower figure needs stated reasons.',
    },
    {
      title: 'Some fees have a maximum',
      text: 'Probate and succession certificate fees stop at Rs. 25,000. A cheque bounce complaint pays at most Rs. 10,000. Arbitration fees stop at Rs. 1,00,000. The main plaint and appeal fee has no maximum.',
    },
    {
      title: 'Full refund when a suit settles before evidence',
      text: 'Since 1 March 2017 the full fee comes back if a suit is dismissed as settled before evidence. It used to be half. When the court refers the parties to mediation or Lok Adalat, the fee is refunded on the reference.',
    },
    {
      title: 'The writ fee fell in 2021',
      text: 'A writ petition under Article 226 pays Rs. 750 under Act 20 of 2021. It was Rs. 1,000 from 1 March 2017.',
    },
  ],
  notConfirmed: [
    'Suits on the Original Side of the Madras High Court: older cases say separate High Court rules applied. Left out until checked.',
    'Hindu Marriage Act and Special Marriage Act petitions in Family Courts: the fee comes from other rules. They were not read.',
    'Advocate welfare fund stamps on a vakalath: a different Act, not researched.',
    'Lok Adalat refunds under the Legal Services Authorities Act, and section 16 of the central Court-fees Act: not read.',
    'Items marked "Not yet confirmed from official text" come from a copy of the Act on an eCourts site. They were not read in the Gazette. Rules unchanged since 2003 fall in this group.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Worked out from the Act. No official example was found.' },
    { filingId: 'plaint', value: 33333, basis: 'Worked out from the Act. Shows the round up: Rs. 999.99 is paid as Rs. 1,000.' },
    { filingId: 'declaration-possession', value: 1000, basis: 'Worked out from the Act. The Rs. 5,000 floor applies.' },
    { filingId: 'cheque-bounce', value: 2500000, basis: 'Worked out from the Act. 0.5% would be Rs. 12,500, so the Rs. 10,000 maximum applies.' },
    { filingId: 'probate', value: 1000000, basis: 'Worked out from the Act. 3% would be Rs. 30,000, so the Rs. 25,000 maximum applies.' },
  ],
  checkpoints: [10000, 33333, 100000, 500000, 1000000, 5000000, 10000000],
};
