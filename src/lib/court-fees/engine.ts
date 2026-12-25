import type {
  Band,
  Filing,
  RefundRule,
  Scale,
  StateCourtFees,
  ValueInput,
} from './types';
import { formatFee, formatMoney } from './format';

export interface FeeLine {
  readonly label: string;
  readonly value: string;
}

export type FeeOutcome =
  | {
      readonly ok: true;
      readonly feePaise: number;
      /** Fee in rupees, with paise as decimals. */
      readonly fee: number;
      readonly lines: readonly FeeLine[];
      readonly notes: readonly string[];
    }
  | { readonly ok: false; readonly error: string };

export interface FeeInputs {
  readonly value?: number;
  readonly option?: string;
}

const MAX_VALUE = 1_000_00_00_000; // Rs 1,000 crore. Anything above is a typing slip.
const EPS = 1e-9;

function paise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** Exact fee in paise without premature rounding so `rupee-up` ceiling rounding sees sub-paisa fractions. */
function bandFeeExactPaise(band: Band, value: number): number {
  const excess = value - band.from;
  if (band.kind === 'pct') {
    return paise(band.base) + excess * band.pct;
  }
  const steps = band.per === 0 ? 0 : Math.ceil(excess / band.step);
  return paise(band.base) + steps * paise(band.per);
}

export function findBand(scale: Scale, value: number): Band {
  const band = scale.bands.find((b) => value > b.from && (b.upTo === null || value <= b.upTo));
  return band ?? scale.bands[scale.bands.length - 1];
}

/** Fee in paise on a scale, before any state rupee-up rounding. */
export function scaleFeePaise(scale: Scale, value: number): number {
  const exact = bandFeeExactPaise(findBand(scale, value), value);
  return Math.round(scale.maxFee === undefined ? exact : Math.min(exact, paise(scale.maxFee)));
}

function applyRounding(state: StateCourtFees, rawPaise: number): number {
  if (rawPaise <= 0) return 0;
  return state.rounding.mode === 'rupee-up'
    ? Math.ceil((rawPaise - EPS) / 100) * 100
    : Math.round(rawPaise);
}

function applyValueInput(input: ValueInput, entered: number): { used: number; lines: FeeLine[] } {
  const lines: FeeLine[] = [{ label: input.label.replace(/\s*\(Rs\.?\)$/, ''), value: formatMoney(entered) }];
  let used = entered;
  if (input.fraction) {
    used = (entered * input.fraction[0]) / input.fraction[1];
    lines.push({ label: input.fractionText ?? `${input.fraction[0]}/${input.fraction[1]} of the value`, value: formatMoney(used) });
  }
  if (input.floor !== undefined && used < input.floor) {
    used = input.floor;
    lines.push({ label: 'Value raised to the legal minimum', value: formatMoney(used) });
  }
  return { used, lines };
}

function describeBandApplied(band: Band, value: number): string {
  if (band.kind === 'pct') {
    if (band.base === 0 && band.pct === 0) return 'Nil';
    return band.base === 0
      ? `${band.pct}% of ${formatMoney(value)}`
      : `${formatMoney(band.base)} + ${band.pct}% of ${formatMoney(value - band.from)}`;
  }
  const steps = band.per === 0 ? 0 : Math.ceil((value - band.from) / band.step);
  if (band.per === 0) return formatFee(band.base);
  const over = band.from === 0 ? '' : ` above ${formatMoney(band.from)}`;
  const first = band.base === 0 ? '' : `${formatFee(band.base)} + `;
  return `${first}${steps} x ${formatFee(band.per)} (each ${formatMoney(band.step)} or part${over})`;
}

export function computeFee(state: StateCourtFees, filing: Filing, inputs: FeeInputs): FeeOutcome {
  const spec = filing.fee;
  const finish = (rawPaise: number, lines: FeeLine[], notes: string[] = []): FeeOutcome => {
    const feePaise = applyRounding(state, rawPaise);
    if (state.rounding.mode === 'rupee-up' && Math.abs(feePaise - rawPaise) > EPS) {
      lines.push({ label: 'Rounded up to the next rupee', value: formatFee(feePaise / 100) });
    }
    lines.push({ label: 'Court fee', value: formatFee(feePaise / 100) });
    return { ok: true, feePaise, fee: feePaise / 100, lines, notes };
  };

  if (spec.kind === 'fixed') {
    return finish(paise(spec.amount), [], spec.unit ? [spec.unit] : []);
  }

  if (spec.kind === 'choice') {
    const option = spec.options.find((o) => o.id === inputs.option);
    if (!option) return { ok: false, error: `Choose: ${spec.label}` };
    return finish(paise(option.amount), [{ label: option.label, value: formatFee(option.amount) }]);
  }

  const entered = inputs.value;
  if (entered === undefined || !Number.isFinite(entered) || entered <= 0) {
    return { ok: false, error: 'Enter an amount greater than zero.' };
  }
  if (entered > MAX_VALUE) {
    return { ok: false, error: 'That amount looks too large. Check the number of zeros.' };
  }
  const { used, lines } = applyValueInput(spec.input, entered);

  if (spec.kind === 'scale') {
    const scale = state.scales[spec.scale];
    const band = findBand(scale, used);
    let feeP = bandFeeExactPaise(band, used);
    lines.push({ label: scale.label, value: describeBandApplied(band, used) });
    const capAt = (max: number | undefined) => {
      if (max === undefined || feeP <= paise(max) + EPS) return;
      feeP = paise(max);
      lines.push({ label: 'Capped at the maximum fee', value: formatFee(max) });
    };
    capAt(scale.maxFee);
    if (spec.feeFraction || spec.minFee !== undefined) {
      lines.push({ label: 'Fee on this value', value: formatFee(Math.round(feeP) / 100) });
    }
    if (spec.feeFraction) {
      feeP = (feeP * spec.feeFraction[0]) / spec.feeFraction[1];
      lines.push({ label: spec.feeFractionText ?? `${spec.feeFraction[0]}/${spec.feeFraction[1]} of that fee`, value: formatFee(Math.round(feeP) / 100) });
    }
    if (spec.minFee !== undefined && feeP < paise(spec.minFee) - EPS) {
      feeP = paise(spec.minFee);
      lines.push({ label: 'Raised to the minimum fee', value: formatFee(spec.minFee) });
    }
    capAt(spec.maxFee);
    return finish(feeP, lines);
  }

  if (spec.kind === 'valueBands') {
    const band = spec.bands.find((b) => b.upTo === null || (b.exclusive ? used < b.upTo : used <= b.upTo));
    if (!band) return { ok: false, error: 'No fee band covers this value.' };
    lines.push({ label: 'Fixed fee for this band', value: formatFee(band.fee) });
    return finish(paise(band.fee), lines);
  }

  if (spec.kind === 'percent') {
    let feeP = used * spec.pct;
    lines.push({ label: `${spec.pct}% of the value`, value: formatFee(Math.round(feeP) / 100) });
    if (spec.cap !== undefined && feeP > paise(spec.cap) + EPS) {
      feeP = paise(spec.cap);
      lines.push({ label: 'Capped at the maximum fee', value: formatFee(spec.cap) });
    }
    return finish(feeP, lines);
  }

  // wholeRate
  if (spec.nilUpTo !== undefined && used <= spec.nilUpTo) {
    lines.push({ label: `Up to ${formatMoney(spec.nilUpTo)}`, value: 'Nil' });
    return finish(0, lines);
  }
  if (used < spec.startsAt) {
    return {
      ok: false,
      error: `The fee chart starts at ${formatMoney(spec.startsAt)}. Ask the court registry what to pay below that.`,
    };
  }
  const band = spec.bands.find((b) => b.upTo === null || used <= b.upTo);
  if (!band) return { ok: false, error: 'No fee band covers this value.' };
  let feeP = used * band.pct;
  lines.push({ label: `${band.pct}% on the whole amount`, value: formatFee(Math.round(feeP) / 100) });
  if (spec.cap !== undefined && feeP > paise(spec.cap) + EPS) {
    feeP = paise(spec.cap);
    lines.push({ label: 'Capped at the maximum fee', value: formatFee(spec.cap) });
  }
  return finish(feeP, lines);
}

export function getFiling(state: StateCourtFees, id: string): Filing {
  const filing = state.filings.find((f) => f.id === id);
  if (!filing) throw new Error(`Unknown filing ${id} for ${state.slug}`);
  return filing;
}

/** Convenience used by tests and worked examples. */
export function feeFor(state: StateCourtFees, filingId: string, inputs: FeeInputs): number {
  const outcome = computeFee(state, getFiling(state, filingId), inputs);
  if (!outcome.ok) throw new Error(outcome.error);
  return outcome.fee;
}

export function computeRefund(rule: RefundRule, feePaid: number): { ok: true; refund: number } | { ok: false; error: string } {
  if (!Number.isFinite(feePaid) || feePaid <= 0) return { ok: false, error: 'Enter the court fee that was paid.' };
  if (!rule.fraction) return { ok: false, error: 'This refund is not a fixed share. Read the rule below.' };
  if (rule.noRefundUpTo !== undefined && feePaid <= rule.noRefundUpTo) return { ok: true, refund: 0 };
  const refundPaise = Math.round((feePaid * 100 * rule.fraction[0]) / rule.fraction[1]);
  return { ok: true, refund: refundPaise / 100 };
}

// ---- Text for the printed chart ----

function rangeText(band: Band, index: number): string {
  if (index === 0 && band.upTo !== null) return `Up to ${formatMoney(band.upTo)}`;
  const lower = band.overFrom ?? band.from;
  if (band.upTo === null) return lower === 0 ? 'Any value' : `Over ${formatMoney(lower)}`;
  return `Over ${formatMoney(lower)} up to ${formatMoney(band.upTo)}`;
}

export function bandRuleText(band: Band): string {
  if (band.kind === 'pct') {
    if (band.base === 0 && band.pct === 0) return 'Nil';
    return band.base === 0
      ? `${band.pct}% of the value`
      : `${formatFee(band.base)} plus ${band.pct}% of the amount above ${formatMoney(band.from)}`;
  }
  if (band.per === 0) return `${formatFee(band.base)} flat`;
  const each = `${formatFee(band.per)} for each ${formatMoney(band.step)} or part`;
  if (band.base === 0 && band.from === 0) return `${each} of the value`;
  if (band.base === 0) return `${each} above ${formatMoney(band.from)}`;
  return `${formatFee(band.base)} plus ${each} above ${formatMoney(band.from)}`;
}

export function scaleRows(scale: Scale): { range: string; rule: string }[] {
  return scale.bands.map((band, i) => ({ range: rangeText(band, i), rule: bandRuleText(band) }));
}

/** One line that says what a filing costs, for the printed chart. */
export function feeSummary(state: StateCourtFees, filing: Filing): string {
  const spec = filing.fee;
  switch (spec.kind) {
    case 'fixed':
      return `${formatFee(spec.amount)}${spec.unit ? ` ${spec.unit}` : ''}`;
    case 'choice':
      return spec.options.map((o) => `${o.label}: ${formatFee(o.amount)}`).join('; ');
    case 'scale': {
      const scale = state.scales[spec.scale];
      const only = scale.bands.length === 1 ? scale.bands[0] : null;
      // A scale that is not the charted one has no chart to point at, so its rows are written out.
      const own = spec.scale === state.mainScale
        ? 'Fee scale in the chart above'
        : scaleRows(scale).map((row) => `${row.range}: ${row.rule}`).join('; ');
      const parts = [only && only.kind === 'pct' ? `${only.pct}% of the value` : own];
      if (spec.input.fractionText) parts.push(`on ${spec.input.fractionText.toLowerCase()}`);
      if (spec.input.floor !== undefined) parts.push(`(value not below ${formatMoney(spec.input.floor)})`);
      if (spec.feeFractionText) parts.push(`- ${spec.feeFractionText.toLowerCase()}`);
      if (spec.minFee !== undefined) parts.push(`- minimum ${formatFee(spec.minFee)}`);
      const max = spec.maxFee ?? (spec.scale === state.mainScale ? undefined : scale.maxFee);
      if (max !== undefined) parts.push(`- maximum ${formatFee(max)}`);
      return parts.join(' ');
    }
    case 'valueBands':
      return spec.bands
        .map((b, i, all) => {
          const prevBand = i === 0 ? null : all[i - 1];
          const prev = prevBand ? (prevBand.upTo as number) : 0;
          const prevExclusive = prevBand?.exclusive === true;
          let where: string;
          if (b.upTo === null) {
            where = prevExclusive ? `${formatMoney(prev)} and above` : `over ${formatMoney(prev)}`;
          } else if (i === 0) {
            where = b.exclusive ? `below ${formatMoney(b.upTo)}` : `up to ${formatMoney(b.upTo)}`;
          } else if (prevExclusive) {
            where = b.exclusive
              ? `${formatMoney(prev)} to below ${formatMoney(b.upTo)}`
              : `${formatMoney(prev)} to ${formatMoney(b.upTo)}`;
          } else {
            where = b.exclusive
              ? `over ${formatMoney(prev)} to below ${formatMoney(b.upTo)}`
              : `over ${formatMoney(prev)} up to ${formatMoney(b.upTo)}`;
          }
          return `${where}: ${formatFee(b.fee)}`;
        })
        .join('; ');
    case 'percent':
      return `${spec.pct}% of the value${spec.cap !== undefined ? `, at most ${formatFee(spec.cap)}` : ''}`;
    case 'wholeRate': {
      const nilPrefix = spec.nilUpTo !== undefined ? `up to ${formatMoney(spec.nilUpTo)}: Nil; ` : '';
      return `${nilPrefix}${spec.bands
        .map((b, i, all) => {
          const prev = i === 0 ? (spec.nilUpTo ?? spec.startsAt) : (all[i - 1].upTo as number);
          const where =
            b.upTo === null
              ? `over ${formatMoney(prev)}`
              : i === 0 && spec.nilUpTo === undefined
                ? spec.startsAt <= 1 ? `up to ${formatMoney(b.upTo)}` : `${formatMoney(prev)} to ${formatMoney(b.upTo)}`
                : `over ${formatMoney(prev)} up to ${formatMoney(b.upTo)}`;
          return `${where}: ${b.pct}%`;
        })
        .join('; ')} (rate applies to the whole amount)`;
    }
  }
}
