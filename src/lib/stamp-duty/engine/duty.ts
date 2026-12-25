import type { BreakdownStep, InstrumentDefinition, PlaceType, StampDutyInput } from '@/types/stamp-duty';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';
import { FIRST_SALE_FLAT_BANDS } from '../constants/rates';
import { familyFixedDuty, isFamilyDeal, isUrbanPartition } from './place';

export interface DutyResult {
  readonly duty: number;
  readonly dutyValue: number;      // value rounded up to the next Rs 100, 0 when duty is not on a value
  readonly baseValue: number;      // raw value the duty is charged on, used for the registration fee
  readonly steps: readonly BreakdownStep[];
  readonly notes: readonly string[];
  readonly section?: string;       // set when a different article than the instrument's applies
}

const pct = (ratePaisePerHundred: number) => `${ratePaisePerHundred / 100}%`;

/** "For every one hundred rupees or part thereof": round the value up to the next 100. */
export const roundUpToHundred = (value: number) => Math.ceil(value / 100) * 100;

/** Rate in paise per hundred rupees (e.g. 500 = 5%, 50 = 0.5%), rounded up to a whole rupee. */
const dutyAt = (dutyValue: number, ratePaisePerHundred: number) =>
  Math.ceil((dutyValue * ratePaisePerHundred) / 10_000);

function firstSaleRate(dutyValue: number): number | null {
  const band = FIRST_SALE_FLAT_BANDS.find((b) => dutyValue <= b.upTo);
  return band ? band.ratePaisePerHundred : null;
}

function leaseRate(years: number): number {
  if (years <= 1) return 50;
  if (years <= 10) return 100;
  if (years <= 20) return 200;
  return 300;
}

/** The rent and premium the user entered, shown as their own rows before the combined amount. */
function leaseAmountSteps(input: StampDutyInput): readonly BreakdownStep[] {
  return [
    { label: 'Average annual rent', value: formatIndianCurrency(input.annualRent ?? 0) },
    { label: 'Premium, fine, advance and deposit', value: formatIndianCurrency(input.premium ?? 0) },
  ];
}

export function computeDuty(instrument: InstrumentDefinition, input: StampDutyInput): DutyResult {
  const place: PlaceType = input.place ?? 'city';

  if (isFamilyDeal(instrument, input)) {
    if (instrument.familyKind === 'poa') {
      const duty = input.attorneys === 'six_to_ten' ? 1_000 : 500;
      return {
        duty,
        dutyValue: 0,
        baseValue: 0,
        notes: [
          'Family power without consideration pays Rs 500 up to 5 attorneys, or Rs 1,000 for 6 to 10. If consideration is paid, the 5% rate applies.',
        ],
        steps: [
          { label: 'Relationship', value: 'Family member (without consideration)' },
          { label: 'Number of attorneys', value: input.attorneys === 'six_to_ten' ? '6 to 10' : 'Up to 5' },
          { label: 'Stamp duty (fixed)', value: formatIndianCurrency(duty), isSubtotal: true },
        ],
      };
    }
    const duty = familyFixedDuty(place, input.inBmrda === true);
    return {
      duty, dutyValue: 0, baseValue: 0, notes: [],
      steps: [
        { label: 'Relationship', value: 'Family member' },
        { label: 'Stamp duty (fixed)', value: formatIndianCurrency(duty), isSubtotal: true },
      ],
    };
  }

  switch (instrument.dutyMethod) {
    case 'percentage': {
      const rentPlusPremium = instrument.requiresLeaseAmounts ? (input.annualRent ?? 0) + (input.premium ?? 0) : 0;
      const baseValue = Math.max(input.propertyValue ?? 0, rentPlusPremium);
      const usesBlocks = instrument.perHundredBlock === true;
      const dutyValue = usesBlocks ? roundUpToHundred(baseValue) : baseValue;
      const flatRate = instrument.firstSaleFlatBands && input.isFirstSaleFlat === true ? firstSaleRate(dutyValue) : null;
      const rate = flatRate ?? instrument.ratePaisePerHundred ?? 0;
      const raw = dutyAt(dutyValue, rate);
      const minApplies = instrument.minimumDuty !== undefined &&
        (instrument.minimumDutyUpToValue === undefined || baseValue <= instrument.minimumDutyUpToValue);
      const duty = minApplies && raw < (instrument.minimumDuty ?? 0) ? (instrument.minimumDuty ?? 0) : raw;
      const note = input.isFirstSaleFlat === true && instrument.firstSaleFlatBands
        ? flatRate !== null
          ? `First sale of a flat: ${pct(rate)} applies to the whole value (Art. 20(2A)).`
          : 'First sale of a flat above Rs 45 lakh pays the full 5% (Art. 20(1)); the 2% and 3% rates stop at Rs 45 lakh.'
        : null;
      return {
        duty, dutyValue, baseValue,
        section: flatRate !== null ? 'Art. 20(2A)' : undefined,
        notes: note ? [note] : [],
        steps: [
          ...(instrument.requiresLeaseAmounts ? leaseAmountSteps(input) : []),
          { label: instrument.valueLabel ?? 'Value', value: formatIndianCurrency(baseValue) },
          ...(usesBlocks ? [{ label: 'Value for duty (rounded up to the next Rs 100)', value: formatIndianCurrency(dutyValue) }] : []),
          { label: `Stamp duty (${pct(rate)}${minApplies && raw < (instrument.minimumDuty ?? 0) ? `, minimum Rs ${instrument.minimumDuty}` : ''})`, value: formatIndianCurrency(duty), isSubtotal: true },
        ],
      };
    }

    case 'lease': {
      const years = input.leaseTermYears ?? 0;
      const baseValue = (input.annualRent ?? 0) + (input.premium ?? 0);
      const dutyValue = roundUpToHundred(baseValue);
      const rate = leaseRate(years);
      const raw = dutyAt(dutyValue, rate);
      const capped = years <= 1 && input.leaseUse === 'residential';
      const duty = capped ? Math.min(raw, 500) : raw;
      return {
        duty, dutyValue, baseValue, notes: [],
        steps: [
          { label: 'Lease term', value: `${years} ${years === 1 ? 'year' : 'years'}` },
          ...(years <= 1 && input.leaseUse
            ? [{ label: 'Use of the property', value: input.leaseUse === 'residential' ? 'Residential' : 'Commercial or industrial' }]
            : []),
          ...leaseAmountSteps(input),
          { label: 'Rent plus premium (the amount duty is charged on)', value: formatIndianCurrency(baseValue) },
          { label: 'Value for duty (rounded up to the next Rs 100)', value: formatIndianCurrency(dutyValue) },
          { label: `Stamp duty (${pct(rate)}${capped ? ', maximum Rs 500' : ''})`, value: formatIndianCurrency(duty), isSubtotal: true },
        ],
      };
    }

    case 'per_share': {
      const shares = input.shareCount ?? 1;
      const tier = instrument.perShare ?? { urban: 0, other: 0 };
      const each = isUrbanPartition(place, input.inUda === true) ? tier.urban : tier.other;
      const duty = each * shares;
      return {
        duty, dutyValue: 0, baseValue: 0, notes: [],
        steps: [
          { label: 'Number of shares', value: String(shares) },
          { label: `Stamp duty (Rs ${each.toLocaleString('en-IN')} x ${shares} shares)`, value: formatIndianCurrency(duty), isSubtotal: true },
        ],
      };
    }

    case 'attorneys': {
      const duty = input.attorneys === 'six_to_ten' ? 1_000 : 500;
      return {
        duty, dutyValue: 0, baseValue: 0, notes: [],
        steps: [
          { label: 'Number of attorneys', value: input.attorneys === 'six_to_ten' ? '6 to 10' : 'Up to 5' },
          { label: 'Stamp duty (fixed)', value: formatIndianCurrency(duty), isSubtotal: true },
        ],
      };
    }

    case 'fixed': {
      const duty = instrument.fixedDuty ?? 0;
      return { duty, dutyValue: 0, baseValue: 0, notes: [], steps: [{ label: 'Stamp duty (fixed)', value: formatIndianCurrency(duty), isSubtotal: true }] };
    }

    case 'nil':
      return { duty: 0, dutyValue: 0, baseValue: 0, notes: [], steps: [{ label: 'Stamp duty', value: 'Nil', isSubtotal: true }] };

    default: {
      const unreachable: never = instrument.dutyMethod;
      throw new Error(`Unknown duty method: ${String(unreachable)}`);
    }
  }
}
