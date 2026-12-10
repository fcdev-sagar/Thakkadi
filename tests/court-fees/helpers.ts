import assert from 'node:assert/strict';
import { computeFee, getFiling } from '../../src/lib/court-fees/engine';
import type { FeeInputs } from '../../src/lib/court-fees/engine';
import type { StateCourtFees } from '../../src/lib/court-fees/types';

/** Fee in paise, so that tests compare whole numbers and never floating point. */
export function paise(state: StateCourtFees, filingId: string, inputs: FeeInputs): number {
  const outcome = computeFee(state, getFiling(state, filingId), inputs);
  assert.equal(outcome.ok, true, outcome.ok ? '' : outcome.error);
  return outcome.ok ? outcome.feePaise : NaN;
}

/** "1,126.00" -> 112600 */
export function toPaise(text: string): number {
  return Math.round(Number(text.replace(/,/g, '')) * 100);
}

export const rupees = (n: number): number => Math.round(n * 100);
