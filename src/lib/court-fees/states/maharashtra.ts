import type { Filing, Provenance, RefundRule, StateCourtFees, ValueInput } from '../types';
import { prov, type Source } from './helpers';
import { MAHARASHTRA_CHEQUE_SCALE, MAHARASHTRA_PROBATE_SCALE, MAHARASHTRA_SCALE } from './scales';

const ACT: Source = {
  label: 'Maharashtra Court-fees Act 1959, text as on 9 May 2024 (India Code)',
  url: 'https://indiacode.gov.in/server/api/core/bitstreams/3d85e245-f1fa-4c98-b801-6d21f59a264d/content',
};
const NOTIFICATION_2017: Source = {
  label: 'Maharashtra notification of 17 June 2017 under section 43(2) (India Code)',
  url: 'https://indiacode.gov.in/server/api/core/bitstreams/5ef23bea-5cac-4adc-b352-aabba3028b82/content',
};
const act = (ref: string, inForce = 'As in the text as on 9 May 2024', note?: string): Provenance =>
  prov(ref, inForce, ACT, 'official', note);

const SINCE_2001 = '1 October 2001';
const PLAINT = act(
  'Schedule I, Article 1 (substituted by Mah. 18 of 2002)',
  SINCE_2001,
  'The Bombay High Court said on 25 August 2026 that the 2018 amending Act is not yet notified.',
);

const SUITS = 'Suits and appeals';
const SUCCESSION = 'Succession';
const FAMILY = 'Family and marriage';
const APPLICATIONS = 'Applications and petitions';
const CRIMINAL = 'Criminal';
const MV: ValueInput = { label: 'Market value of the property (Rs.)' };
/** Section 6(v): assessed land is not valued at market value in a possession suit. */
const LAND_HELP = 'Land that pays full survey assessment is valued at 40 or 80 times the assessment, not at market value (section 6(v)).';
const PROPERTY: ValueInput = { label: 'Value of the property (Rs.)', help: LAND_HELP };

interface ScaleOptions {
  readonly hint?: string;
  readonly part?: readonly [number, number];
  readonly partText?: string;
  readonly minFee?: number;
}

/** A filing charged on the Article 1 scale, in full or in part. */
const onScale = (
  id: string,
  group: string,
  label: string,
  input: ValueInput,
  provenance: Provenance,
  { hint, part, partText, minFee }: ScaleOptions = {},
): Filing => ({
  id,
  group,
  label,
  ...(hint ? { hint } : {}),
  fee: {
    kind: 'scale',
    scale: 'main',
    input,
    ...(part ? { feeFraction: part, feeFractionText: partText } : {}),
    ...(minFee !== undefined ? { minFee } : {}),
  },
  provenance,
});

const fixed = (id: string, group: string, label: string, amount: number, ref: string): Filing => ({
  id,
  group,
  label,
  fee: { kind: 'fixed', amount },
  provenance: act(ref),
});

const choice = (
  id: string,
  group: string,
  label: string,
  question: string,
  options: readonly (readonly [string, string, number])[],
  provenance: Provenance,
  hint?: string,
): Filing => ({
  id,
  group,
  label,
  ...(hint ? { hint } : {}),
  fee: { kind: 'choice', label: question, options: options.map(([optionId, text, amount]) => ({ id: optionId, label: text, amount })) },
  provenance,
});

const HALF = { part: [1, 2], partText: 'Half of that fee' } as const;

const filings: readonly Filing[] = [
  onScale('plaint', SUITS, 'Plaint or appeal, by value', { label: 'Amount or value of the claim (Rs.)' }, PLAINT, {
    hint: 'Covers money suits, appeals and cross objections. The fee never exceeds Rs. 3,00,000.',
  }),
  onScale('maintenance', SUITS, 'Maintenance suit', { label: 'Maintenance claimed for one year (Rs.)' }, act('Section 6(ii); Schedule I, Article 1')),
  onScale('possession', SUITS, 'Possession of a house or garden', MV, act('Section 6(v); Schedule I, Article 1')),
  onScale('partition', SUITS, 'Partition and separate possession of a share', { label: 'Value of the share claimed (Rs.)', help: LAND_HELP }, act('Section 6(vii); Schedule I, Article 1')),
  onScale('specific-performance', SUITS, 'Specific performance of a contract of sale', { label: 'Sale consideration (Rs.)' }, act('Section 6(xi)(a); Schedule I, Article 1')),
  onScale('eviction', SUITS, 'Recovery of property from a tenant', { label: 'Rent for the year before the plaint (Rs.)' }, act('Section 6(xii)(d); Schedule I, Article 1')),
  onScale(
    'monetary-relief',
    SUITS,
    'Injunction or other relief that has a money value',
    { label: 'Money gained or loss prevented (Rs.)' },
    act('Schedule I, Article 7'),
  ),
  onScale('declaration', SUITS, 'Declaration of title to immovable property, with no other relief', PROPERTY, act('Section 6(iv)(d)'), {
    part: [1, 4],
    partText: 'One fourth of that fee',
    minFee: 100,
    hint: 'Attachment cases and claims under a limited owner have their own rules, not covered here.',
  }),
  onScale('declaration-injunction', SUITS, 'Declaration of title with an injunction or other relief, not possession', PROPERTY, act('Section 6(iv)(d), provisos'), HALF),
  onScale('declaration-possession', SUITS, 'Declaration of title with possession', PROPERTY, act('Section 6(iv)(d), provisos')),
  onScale('void-sale', SUITS, 'Declaration that a sale or contract for sale is void', MV, act('Section 6(iv)(ha)'), HALF),
  onScale('own-alienation', SUITS, 'Set aside a sale or transfer you were a party to', { label: 'Value of the transfer to be set aside (Rs.)' }, act('Schedule I, Article 5')),
  onScale('possession-sra', SUITS, 'Possession under section 6 of the Specific Relief Act', PROPERTY, act('Schedule I, Article 2'), HALF),
  onScale(
    'fiduciary-possession',
    SUITS,
    'Possession between trustee and beneficiary, guardian and ward, spouses or similar',
    PROPERTY,
    act('Schedule I, Article 6'),
    HALF,
  ),
  choice('status', SUITS, 'Declaration of status, such as marriage, legitimacy or adoption', 'With other relief?', [
    ['only', 'Declaration only', 100],
    ['injunction', 'With an injunction or other relief', 150],
  ], act('Section 6(iv)(f)')),
  fixed('no-money-value', SUITS, 'Other declaration that cannot be valued in money', 200, 'Section 6(iv)(j): fee as if the value were Rs. 1,000'),
  onScale('review', SUITS, 'Review filed on or after the thirtieth day from the decree', { label: 'Value of the plaint or appeal (Rs.)' }, act('Schedule I, Article 8')),
  onScale(
    'land-acquisition',
    SUITS,
    'Land acquisition reference',
    { label: 'Difference between the award and your claim (Rs.)' },
    act('Schedule I, Article 15'),
    { ...HALF, minFee: 50 },
  ),
  onScale(
    'arbitration',
    SUITS,
    'Set aside or modify an award under the 1996 Arbitration Act, or appeal',
    { label: 'Amount of the award challenged (Rs.)' },
    act('Schedule I, Article 3A', 'Inserted by Mah. 9 of 2010'),
    HALF,
  ),
  {
    id: 'probate',
    group: SUCCESSION,
    label: 'Probate or letters of administration (the grant)',
    hint: 'Nil up to Rs. 1,000. The maximum is Rs. 75,000.',
    fee: { kind: 'scale', scale: 'probate', input: { label: 'Value of the estate (Rs.)' } },
    provenance: act('Schedule I, Article 10 (substituted by Mah. 34 of 1994)'),
  },
  {
    id: 'probate-application',
    group: SUCCESSION,
    label: 'Application for probate, administration or succession certificate',
    hint: 'This is the application only, not the fee on the grant or certificate.',
    fee: {
      kind: 'valueBands',
      input: { label: 'Value of the estate (Rs.)' },
      bands: [
        { upTo: 2000, fee: 10 },
        { upTo: 5000, fee: 30 },
        { upTo: null, fee: 50 },
      ],
    },
    provenance: act('Schedule II, Article 18(b) and (c)'),
  },
  fixed('matrimonial', FAMILY, 'Petition or appeal under the Hindu, Special or Parsi Marriage Acts', 100, 'Schedule II, Article 21'),
  fixed('divorce-act', FAMILY, 'Petition or appeal under the Indian Divorce Act', 100, 'Schedule II, Article 20'),
  choice('matrimonial-suit', FAMILY, 'Suit about marriage or custody', 'Which relief?', [
    ['annulment', 'Annulment of marriage', 100],
    ['dissolution', 'Dissolution of marriage', 100],
    ['custody', 'Custody of a minor', 75],
    ['restitution', 'Restitution of conjugal rights', 100],
    ['separation', 'Judicial separation', 100],
  ], act('Schedule II, Article 23(a) to (e)')),
  choice(
    'writ',
    APPLICATIONS,
    'High Court petition under Article 226 or 227',
    'Which kind?',
    [
      ['other', 'Article 226, not to enforce a fundamental right', 125],
      ['rights', 'Fundamental rights under Article 226, or Article 227', 250],
    ],
    prov('Schedule II, Article 1(f)(i) and (ii)', 'As in the text as on 9 May 2024', ACT, 'official', 'The 25 August 2026 High Court order confirms these still apply.'),
    'A joint petition pays per petitioner where each one benefits individually.',
  ),
  fixed('hc-application', APPLICATIONS, 'Other application to the High Court', 20, 'Schedule II, Article 1(f)(iii)'),
  fixed('application', APPLICATIONS, 'Application to a civil court below the principal civil court', 5, 'Schedule II, Article 1(a)'),
  fixed('revision', APPLICATIONS, 'Civil revision in the High Court', 50, 'Schedule II, Article 2'),
  choice('appeal-order', APPLICATIONS, 'Appeal from an order that is not a decree', 'Which court?', [
    ['other', 'Civil court other than the High Court', 5],
    ['high-court', 'High Court', 25],
  ], act('Schedule II, Article 13')),
  fixed('injunction-application', APPLICATIONS, 'Temporary injunction or attachment before judgment', 10, 'Schedule II, Article 35(a)'),
  fixed('ex-parte', APPLICATIONS, 'Set aside an ex parte decree', 5, 'Schedule II, Article 35(d)'),
  fixed('adjournment', APPLICATIONS, 'Adjournment application, civil or criminal', 10, 'Schedule II, Article 40'),
  choice('caveat', APPLICATIONS, 'Caveat', 'Which court?', [
    ['other', 'Court other than the High Court', 25],
    ['high-court', 'High Court', 50],
  ], act('Schedule II, Article 14')),
  choice('vakalatnama', APPLICATIONS, 'Vakalatnama', 'Which court?', [
    ['other', 'Court other than the High Court', 10],
    ['high-court', 'High Court', 15],
  ], act('Schedule II, Article 12')),
  {
    id: 'cheque-bounce',
    group: CRIMINAL,
    label: 'Cheque bounce complaint (section 138)',
    hint: 'The maximum is Rs. 1,50,000.',
    fee: { kind: 'scale', scale: 'cheque', input: { label: 'Amount of the cheque (Rs.)' } },
    provenance: act('Schedule I, Article 18 (inserted by Mah. 17 of 2008)', '1 July 2008'),
  },
  fixed('complaint', CRIMINAL, 'Other criminal complaint', 5, 'Schedule II, Article 1(c)'),
];

const refunds: readonly RefundRule[] = [
  {
    id: 'settlement',
    event: 'Suit settled before evidence, or appeal settled before effective hearing',
    fraction: [1, 2],
    noRefundUpTo: 25,
    text: 'Half the fee comes back. Claim within one year. Nothing comes back if the fee paid was Rs. 25 or less. If a Lok Adalat settles the case, the full fee comes back (Legal Services Authorities Act, section 21(1)).',
    provenance: act('Section 43(1)'),
  },
  {
    id: 'remand',
    event: 'Rejected appeal or plaint ordered to be received, or suit remanded',
    fraction: [1, 1],
    text: 'The full fee on the appeal comes back. A partial remand returns only the matching part.',
    provenance: act('Section 15'),
  },
  {
    id: 'cheque-returned',
    event: 'Cheque complaint returned to be filed in the proper court',
    fraction: [1, 1],
    text: 'The full fee comes back. It covers returns under the 2015 cheque law amendment. Claim within one year.',
    provenance: prov('Notification under section 43(2)', '17 June 2017', NOTIFICATION_2017, 'official'),
  },
  {
    id: 'review',
    event: 'Review succeeds on a mistake of law or fact',
    fraction: null,
    text: 'The fee above an ordinary application fee comes back. Fresh evidence that could have been produced earlier bars this.',
    provenance: act('Section 17'),
  },
];

export const MAHARASHTRA: StateCourtFees = {
  slug: 'maharashtra',
  name: 'Maharashtra',
  published: true,
  verificationId: 'court-fee-maharashtra',
  law: {
    name: 'Maharashtra Court-fees Act, 1959',
    summary:
      'Maharashtra has its own Court-fees Act of 1959. The old fee table applies, because the 2018 amending Act is not notified.',
  },
  metaTitle: 'Maharashtra Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Maharashtra for a plaint, appeal or common filing. Full fee chart and worked examples, checked against the law.',
  firstLine: 'Court fees in Maharashtra rise by slabs up to Rs. 3,00,000. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'none',
    text: 'Each part of a step counts as a full step. The fee never goes above Rs. 3,00,000.',
  },
  scales: { main: MAHARASHTRA_SCALE, probate: MAHARASHTRA_PROBATE_SCALE, cheque: MAHARASHTRA_CHEQUE_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: PLAINT,
  filings,
  refunds,
  traps: [
    {
      title: 'The maximum is Rs. 3,00,000, not Rs. 10,00,000',
      text: 'Many sites show the fees of the 2018 amending Act. That Act is not yet notified. The Bombay High Court said so on 25 August 2026.',
    },
    {
      title: 'The writ fee has not gone up to Rs. 1,250',
      text: 'The 2018 Act would raise the Rs. 250 writ fee to Rs. 1,250. The same High Court order held that Rs. 250 is payable now. An Article 226 petition that is not about a fundamental right pays Rs. 125.',
    },
  ],
  notConfirmed: [
    'A notification bringing the 2018 Act into force was not found. Check the date of the latest order.',
    'Whether the Rs. 75,000 probate maximum applies to a succession certificate. That certificate fee is left out.',
    'Review filed before the thirtieth day. Article 9 prints "thirteen day", so it is left out.',
    'The probate maximum for widows, the exemption for women litigants and the 2013 refund order were not read.',
    'Full refund on mediation is in the 2018 Act, which is not in force.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Printed in the Act.' },
    { filingId: 'plaint', value: 1500000, basis: 'Printed in the Act.' },
    { filingId: 'plaint', value: 50000000, basis: 'Worked out from the Act. The maximum applies.' },
  ],
  checkpoints: [1000, 50000, 100000, 500000, 1000000, 10000000, 50000000],
};
