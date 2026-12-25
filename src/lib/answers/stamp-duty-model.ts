import { calculateStampDuty } from '@/lib/stamp-duty/engine/calculator';
import { getInstrumentById } from '@/lib/stamp-duty/constants/instruments';
import { paramsFromInput } from '@/lib/stamp-duty/utils/url';
import type { AddOnRule, InstrumentDefinition } from '@/types/stamp-duty';
import { STAMP_DUTY_ANSWERS, getStampDutyAnswer, type StampAnswerSpec } from '@/data/answers/stamp-duty-answers';
import { checkedOn, rupees } from './format';

export const ASK_SUB_REGISTRAR = 'Ask the sub-registrar';

export interface StampRow {
  readonly label: string;
  readonly instrumentId: string;
  readonly valueLines: readonly string[];
  readonly stampDuty: number;
  readonly cess: string;
  readonly surcharge: string;
  readonly registrationFee: string;
  readonly total: number;
  /** Plain words saying what the total leaves out, or null when it is complete. */
  readonly totalNote: string | null;
  readonly section: string;
  readonly notes: readonly string[];
}

export interface StampAnswerModel {
  readonly spec: StampAnswerSpec;
  readonly rows: readonly StampRow[];
  readonly headline: StampRow;
  readonly instrument: InstrumentDefinition;
  readonly calculatorHref: string;
  readonly checkedOn: string;
  readonly notes: readonly string[];
}

function addOnCell(rule: AddOnRule, amount: number): string {
  if (rule === 'unconfirmed') return ASK_SUB_REGISTRAR;
  return amount > 0 ? rupees(amount) : 'None';
}

function buildRow(example: StampAnswerSpec['examples'][number]): StampRow {
  const { input } = example;
  const instrument = getInstrumentById(input.instrumentId);
  if (!instrument) throw new Error(`Unknown instrument ${input.instrumentId}`);
  const result = calculateStampDuty(input);

  const valueLines: string[] = [];
  if (input.propertyValue) valueLines.push(rupees(input.propertyValue));
  if (input.leaseTermYears) valueLines.push(`${input.leaseTermYears} ${input.leaseTermYears === 1 ? 'year' : 'years'}`);
  if (input.annualRent) valueLines.push(`Yearly rent ${rupees(input.annualRent)}`);
  if (input.premium) valueLines.push(`Premium or advance ${rupees(input.premium)}`);
  if (input.shareCount) valueLines.push(`${input.shareCount} ${input.shareCount === 1 ? 'share' : 'shares'}`);
  const familyPoa = instrument.familyKind === 'poa' && input.isFamilyRelation === true;
  if (instrument.asksAttorneys || familyPoa) valueLines.push(input.attorneys === 'six_to_ten' ? '6 to 10 attorneys' : 'Up to 5 attorneys');
  if (valueLines.length === 0) valueLines.push('No value needed');

  const left: string[] = [];
  if (result.registrationFee === null && !result.isNilDuty) left.push('registration fee');
  if (instrument.cess === 'unconfirmed') left.push('cess');
  if (instrument.surcharge === 'unconfirmed') left.push('surcharge');

  return {
    label: example.label,
    instrumentId: instrument.id,
    valueLines,
    stampDuty: result.stampDuty,
    cess: addOnCell(instrument.cess, result.cess),
    surcharge: addOnCell(instrument.surcharge, result.surcharge),
    registrationFee: result.registrationFee === null ? ASK_SUB_REGISTRAR : rupees(result.registrationFee),
    total: result.totalPayable,
    totalNote: left.length > 0 ? `without ${left.join(' and ')}` : null,
    section: result.section,
    notes: result.notes,
  };
}

export function buildStampAnswer(spec: StampAnswerSpec): StampAnswerModel {
  const rows = spec.examples.map(buildRow);
  const headline = rows[spec.headlineIndex];
  const headlineInput = spec.examples[spec.headlineIndex].input;
  const instrument = getInstrumentById(headlineInput.instrumentId)!;
  const query = new URLSearchParams({ c: instrument.category, i: instrument.id });
  for (const [key, value] of Object.entries(paramsFromInput(headlineInput))) {
    if (value !== undefined) query.set(key, value);
  }
  return {
    spec,
    rows,
    headline,
    instrument,
    calculatorHref: `/stamp-duty-calculator?${query.toString()}`,
    checkedOn: checkedOn('stamp-duty'),
    notes: [...new Set(rows.flatMap((r) => r.notes))],
  };
}

export function getAllStampSlugs(): string[] {
  return STAMP_DUTY_ANSWERS.map((a) => a.slug);
}

export function getStampAnswerModel(slug: string): StampAnswerModel | undefined {
  const spec = getStampDutyAnswer(slug);
  return spec ? buildStampAnswer(spec) : undefined;
}
