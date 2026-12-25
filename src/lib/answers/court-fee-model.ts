import { calculateCourtFee } from '@/lib/court-fee/fee-engine/calculator';
import { getSuitTypeById } from '@/lib/court-fee/constants/suit-categories';
import type { FixedFeeTier, SuitTypeDefinition } from '@/types/court-fee';
import { getSectionById } from '@/data/laws';
import { COURT_FEE_ANSWERS, getCourtFeeAnswer, type CourtFeeAnswerSpec } from '@/data/answers/court-fee-answers';
import { checkedOn, rupees } from './format';

export const COURT_FEE_ACT_SLUG = 'karnataka-court-fees-act-1958';

export interface CourtFeeRow {
  readonly label: string;
  readonly suitTypeId: string;
  /** One line per value entered, such as "Rs. 5,00,000" or "Annual rent Rs. 1,20,000". */
  readonly valueLines: readonly string[];
  /** The value the fee is worked on, when the suit type works the fee on a value. */
  readonly chargedOn: number | null;
  readonly enteredTotal: number;
  readonly fee: number;
  readonly section: string;
  readonly computation?: string;
  readonly notes: readonly string[];
}

export interface LawLink {
  readonly label: string;
  readonly href: string;
}

export interface CourtFeeAnswerModel {
  readonly spec: CourtFeeAnswerSpec;
  readonly rows: readonly CourtFeeRow[];
  readonly headline: CourtFeeRow;
  readonly headlineSuit: SuitTypeDefinition;
  readonly valueDescription: string;
  readonly showChargedOn: boolean;
  readonly fixedTiers: readonly FixedFeeTier[] | null;
  readonly calculatorHref: string;
  readonly lawLinks: readonly LawLink[];
  readonly checkedOn: string;
  readonly notes: readonly string[];
  readonly computations: readonly { readonly label: string; readonly text: string }[];
}

const FIXED_METHODS = new Set(['fixed', 'fixed_tiered', 'exempt']);

/** "Amount Claimed on Mortgage (Rs.)" becomes "Amount Claimed on Mortgage". */
function shortFieldLabel(label: string): string {
  return label.replace(/\s*\(.*\)\s*$/, '').replace(/, if any$/, '').trim();
}

function buildRow(spec: CourtFeeAnswerSpec['examples'][number]): CourtFeeRow {
  const suit = getSuitTypeById(spec.suitTypeId);
  if (!suit) throw new Error(`Unknown suit type ${spec.suitTypeId}`);
  const result = calculateCourtFee({ suitTypeId: suit.id, values: { ...spec.values } });
  const entered = suit.inputFields.filter((f) => spec.values[f.id] !== undefined);
  const valueLines = entered.map((f) =>
    entered.length === 1 ? rupees(spec.values[f.id]) : `${shortFieldLabel(f.label)} ${rupees(spec.values[f.id])}`);
  return {
    label: spec.label,
    suitTypeId: suit.id,
    valueLines,
    chargedOn: FIXED_METHODS.has(suit.feeMethod) || result.effectiveValue <= 0 ? null : result.effectiveValue,
    enteredTotal: entered.reduce((sum, f) => sum + spec.values[f.id], 0),
    fee: result.fee,
    section: result.section,
    computation: result.computation,
    notes: result.notes ?? [],
  };
}

function lawLink(anchor: string): LawLink | null {
  const section = getSectionById(`${COURT_FEE_ACT_SLUG}/${anchor}`);
  if (!section) return null;
  const label = section.sectionType === 'section' ? `Section ${section.number}` : `Schedule ${section.number}`;
  return { label, href: `/laws/${COURT_FEE_ACT_SLUG}#${anchor}` };
}

export function buildCourtFeeAnswer(spec: CourtFeeAnswerSpec): CourtFeeAnswerModel {
  const rows = spec.examples.map(buildRow);
  const headline = rows[spec.headlineIndex];
  const headlineSuit = getSuitTypeById(headline.suitTypeId)!;
  const headlineSpec = spec.examples[spec.headlineIndex];
  const entered = headlineSuit.inputFields.filter((f) => headlineSpec.values[f.id] !== undefined);
  const valueDescription = entered
    .map((f) => `${shortFieldLabel(f.label).toLowerCase()} ${rupees(headlineSpec.values[f.id])}`)
    .join(' and ');
  const showChargedOn = rows.some((r) => r.chargedOn !== null && r.chargedOn !== r.enteredTotal);
  const calculatorHref =
    `/court-fee-calculator?g=${headlineSuit.group}&s=${headlineSuit.id}&v=${encodeURIComponent(JSON.stringify(headlineSpec.values))}`;

  const notes = [...new Set(rows.flatMap((r) => r.notes))];
  const computations = rows
    .map((r, i) => ({ label: `${r.label}, ${r.valueLines.join(', ')}`, text: r.computation, index: i }))
    .filter((c): c is { label: string; text: string; index: number } => Boolean(c.text))
    .map(({ label, text }) => ({ label, text }));

  return {
    spec,
    rows,
    headline,
    headlineSuit,
    valueDescription,
    showChargedOn,
    fixedTiers: headlineSuit.feeMethod === 'fixed_tiered' ? headlineSuit.fixedTiers ?? null : null,
    calculatorHref,
    lawLinks: spec.lawAnchors.map(lawLink).filter((l): l is LawLink => l !== null),
    checkedOn: checkedOn('court-fee'),
    notes,
    computations,
  };
}

export function getAllCourtFeeSlugs(): string[] {
  return COURT_FEE_ANSWERS.map((a) => a.slug);
}

export function getCourtFeeAnswerModel(slug: string): CourtFeeAnswerModel | undefined {
  const spec = getCourtFeeAnswer(slug);
  return spec ? buildCourtFeeAnswer(spec) : undefined;
}

/** Reserved words under /court-fee-calculator that are not answer pages. */
export const COURT_FEE_RESERVED_SLUGS = ['chart', 'rules'] as const;
