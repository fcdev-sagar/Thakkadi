/**
 * Consumer commission fee and forum.
 * Fee: rule 7(2), Consumer Protection (Consumer Disputes Redressal Commissions) Rules 2020,
 * as substituted by G.S.R. 606(E), 17 August 2023.
 * Forum: Consumer Protection (Jurisdiction of the District Commission, the State Commission and
 * the National Commission) Rules 2021, G.S.R. 912(E), 30 December 2021.
 * The value is what was paid for the goods or service, not the compensation claimed.
 */

export const LAKH = 1_00_000;
export const CRORE = 1_00_00_000;

export type Forum = 'District' | 'State' | 'National';

export interface FeeBand {
  /** The band covers values above the previous band's limit, up to and including this one. null means no limit. */
  readonly upTo: number | null;
  readonly fee: number;
}

export const CONSUMER_FEE_BANDS: readonly FeeBand[] = [
  { upTo: 5 * LAKH, fee: 0 },
  { upTo: 10 * LAKH, fee: 200 },
  { upTo: 20 * LAKH, fee: 400 },
  { upTo: 50 * LAKH, fee: 1_000 },
  { upTo: CRORE, fee: 2_000 },
  { upTo: 2 * CRORE, fee: 2_500 },
  { upTo: 4 * CRORE, fee: 3_000 },
  { upTo: 6 * CRORE, fee: 4_000 },
  { upTo: 8 * CRORE, fee: 5_000 },
  { upTo: 10 * CRORE, fee: 6_000 },
  { upTo: null, fee: 7_500 },
];

export const DISTRICT_LIMIT = 50 * LAKH;
export const STATE_LIMIT = 2 * CRORE;
/** Complaints about an unfair contract: State Commission up to this value, National above (ss.47(1)(a)(ii), 58(1)(a)(ii)). */
export const UNFAIR_CONTRACT_STATE_LIMIT = 10 * CRORE;

export interface ConsumerFeeResult {
  readonly value: number;
  readonly fee: number;
  readonly forum: Forum;
  readonly unfairContractForum: 'State' | 'National';
}

function assertValue(value: number): void {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError('Value paid must be more than zero');
}

export function consumerFee(value: number): number {
  assertValue(value);
  const band = CONSUMER_FEE_BANDS.find((b) => b.upTo === null || value <= b.upTo);
  return band!.fee;
}

export function consumerForum(value: number): Forum {
  assertValue(value);
  if (value <= DISTRICT_LIMIT) return 'District';
  return value <= STATE_LIMIT ? 'State' : 'National';
}

export function calculateConsumerFee(value: number): ConsumerFeeResult {
  return {
    value,
    fee: consumerFee(value),
    forum: consumerForum(value),
    unfairContractForum: value <= UNFAIR_CONTRACT_STATE_LIMIT ? 'State' : 'National',
  };
}

export interface TimeLimit {
  readonly step: string;
  readonly period: string;
  readonly source: string;
}

/** Consumer Protection Act 2019 and the Consumer Commission Procedure Regulations 2020. Official text read. */
export const CONSUMER_TIME_LIMITS: readonly TimeLimit[] = [
  { step: 'File a complaint', period: '2 years from the cause of action. The commission can allow a late complaint and must record its reasons.', source: 'Section 69' },
  { step: 'Commission decides if it admits the complaint', period: 'Ordinarily 21 days. If it does not decide, the complaint is treated as admitted.', source: 'Section 36(2), (3)' },
  { step: 'The other side files its reply', period: '30 days from receiving the complaint, which can be extended by not more than 15 days.', source: 'Section 38(2)(a), (3)(a)' },
  { step: 'Appeal from the District to the State Commission', period: '45 days from the order. A party ordered to pay must deposit 50% of that amount.', source: 'Section 41' },
  { step: 'Appeal from the State to the National Commission', period: '30 days from the order. A party ordered to pay must deposit 50% of that amount. An appeal from a State Commission appeal order needs a substantial question of law.', source: 'Section 51(1), (2)' },
  { step: 'Appeal from the National Commission to the Supreme Court, only from its original jurisdiction (not its appeal or revision orders)', period: '30 days from the order. A party ordered to pay must deposit 50% of that amount.', source: 'Section 67' },
  { step: 'Review of an order', period: '30 days from the order.', source: 'Sections 40, 50, 60; regulation 14(1)(iii)' },
  { step: 'Revision petition', period: '90 days from receiving the certified copy.', source: 'Regulation 14(1)(i)' },
  { step: 'Set aside an ex parte order (National Commission only) or a dismissal in default', period: '30 days from the date of the order or of receiving it, as the case may be.', source: 'Section 61; regulation 14(1)(ii)' },
  { step: 'Appeal against a penalty order under section 72', period: '30 days.', source: 'Section 73(3)' },
];
