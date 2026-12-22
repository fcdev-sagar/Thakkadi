import { getLimitationAnswer, type LimitationAnswerSpec } from '@/data/answers/limitation-answers';
import { VERIFICATION } from '@/data/verification';
import { calculateFiling } from '@/lib/limitation/filing-engine';
import { filingPresetHref } from '@/lib/url-params/filing';
import type { FilingResult } from '@/types/filing';

export interface LimitationExampleRow {
  readonly label: string;
  readonly result: FilingResult;
}

export interface LimitationAnswerModel {
  readonly spec: LimitationAnswerSpec;
  readonly checkedOn: string;
  readonly rows: readonly LimitationExampleRow[];
  readonly calculatorHref: string;
}

/** Every date on the page is worked out by the same engine the calculator uses. */
export function buildLimitationAnswer(spec: LimitationAnswerSpec): LimitationAnswerModel {
  return {
    spec,
    checkedOn: VERIFICATION.limitation.checkedOn,
    rows: spec.examples.map((example) => ({ label: example.label, result: calculateFiling(example.input) })),
    calculatorHref: filingPresetHref(spec.calculatorPath, spec.calculatorKind),
  };
}

export function getLimitationAnswerModel(slug: string): LimitationAnswerModel | null {
  const spec = getLimitationAnswer(slug);
  return spec ? buildLimitationAnswer(spec) : null;
}
