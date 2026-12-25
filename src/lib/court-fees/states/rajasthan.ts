import type { Filing, Provenance, RefundRule, StateCourtFees, ValueInput } from '../types';
import { prov, type Source } from './helpers';
import { RAJASTHAN_SCALE } from './scales';

const ACT: Source = {
  label: 'Rajasthan Court Fees and Suits Valuation Act 1961 (India Code)',
  url: 'https://indiacode.gov.in/server/api/core/bitstreams/643003a4-95b2-43b7-9ba7-ba5ceb5081de/content',
};
const ACT_2007: Source = {
  label: 'Rajasthan Finance Act 2007 (Act 4 of 2007), Gazette of 10 April 2007',
  url: 'https://law.rajasthan.gov.in/content/dam/law-justice/Law%20%26%20Legal%20Affairs%20Department/PDF/ActsRules/12-4.pdf',
};
const ACT_2020: Source = {
  label: 'Rajasthan Act 11 of 2020, Gazette of 30 March 2020',
  url: 'https://law.rajasthan.gov.in/content/dam/law-justice/Parliamentary%20affairs%20department%20rajasthan/Library/Act/Act-11of2020.pdf',
};

const act = (ref: string, inForce = 'As in the India Code text', note?: string): Provenance =>
  prov(ref, inForce, ACT, 'official', note);

const PLAINT = prov('Schedule I, Article 1 (substituted by Act 4 of 2007)', 'Gazette of 10 April 2007', ACT_2007, 'official');

const SUITS = 'Suits and appeals';
const SUCCESSION = 'Succession';
const FAMILY = 'Family and marriage';
const APPLICATIONS = 'Applications and petitions';
const CRIMINAL = 'Criminal';
const MV: ValueInput = { label: 'Market value of the property (Rs.)' };
/** Section 7(2): in the suits it lists, land with a settled rent rate is not valued at its sale price. */
const LAND_MV: ValueInput = {
  ...MV,
  help: 'For farm land, use 25 times the rent rate fixed at the last settlement, not the sale price. If its rent was never settled, use the rate for similar land nearby (section 7(2)).',
};
const CLAIM: ValueInput = { label: 'Value stated in the plaint (Rs.)' };

interface ScaleOptions {
  readonly hint?: string;
  readonly half?: boolean;
  readonly minFee?: number;
  readonly maxFee?: number;
}

/** A filing charged on the Article 1 scale. */
const onScale = (
  id: string,
  group: string,
  label: string,
  input: ValueInput,
  provenance: Provenance,
  { hint, half, minFee, maxFee }: ScaleOptions = {},
): Filing => ({
  id,
  group,
  label,
  ...(hint ? { hint } : {}),
  fee: {
    kind: 'scale',
    scale: 'main',
    input,
    ...(half ? { feeFraction: [1, 2] as const, feeFractionText: 'Half of that fee' } : {}),
    ...(minFee !== undefined ? { minFee } : {}),
    ...(maxFee !== undefined ? { maxFee } : {}),
  },
  provenance,
});

const FIXED_DATE = '3 November 1987';
const fixed = (id: string, group: string, label: string, amount: number, ref: string, inForce = FIXED_DATE): Filing => ({
  id,
  group,
  label,
  fee: { kind: 'fixed', amount },
  provenance: act(ref, inForce),
});

const choice = (
  id: string,
  group: string,
  label: string,
  question: string,
  options: readonly (readonly [string, string, number])[],
  provenance: Provenance,
): Filing => ({
  id,
  group,
  label,
  fee: { kind: 'choice', label: question, options: options.map(([optionId, text, amount]) => ({ id: optionId, label: text, amount })) },
  provenance,
});

const filings: readonly Filing[] = [
  onScale('plaint', SUITS, 'Plaint or appeal, by value', { label: 'Amount or value of the claim (Rs.)' }, PLAINT, {
    hint: 'Covers money suits and a written statement with a set-off or counter-claim. There is no maximum.',
  }),
  onScale(
    'defamation',
    SUITS,
    'Damages for defamation',
    { label: 'Damages claimed (Rs.)' },
    prov('Section 21 (substituted by Act 11 of 2020)', 'Assented 26 March 2020, in force at once', ACT_2020, 'official'),
    { maxFee: 25000 },
  ),
  fixed('fatal-accident', SUITS, 'Damages under the Fatal Accidents Act, plaint or appeal', 10, 'Section 21, proviso', 'As in the India Code text'),
  onScale('declaration-possession', SUITS, 'Declaration with possession', LAND_MV, act('Section 24(a)'), { minFee: 20 }),
  onScale(
    'declaration-injunction',
    SUITS,
    'Declaration with an injunction, immovable property',
    { ...LAND_MV, fraction: [1, 2], fractionText: 'Half of the market value' },
    act('Section 24(b)'),
    { minFee: 20 },
  ),
  onScale('declaration-only', SUITS, 'Declaration about property, with no other relief', MV, act('Section 24(d)'), { minFee: 20 }),
  onScale('declaration-other', SUITS, 'Any other declaration', CLAIM, act('Section 24(e)'), { minFee: 25 }),
  onScale(
    'injunction-title',
    SUITS,
    'Injunction about immovable property where title is denied',
    { ...LAND_MV, fraction: [1, 2], fractionText: 'Half of the market value', floor: 300 },
    act('Section 26(a)'),
  ),
  onScale('injunction-other', SUITS, 'Any other injunction, except exclusive-right cases', { ...CLAIM, floor: 400 }, act('Section 26(c)')),
  onScale(
    'possession-sra',
    SUITS,
    'Possession under the Specific Relief Act',
    { ...LAND_MV, fraction: [1, 2], fractionText: 'Half of the market value', floor: 200 },
    act('Section 28', 'As in the India Code text', 'The section still names section 9 of the 1877 Act.'),
  ),
  onScale('possession', SUITS, 'Possession of immovable property, not otherwise provided', LAND_MV, act('Section 29'), { minFee: 20 }),
  onScale('easement', SUITS, 'Easement', { ...CLAIM, floor: 200 }, act('Section 30')),
  onScale('specific-performance', SUITS, 'Specific performance of a contract of sale', { label: 'Sale consideration (Rs.)' }, act('Section 40(a)')),
  onScale(
    'eviction',
    SUITS,
    'Recovery of property from a tenant',
    { label: 'Premium plus rent for the year before the plaint (Rs.)' },
    act('Section 41(2)'),
  ),
  onScale('partition-share', SUITS, 'Partition, plaintiff excluded from possession', { label: "Market value of the plaintiff's share (Rs.)", help: LAND_MV.help }, act('Section 35(1)')),
  {
    id: 'partition-possession',
    group: SUITS,
    label: 'Partition, plaintiff in joint possession',
    fee: {
      kind: 'valueBands',
      input: { label: "Value of the plaintiff's share (Rs.)" },
      bands: [
        { upTo: 5000, fee: 30 },
        { upTo: 10000, fee: 100 },
        { upTo: null, fee: 200 },
      ],
    },
    provenance: act('Section 35(2)'),
  },
  {
    id: 'adoption',
    group: SUITS,
    label: 'Declaration about an adoption',
    fee: {
      kind: 'valueBands',
      input: { label: 'Market value of the property affected (Rs.)' },
      bands: [
        { upTo: 5000, fee: 50 },
        { upTo: 10000, fee: 100 },
        { upTo: null, fee: 500 },
      ],
    },
    provenance: act('Section 25'),
  },
  fixed('public-matter', SUITS, 'Suit under section 91 or 92 of the Code of Civil Procedure', 30, 'Section 43', 'As in the India Code text'),
  {
    id: 'not-otherwise-provided',
    group: SUITS,
    label: 'Suit not otherwise provided for',
    hint: 'At exactly Rs. 3,000 the text fits two rows. This uses Rs. 30.',
    fee: {
      kind: 'valueBands',
      input: { label: 'Amount or value in dispute (Rs.)' },
      bands: [
        { upTo: 1000, exclusive: true, fee: 10 },
        { upTo: 3000, fee: 30 },
        { upTo: 5000, fee: 100 },
        { upTo: 10000, fee: 200 },
        { upTo: null, fee: 300 },
      ],
    },
    provenance: act('Section 45'),
  },
  onScale(
    'land-acquisition',
    SUITS,
    'Land acquisition compensation appeal',
    { label: 'Difference between the award and your claim (Rs.)' },
    act('Section 46'),
  ),
  onScale('review', SUITS, 'Review of judgment', { label: 'Value of the relief sought in review (Rs.)' }, act('Schedule I, Article 5'), { half: true }),
  onScale(
    'succession-appeal',
    SUCCESSION,
    'Appeal against an order under the Indian Succession Act',
    { label: 'Amount or value in dispute (Rs.)' },
    act('Schedule I, Article 4'),
    { half: true },
  ),
  {
    id: 'probate',
    group: SUCCESSION,
    label: 'Probate or letters of administration (the grant)',
    hint: 'Nil up to Rs. 1,000. Above that, the rate applies to the whole value.',
    fee: {
      kind: 'wholeRate',
      input: { label: 'Value of the estate (Rs.)' },
      startsAt: 1,
      nilUpTo: 1000,
      bands: [
        { upTo: 5000, pct: 2 },
        { upTo: null, pct: 3 },
      ],
    },
    provenance: act('Schedule I, Article 6'),
  },
  {
    id: 'succession-certificate',
    group: SUCCESSION,
    label: 'Succession certificate',
    fee: {
      kind: 'wholeRate',
      input: { label: 'Debts and securities in the certificate (Rs.)' },
      startsAt: 1,
      bands: [
        { upTo: 5000, pct: 2 },
        { upTo: null, pct: 3 },
      ],
    },
    provenance: act('Schedule I, Article 7'),
  },
  choice('probate-application', SUCCESSION, 'Application for probate or letters of administration', 'Which application?', [
    ['india', 'To have effect throughout India', 25],
    ['small', 'Other, estate up to Rs. 1,000', 1],
    ['other', 'Other, estate above Rs. 1,000', 5],
  ], act('Schedule II, Article 11(j)')),
  fixed('matrimonial', FAMILY, 'Petition or appeal under the Hindu or Special Marriage Acts', 20, 'Schedule II, Article 1(v)'),
  fixed('divorce-act', FAMILY, 'Petition or appeal under the Indian Divorce Act', 20, 'Schedule II, Article 1(iii)'),
  fixed('muslim-marriage', FAMILY, 'Case under the Dissolution of Muslim Marriage Act', 20, 'Schedule II, Article 1(ii)'),
  fixed('writ', APPLICATIONS, 'High Court writ (not habeas corpus) or Article 227 petition', 25, 'Schedule II, Article 11(r)'),
  fixed('hc-application', APPLICATIONS, 'Other application to the High Court', 2, 'Schedule II, Article 11(s)'),
  choice('revision', APPLICATIONS, 'Civil revision in the High Court', 'Value of the suit', [
    ['small', 'Up to Rs. 1,000', 5],
    ['large', 'Above Rs. 1,000', 10],
  ], act('Schedule II, Article 11(p)', FIXED_DATE)),
  choice('injunction-application', APPLICATIONS, 'Temporary injunction, or arrest or attachment before judgment', 'Which court?', [
    ['other', 'Civil court other than the High Court', 1],
    ['high-court', 'High Court', 5],
  ], act('Schedule II, Article 11(g)', FIXED_DATE)),
  fixed('original-petition', APPLICATIONS, 'Original petition not otherwise provided for', 2, 'Schedule II, Article 11(k)'),
  fixed('application', APPLICATIONS, 'Application to a court, not otherwise provided for', 1, 'Schedule II, Article 11(f)'),
  fixed('caveat', APPLICATIONS, 'Caveat', 10, 'Schedule II, Article 18'),
  choice('vakalatnama', APPLICATIONS, 'Vakalatnama', 'Which court?', [
    ['other', 'Court other than the High Court', 1],
    ['high-court', 'High Court', 2],
  ], act('Schedule II, Article 16', FIXED_DATE)),
  fixed('complaint', CRIMINAL, 'Criminal complaint where police cannot arrest without warrant', 1, 'Schedule II, Article 11(e)'),
];

const refunds: readonly RefundRule[] = [
  {
    id: 'settlement',
    event: 'Court refers the suit to settlement under section 89 and it is settled',
    fraction: [1, 1],
    text: 'The plaintiff gets a certificate for the full fee paid on the plaint.',
    provenance: act('Section 65B (inserted by Act 19 of 2009)', 'Gazette of 11 September 2009'),
  },
  {
    id: 'time-barred',
    event: 'Appeal rejected as time-barred',
    fraction: [1, 2],
    text: 'Half the fee comes back.',
    provenance: act('Section 61(2)'),
  },
  {
    id: 'rejected',
    event: 'Plaint or appeal rejected under Order 7 Rule 11 or Order 41',
    fraction: null,
    text: 'The court may order all or part of the fee back.',
    provenance: act('Section 61(1)'),
  },
  {
    id: 'remand',
    event: 'Rejected case ordered to be received, or suit remanded',
    fraction: [1, 1],
    text: 'The court may return the full fee on the appeal. Not if the party caused the remand.',
    provenance: act('Section 62'),
  },
  {
    id: 'mistake',
    event: 'Fee paid by mistake',
    fraction: [1, 1],
    text: 'The fee is ordered to be refunded.',
    provenance: act('Section 63(2)'),
  },
];

export const RAJASTHAN: StateCourtFees = {
  slug: 'rajasthan',
  name: 'Rajasthan',
  published: true,
  verificationId: 'court-fee-rajasthan',
  law: {
    name: 'Rajasthan Court Fees and Suits Valuation Act, 1961',
    summary: 'Rajasthan has its own Court Fees and Suits Valuation Act of 1961. The plaint fee table dates from 2007.',
  },
  metaTitle: 'Rajasthan Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Rajasthan for a plaint, appeal or common filing. Full fee chart and worked examples, checked against the law.',
  firstLine: 'Court fees in Rajasthan rise by slabs with no maximum. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'rupee-up',
    text: 'A fraction of a rupee is rounded up to the next rupee (Schedule I, note 4).',
  },
  scales: { main: RAJASTHAN_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: PLAINT,
  filings,
  refunds,
  traps: [
    {
      title: 'A misprint at Rs. 1 crore',
      text: 'Clause (xiii) prints its upper limit as Rs. 50,00,000. The next clause shows it is Rs. 1,50,00,000. This page uses Rs. 1,50,00,000.',
    },
    {
      title: 'Defamation has its own maximum',
      text: 'A suit for defamation damages pays at most Rs. 25,000. Some copies of the Act still show the older section 21.',
    },
    {
      title: 'A cash refund has a small deduction',
      text: 'A refund paid in cash loses 6 paise for each rupee, under section 69. This does not apply where a court order was reversed in appeal.',
    },
  ],
  notConfirmed: [
    'Rajasthan Finance Acts of 2021 to 2026 were not opened one by one. No change to this Act is listed.',
    'Fixed fees are as printed from 1987. Ask the registry whether any notification has changed them.',
    'Arbitration fees in the Act name the repealed 1940 Act, so they are left out.',
  ],
  examples: [
    { filingId: 'plaint', value: 1000000, basis: 'The next clause prints this as its base amount.' },
    { filingId: 'plaint', value: 10000000, basis: 'The next clause prints this as its base amount.' },
    { filingId: 'defamation', value: 5000000, basis: 'Worked out from the text. The maximum applies.' },
  ],
  checkpoints: [15000, 50000, 100000, 500000, 1000000, 10000000, 50000000],
};
