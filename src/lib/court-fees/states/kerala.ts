import type { Filing, Provenance, RefundRule, StateCourtFees } from '../types';
import { prov, type Source } from './helpers';
import { KERALA_SCALE } from './scales';

const PRINCIPAL: Source = {
  label: 'Kerala Court Fees and Suits Valuation Act 1959, consolidated to Act 5 of 2019 (India Code)',
  url: 'https://indiacode.gov.in/handle/123456789/565434',
};
const FINANCE_2025: Source = {
  label: 'Kerala Finance Act 2025 (Act 3 of 2025), section 2',
  url: 'https://keralataxes.gov.in/wp-content/uploads/2018/04/THE_KERALA_FINANCEACT_2025.pdf',
};

const FINANCE_2013: Source = {
  label: 'Kerala Finance Act 2013 (Act 29 of 2013), section 5',
  url: 'https://keralataxes.gov.in/wp-content/uploads/2018/04/FIN.ACT_.13R.pdf',
};

const f25 = (ref: string, note?: string): Provenance =>
  prov(ref, '1 April 2025', FINANCE_2025, 'official', note);
const p03 = (ref: string): Provenance =>
  prov(ref, 'Since 26 October 2002', PRINCIPAL, 'official', 'Same text in the India Code copy of 9 December 2020. No later Finance Act changed it.');

const MV = { label: 'Market value of the property (Rs.)', help: 'Agricultural land: ten times annual gross profits, less assessment. Buildings: ten times the rental value in the local authority register. If none is entered, market value.' };
const COURT_LEVEL = 'Which court?';
const TRUST_HINT = 'Only for suits between trustees, rival claimants to that office, or a trustee and a former trustee. Not for a suit against an outsider.';

const filings: readonly Filing[] = [
  {
    id: 'plaint',
    group: 'Suits and appeals',
    label: 'Plaint or appeal, by value',
    hint: 'A plaint pays one tenth at filing and the rest later. An appeal pays one third at admission.',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Amount or value of the claim (Rs.)' } },
    provenance: prov('Schedule I, Article 1', 'Since 26 October 2002; not changed in 2025', PRINCIPAL, 'official', 'The Advocate General told the Kerala High Court so, and the petitioner accepted it. Judgment of 31 October 2025, paragraphs 13 and 14.'),
  },
  {
    id: 'compensation',
    group: 'Suits and appeals',
    label: 'Compensation for bodily injury or death caused by a criminal act, grievous hurt, malicious prosecution or defamation',
    fee: { kind: 'percent', pct: 1, input: { label: 'Compensation claimed (Rs.)' } },
    provenance: f25('Schedule I, Article 1A'),
  },
  {
    id: 'declaration-possession',
    group: 'Suits and appeals',
    label: 'Declaration with possession',
    fee: { kind: 'scale', scale: 'main', input: { ...MV, floor: 5000 } },
    provenance: f25('Section 25(a)', 'The floor was Rs. 1,000 before.'),
  },
  {
    id: 'declaration-injunction',
    group: 'Suits and appeals',
    label: 'Declaration with an injunction, immovable property',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { ...MV, fraction: [1, 2], fractionText: 'Half of the market value', floor: 5000 },
    },
    provenance: f25('Section 25(b)', 'The floor was Rs. 1,000 before.'),
  },
  {
    id: 'injunction-title',
    group: 'Suits and appeals',
    label: 'Injunction where title is denied or in issue',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { ...MV, fraction: [1, 2], fractionText: 'Half of the market value', floor: 2500 },
    },
    provenance: f25('Section 27(a)', 'The floor was Rs. 500 before.'),
  },
  {
    id: 'injunction-other',
    group: 'Suits and appeals',
    label: 'Any other injunction',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Value stated in the plaint (Rs.)', floor: 2500 } },
    provenance: f25('Section 27(c)'),
  },
  {
    id: 'possession-sra',
    group: 'Suits and appeals',
    label: 'Possession under section 6 of the Specific Relief Act',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { ...MV, fraction: [1, 3], fractionText: 'One third of the market value', floor: 10000 },
    },
    provenance: f25('Section 29 (replaced)'),
  },
  {
    id: 'possession',
    group: 'Suits and appeals',
    label: 'Possession, not otherwise provided',
    fee: { kind: 'scale', scale: 'main', input: { ...MV, floor: 20000 } },
    provenance: f25('Section 30', 'The floor was Rs. 1,000 before.'),
  },
  {
    id: 'easement',
    group: 'Suits and appeals',
    label: 'Easement',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Value stated in the plaint (Rs.)', floor: 5000 } },
    provenance: f25('Section 31'),
  },
  {
    id: 'accounts',
    group: 'Suits and appeals',
    label: 'Accounts',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Amount estimated (Rs.)', floor: 5000 } },
    provenance: f25('Section 35(1)'),
  },
  {
    id: 'trust',
    group: 'Suits and appeals',
    label: 'Trust property that has a market value',
    hint: TRUST_HINT,
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { ...MV, fraction: [1, 5], fractionText: 'One fifth of the market value' },
      maxFee: 5000,
    },
    provenance: f25('Section 28', 'The 2025 change is applied to the 2020 India Code wording. No later official consolidation exists.'),
  },
  {
    id: 'trust-no-value',
    group: 'Suits and appeals',
    label: 'Trust property with no market value',
    hint: `The fee is worked out on a value of Rs. 10,000. ${TRUST_HINT}`,
    fee: { kind: 'fixed', amount: 400 },
    provenance: f25('Section 28', 'Rs. 400 is the plaint fee on Rs. 10,000.'),
  },
  {
    id: 'partition-share',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff excluded from possession',
    fee: { kind: 'scale', scale: 'main', input: { label: 'Market value of the plaintiff\'s share (Rs.)' } },
    provenance: p03('Section 37(1)'),
  },
  {
    id: 'partition-possession',
    group: 'Suits and appeals',
    label: 'Partition, plaintiff in joint possession',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'munsiff', label: 'Munsiff Court', amount: 500 },
        { id: 'sub-district', label: 'Sub or District Court', amount: 2000 },
      ],
    },
    provenance: f25('Section 37(2)', 'The fees were Rs. 50 and Rs. 300 before.'),
  },
  {
    id: 'survey-boundaries',
    group: 'Suits and appeals',
    label: 'Survey and boundaries',
    fee: {
      kind: 'scale',
      scale: 'main',
      input: { ...MV, fraction: [1, 2], fractionText: 'Half of the market value', floor: 5000 },
    },
    provenance: f25('Section 45'),
  },
  {
    id: 'revenue-register',
    group: 'Suits and appeals',
    label: 'Alter an entry in a revenue register',
    fee: { kind: 'fixed', amount: 75 },
    provenance: f25('Section 46'),
  },
  {
    id: 'ss-91-92',
    group: 'Suits and appeals',
    label: 'Suit under section 91 or 92 of the Code of Civil Procedure',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'munsiff', label: 'Munsiff Court', amount: 500 },
        { id: 'sub-district', label: 'Sub or District Court', amount: 1000 },
      ],
    },
    provenance: f25('Section 47'),
  },
  {
    id: 'not-otherwise-provided',
    group: 'Suits and appeals',
    label: 'Suit not otherwise provided for',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'revenue', label: 'Revenue Court', amount: 125 },
        { id: 'munsiff', label: 'Munsiff Court', amount: 250 },
        { id: 'sub-small', label: 'Sub or District Court, value up to Rs. 25,000', amount: 1000 },
        { id: 'sub-large', label: 'Sub or District Court, value above Rs. 25,000', amount: 2000 },
      ],
    },
    provenance: f25('Section 50'),
  },
  {
    id: 'probate',
    group: 'Succession',
    label: 'Probate or letters of administration (the grant)',
    hint: 'Above Rs. 1 crore the Act charges half a percent on the whole value, so the fee drops at the threshold.',
    fee: {
      kind: 'wholeRate',
      input: { label: 'Value of the estate (Rs.)' },
      startsAt: 1,
      bands: [
        { upTo: 1_00_00_000, pct: 1 },
        { upTo: null, pct: 0.5 },
      ],
    },
    provenance: p03('Schedule I, Article 6'),
  },
  {
    id: 'succession-certificate',
    group: 'Succession',
    label: 'Succession certificate',
    hint: 'Above Rs. 1 crore the Act charges half a percent on the whole value, so the fee drops at the threshold.',
    fee: {
      kind: 'wholeRate',
      input: { label: 'Debts and securities in the certificate (Rs.)' },
      startsAt: 1,
      bands: [
        { upTo: 1_00_00_000, pct: 1 },
        { upTo: null, pct: 0.5 },
      ],
    },
    provenance: p03('Schedule I, Article 7'),
  },
  {
    id: 'family-petition',
    group: 'Family court',
    label: 'Family court petition or counter-claim for property claims',
    fee: {
      kind: 'valueBands',
      input: { label: 'Total claim, after deducting the dwelling house (Rs.)' },
      bands: [
        { upTo: 5_00_000, fee: 200 },
        { upTo: 20_00_000, fee: 500 },
        { upTo: 50_00_000, fee: 1000 },
        { upTo: 1_00_00_000, fee: 2000 },
        { upTo: null, fee: 5000 },
      ],
    },
    provenance: prov('Schedule II, Article 16(a)', 'Schedule replaced 1 April 2025', FINANCE_2025, 'official'),
  },
  {
    id: 'family-appeal',
    group: 'Family court',
    label: 'Family court appeal to the High Court (section 19)',
    fee: {
      kind: 'valueBands',
      input: { label: 'Total claim, after deducting the dwelling house (Rs.)' },
      bands: [
        { upTo: 5_00_000, fee: 100 },
        { upTo: 20_00_000, fee: 250 },
        { upTo: 50_00_000, fee: 500 },
        { upTo: 1_00_00_000, fee: 1000 },
        { upTo: null, fee: 2500 },
      ],
    },
    provenance: f25('Schedule II, Article 16(b)'),
  },
  {
    id: 'cheque-bounce',
    group: 'Criminal',
    label: 'Cheque bounce complaint (section 138)',
    fee: {
      kind: 'valueBands',
      input: { label: 'Amount of the cheque (Rs.)' },
      bands: [
        { upTo: 50000, fee: 250 },
        { upTo: 2_00_000, fee: 500 },
        { upTo: 5_00_000, fee: 750 },
        { upTo: 10_00_000, fee: 1000 },
        { upTo: 20_00_000, fee: 2000 },
        { upTo: 50_00_000, fee: 5000 },
        { upTo: null, fee: 10000 },
      ],
    },
    provenance: f25('Schedule II, Article 17(a)'),
  },
  {
    id: 'cheque-appeal',
    group: 'Criminal',
    label: 'Cheque bounce appeal or revision',
    fee: {
      kind: 'valueBands',
      input: { label: 'Amount of the cheque (Rs.)' },
      bands: [
        { upTo: 2_00_000, fee: 500 },
        { upTo: null, fee: 1000 },
      ],
    },
    provenance: f25('Schedule II, Article 17(b) and (c)'),
  },
  {
    id: 'arbitration-award',
    group: 'Arbitration',
    label: 'Application to set aside an arbitral award',
    fee: { kind: 'percent', pct: 1, input: { label: 'Principal amount of the award (Rs.)' } },
    provenance: f25('Schedule II, Article 9(n)'),
  },
  {
    id: 'arbitration-appeal',
    group: 'Arbitration',
    label: 'Arbitration appeal against a section 34 order',
    fee: { kind: 'percent', pct: 1, input: { label: 'Amount of the award (Rs.)' } },
    provenance: f25('Schedule II, Article 2(i)'),
  },
  {
    id: 'appeal-order',
    group: 'Applications and petitions',
    label: 'Appeal from an order (CMA) to a court other than the High Court',
    fee: { kind: 'fixed', amount: 50 },
    provenance: f25('Schedule II, Article 1(i)'),
  },
  {
    id: 'application',
    group: 'Applications and petitions',
    label: 'Application or petition (interlocutory)',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'other', label: 'Courts other than the High Court, Sub or District Court, per petitioner', amount: 20 },
        { id: 'sub-district', label: 'Sub or District Court, per petitioner', amount: 30 },
      ],
    },
    provenance: f25('Schedule II, Article 9(g)'),
  },
  {
    id: 'original-petition',
    group: 'Applications and petitions',
    label: 'Original petition',
    hint: 'Writ petitions are filed under the High Court head. The Act does not use the word "writ", so that mapping is inferred.',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'munsiff-small-cause', label: 'Munsiff Court, under the Small Cause Courts Act', amount: 50 },
        { id: 'munsiff', label: 'Munsiff Court, other', amount: 125 },
        { id: 'sub-district', label: 'Sub or District Court', amount: 250 },
        { id: 'high-court', label: 'High Court, per petitioner', amount: 500 },
      ],
    },
    provenance: f25('Schedule II, Article 9(m)', 'That a writ petition pays the High Court rate is inferred from the article and its PIL proviso. No High Court notice was found.'),
  },
  {
    id: 'caveat',
    group: 'Applications and petitions',
    label: 'Caveat',
    fee: { kind: 'fixed', amount: 250 },
    provenance: f25('Schedule II, Article 14'),
  },
  {
    id: 'vakalath',
    group: 'Applications and petitions',
    label: 'Vakalath',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'other', label: 'Courts other than the High Court', amount: 25 },
        { id: 'high-court', label: 'High Court', amount: 50 },
      ],
    },
    provenance: f25('Schedule II, Article 12'),
  },
  {
    id: 'anticipatory-bail',
    group: 'Criminal',
    label: 'Anticipatory bail, per petitioner',
    hint: 'Each later petition pays half.',
    fee: {
      kind: 'choice',
      label: COURT_LEVEL,
      options: [
        { id: 'high-court', label: 'High Court', amount: 500 },
        { id: 'sessions', label: 'Sessions Court', amount: 250 },
      ],
    },
    provenance: f25('Schedule II, Article 18(a)'),
  },
];

const refunds: readonly RefundRule[] = [
  {
    id: 'section-69a',
    event: 'Suit or appeal settled through mediation, Lok Adalat or another mode under section 89 CPC',
    fraction: [1, 1],
    text: 'The full court fee on the plaint, appeal or other proceeding comes back. Interlocutory matters are excluded.',
    provenance: prov('Section 69A, inserted by the Kerala Finance Act 2013 (Act 29 of 2013)', '1 April 2013', FINANCE_2013, 'official'),
  },
  {
    id: 'rejected-delay',
    event: 'Plaint or appeal rejected for delay in re-presentation or an unpaid deficit',
    fraction: [1, 1],
    text: 'The full fee paid comes back.',
    provenance: p03('Section 66(1)'),
  },
  {
    id: 'time-barred',
    event: 'Appeal rejected as time-barred',
    fraction: [1, 2],
    text: 'Half the fee comes back.',
    provenance: p03('Section 66(2)'),
  },
  {
    id: 'remand',
    event: 'Appeal allowed and the case sent back (remand)',
    fraction: [1, 1],
    text: 'The full fee on the appeal comes back, at the court\'s direction. It does not if the party caused the remand.',
    provenance: p03('Section 67'),
  },
  {
    id: 'compromise',
    event: 'Compromise, or decided on admission without investigation',
    fraction: [1, 2],
    text: 'Half the fee on the plaint or appeal comes back. Nothing comes back if only the first tenth (plaint) or third (appeal) has been paid.',
    provenance: p03('Section 69'),
  },
  {
    id: 'mistake',
    event: 'Fee paid by mistake',
    fraction: [1, 1],
    text: 'The fee comes back.',
    provenance: p03('Section 70'),
  },
];

export const KERALA: StateCourtFees = {
  slug: 'kerala',
  name: 'Kerala',
  published: true,
  verificationId: 'court-fee-kerala',
  law: {
    name: 'Kerala Court Fees and Suits Valuation Act, 1959',
    summary:
      'Kerala has its own Court Fees and Suits Valuation Act of 1959. The Finance Act 2025 raised many floors and fixed fees from 1 April 2025.',
  },
  metaTitle: 'Kerala Court Fee Calculator and Fee Chart',
  metaDescription:
    'Work out court fees in Kerala for a plaint, appeal or common filing. Full fee chart and worked examples, checked against the law.',
  firstLine: 'Court fees in Kerala rise by slabs with no maximum. Enter the value of your claim to see the fee.',
  rounding: {
    mode: 'none',
    text: 'Each slab is charged per Rs. 100 or part, so the slab amount is rounded up to the next Rs. 100 before the rate is applied.',
  },
  scales: { main: KERALA_SCALE },
  mainScale: 'main',
  mainScaleTitle: 'Plaint and appeal fee (Schedule I, Article 1)',
  mainScaleProvenance: prov('Schedule I, Article 1', 'Since 26 October 2002; not changed in 2025', PRINCIPAL, 'official'),
  filings,
  refunds,
  traps: [
    {
      title: 'The slab rates did not change in 2025',
      text: 'The Finance Act 2025 raised floors and fixed fees. It did not change the ad valorem slab table. The Advocate General told the Kerala High Court so, and the petitioner accepted it. See the judgment of 31 October 2025, paragraphs 13 and 14.',
    },
    {
      title: 'Staged payment at filing under sections 4A and 52',
      text: 'Under section 4A, only one tenth of the fee is due when a suit is instituted. The balance is due within fifteen days of framing issues. Under section 52, an appeal pays one third at admission and the balance later.',
    },
    {
      title: 'The 1% Legal Benefit Fund fee is separate',
      text: 'Section 76 allows up to 1% more for the Legal Benefit Fund. It covers original suits in civil courts other than the Family Court. It covers original petitions and original applications. It covers appeals or revisions to tribunals and appellate authorities. Since 1 April 2025 it also allows 0.5% of the award on section 34 arbitration petitions. It also allows Rs. 100 on each original petition in the High Court and each SARFAESI petition. It is not included here.',
    },
    {
      title: 'A cash refund has a small deduction',
      text: 'A refund paid in cash is reduced by 7 paise for each rupee, under section 81(3). This does not apply where a court order was later varied or reversed in appeal.',
    },
  ],
  notConfirmed: [
    'Article 9(o) has a Rs. 50,000 bracket. It is not clear if it caps the whole enforcement fee. Enforcement of awards is left out.',
    'The Assembly passed the Court Fees (Amendment) Bill 2026 on 26 October 2026. It bars refund of the additional court fee. Its commencement is not confirmed.',
    'The Supreme Court issued notice on 16 October 2026 on whether court fees without an upper limit are valid. The case is pending. No stay is reported.',
  ],
  examples: [
    { filingId: 'plaint', value: 100000, basis: 'Worked out from the text. No official example was found.' },
    { filingId: 'plaint', value: 10000000, basis: 'Worked out from the text. No official example was found.' },
    { filingId: 'declaration-possession', value: 1000, basis: 'Floor of Rs. 5,000 applies, as the Advocate General told the High Court.' },
  ],
  checkpoints: [1000, 15000, 50000, 100000, 500000, 1000000, 10000000],
};
