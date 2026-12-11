import type { CalculatorInput, FeeResult, BreakdownStep, FixedFeeTier, SuitTypeDefinition } from '@/types/court-fee';
import { getSuitTypeById, SEC_47_TIERS } from '@/lib/court-fee/constants/suit-categories';
import { computeAdValoremFee } from './ad-valorem';
import { lookupFixedTieredFee } from './fixed-fees';
import { computeProbateFee, probateFeeNeedsCapNote, PROBATE_CAP_NOTE } from './probate-fees';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';

/**
 * Main entry point: calculate court fee for any suit type.
 */
export function calculateCourtFee(input: CalculatorInput): FeeResult {
  const suitType = getSuitTypeById(input.suitTypeId);
  if (!suitType) {
    throw new Error(`Unknown suit type: ${input.suitTypeId}`);
  }

  const breakdown: BreakdownStep[] = [];

  // ── Step 1: Resolve the effective value from inputs ──────────────────────

  const effectiveValue = resolveValue(input, suitType);
  breakdown.push({ label: 'Suit Type', value: suitType.label });
  breakdown.push({ label: 'Section', value: suitType.section });

  // ── Step 2: Handle exempt suits ──────────────────────────────────────────

  if (suitType.feeMethod === 'exempt') {
    breakdown.push({ label: 'Fee', value: 'Exempt — No court fee payable' });
    return {
      fee: 0,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: 0,
      breakdown,
      isExempt: true,
    };
  }

  // ── Step 3: Handle fixed fee suits ───────────────────────────────────────

  if (suitType.feeMethod === 'fixed') {
    const fee = suitType.fixedAmount ?? 0;
    breakdown.push({ label: 'Fee Type', value: 'Fixed fee' });
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: 0,
      breakdown,
      isExempt: false,
    };
  }

  // ── Step 3b: fixed fee plus ad valorem on an optional claim (Sch II Art. 1) ─

  if (suitType.feeMethod === 'fixed_plus_ad_valorem') {
    const fixed = suitType.fixedAmount ?? 0;
    breakdown.push({ label: 'Fixed Fee', value: formatIndianCurrency(fixed) });
    if (effectiveValue <= 0) {
      breakdown.push({ label: 'Damages Claimed', value: 'None' });
      breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fixed) });
      return { fee: fixed, section: suitType.section, suitLabel: suitType.label, valueBasis: suitType.valueBasis, effectiveValue: 0, breakdown, isExempt: false };
    }
    const { fee: damagesFee, slab } = computeAdValoremFee(effectiveValue);
    const fee = fixed + damagesFee;
    breakdown.push({ label: 'Damages Claimed', value: formatIndianCurrency(effectiveValue) });
    breakdown.push({ label: 'Fee on Damages (Sch I Art. 1)', value: `Slab ${slab.slabLabel}: ${formatIndianCurrency(damagesFee)}` });
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return { fee, section: suitType.section, suitLabel: suitType.label, valueBasis: suitType.valueBasis, effectiveValue, breakdown, slabApplied: slab, isExempt: false };
  }

  // ── Step 4: Handle fixed tiered fee suits ────────────────────────────────

  if (suitType.feeMethod === 'fixed_tiered') {
    if (!suitType.fixedTiers) {
      throw new Error(`No fixed tiers defined for ${suitType.id}`);
    }
    return fixedTieredResult(suitType, effectiveValue, suitType.fixedTiers, breakdown);
  }

  // ── Step 4b: no market value, so the fixed s.47 rates apply (s.40(e)) ─────

  if (suitType.noValueFallback && (input.values['marketValue'] ?? 0) <= 0) {
    const subjectValue = Math.round(input.values['subjectValue'] ?? 0);
    if (subjectValue <= 0) {
      throw new Error('Enter the market value of the consideration, or the value of the subject matter if the consideration has no market value');
    }
    breakdown.push({ label: 'Basis', value: 'No market value, so the fixed fee applies' });
    return fixedTieredResult(suitType, subjectValue, SEC_47_TIERS, breakdown);
  }

  // ── Step 5: Handle probate ───────────────────────────────────────────────

  if (suitType.feeMethod === 'probate') {
    const base = suitType.isExtendedProbate
      ? Math.round(input.values['debtsInCertificate'] ?? 0)
      : effectiveValue;
    const extension = suitType.isExtendedProbate ? Math.round(input.values['debtsAddedByExtension'] ?? 0) : 0;

    breakdown.push({
      label: suitType.isExtendedProbate ? 'Debts and Securities in Certificate' : 'Estate Value',
      value: formatIndianCurrency(base),
    });
    const baseFee = computeProbateFee(base);
    const notes: string[] = [];
    let fee = baseFee.fee;

    if (extension > 0) {
      const extensionFee = computeProbateFee(extension);
      const extensionCharge = Math.ceil(extensionFee.fee * 1.5);
      breakdown.push({ label: 'Added by Extension', value: formatIndianCurrency(extension) });
      breakdown.push({
        label: 'Extension Fee (1.5x)',
        value: `${formatIndianCurrency(extensionFee.fee)} x 1.5 = ${formatIndianCurrency(extensionCharge)}`,
      });
      fee += extensionCharge;
    }

    if (probateFeeNeedsCapNote(base) || probateFeeNeedsCapNote(extension)) {
      notes.push(PROBATE_CAP_NOTE);
    }
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: base + extension,
      breakdown,
      computation: baseFee.tierDescription,
      notes,
      isExempt: false,
    };
  }

  // ── Step 6: Handle difference_ad_valorem ─────────────────────────────────

  if (suitType.feeMethod === 'difference_ad_valorem') {
    const awarded = input.values['awardedAmount'] ?? 0;
    const claimed = input.values['claimedAmount'] ?? 0;
    const difference = Math.abs(claimed - awarded);
    breakdown.push({ label: 'Amount Awarded', value: formatIndianCurrency(awarded) });
    breakdown.push({ label: 'Amount Claimed', value: formatIndianCurrency(claimed) });
    breakdown.push({ label: 'Difference', value: formatIndianCurrency(difference) });

    if (difference <= 0) {
      breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(0) });
      return {
        fee: 0,
        section: suitType.section,
        suitLabel: suitType.label,
        valueBasis: suitType.valueBasis,
        effectiveValue: 0,
        breakdown,
        isExempt: false,
      };
    }

    const { fee, slab } = computeAdValoremFee(difference);
    breakdown.push({ label: 'Slab Applied', value: `Slab ${slab.slabLabel} (${(slab.rate * 100).toFixed(1)}%)` });
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: difference,
      breakdown,
      slabApplied: slab,
      isExempt: false,
    };
  }

  // ── Step 7: Handle fraction_of_fee ───────────────────────────────────────

  if (suitType.feeMethod === 'fraction_of_fee') {
    const fractionMultiplier = suitType.fraction ?? 1;
    breakdown.push({ label: 'Original Suit Value', value: formatIndianCurrency(effectiveValue) });

    const { fee: fullFee, slab } = computeAdValoremFee(effectiveValue);
    breakdown.push({ label: 'Full Ad Valorem Fee', value: formatIndianCurrency(fullFee) });
    breakdown.push({ label: 'Fraction Applied', value: `${fractionMultiplier === 0.5 ? '1/2' : fractionMultiplier}` });

    const fee = Math.ceil(fullFee * fractionMultiplier);
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue,
      breakdown,
      slabApplied: slab,
      isExempt: false,
    };
  }

  // ── Step 8: Ad valorem (full or fractional) ──────────────────────────────

  if (suitType.id === 'landlord_tenant') {
    const premium = Math.round(input.values['premium'] ?? 0);
    breakdown.push({ label: 'Annual rent', value: formatIndianCurrency(input.values['amount'] ?? 0) });
    breakdown.push({ label: 'Premium', value: premium > 0 ? formatIndianCurrency(premium) : 'None' });
    breakdown.push({ label: 'Rent plus premium', value: formatIndianCurrency(effectiveValue) });
  } else {
    breakdown.push({ label: 'Value Entered', value: formatIndianCurrency(effectiveValue) });
  }

  let valueForComputation = effectiveValue;
  if (suitType.feeMethod === 'ad_valorem_fraction' && suitType.fraction) {
    valueForComputation = Math.round(effectiveValue * suitType.fraction);
    const fractionLabel = suitType.fraction === 0.5 ? '1/2' : suitType.fraction === 0.25 ? '1/4' : suitType.fraction === 0.2 ? '1/5' : `${suitType.fraction}`;
    breakdown.push({
      label: 'Fraction Applied',
      value: `${fractionLabel} of ${formatIndianCurrency(effectiveValue)} = ${formatIndianCurrency(valueForComputation)}`,
    });
  }

  if (suitType.minimumValue && valueForComputation < suitType.minimumValue) {
    breakdown.push({
      label: 'Minimum Threshold',
      value: `Value raised from ${formatIndianCurrency(valueForComputation)} to minimum ${formatIndianCurrency(suitType.minimumValue)}`,
    });
    valueForComputation = suitType.minimumValue;
  }

  const { fee: computedFee, slab } = computeAdValoremFee(valueForComputation);
  breakdown.push({
    label: 'Slab Applied',
    value: `Slab ${slab.slabLabel} (${(slab.rate * 100).toFixed(1)}%)`,
  });

  let finalFee = computedFee;
  if (suitType.feeCap && computedFee > suitType.feeCap) {
    breakdown.push({
      label: 'Fee Cap',
      value: `Capped from ${formatIndianCurrency(computedFee)} to maximum ${formatIndianCurrency(suitType.feeCap)}`,
    });
    finalFee = suitType.feeCap;
  }

  breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(finalFee) });

  return {
    fee: finalFee,
    section: suitType.section,
    suitLabel: suitType.label,
    valueBasis: suitType.valueBasis,
    effectiveValue: valueForComputation,
    breakdown,
    slabApplied: slab,
    isExempt: false,
  };
}

// ── Helpers ────────────────────────────────────────────────────────────────

function fixedTieredResult(
  suitType: SuitTypeDefinition,
  value: number,
  tiers: readonly FixedFeeTier[],
  breakdown: BreakdownStep[]
): FeeResult {
  breakdown.push({ label: 'Value Entered', value: formatIndianCurrency(value) });
  const { fee, tierDescription } = lookupFixedTieredFee(value, tiers, tiers === SEC_47_TIERS ? 'section 47' : 'fee table');
  breakdown.push({ label: 'Fee', value: tierDescription });
  breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
  return {
    fee,
    section: suitType.section,
    suitLabel: suitType.label,
    valueBasis: suitType.valueBasis,
    effectiveValue: value,
    breakdown,
    isExempt: false,
  };
}

/** Reduce the entered values to the single amount the fee is charged on. */
function resolveValue(input: CalculatorInput, suitType: SuitTypeDefinition): number {
  const values = input.values;
  const amount = (id: string) => values[id] ?? 0;

  if (suitType.inputFields.length === 0) return 0;

  switch (suitType.id) {
    case 'mortgage_redemption':
      // s.32(8): amount due, or one-fourth of the principal, whichever is higher.
      return Math.round(Math.max(amount('amountDue'), amount('principal') / 4));
    case 'set_aside_attachment':
      // s.39(1): one-fourth of the market value, or the attachment amount, whichever is less.
      return Math.round(Math.min(amount('marketValue') / 4, amount('attachmentAmount')));
    case 'mortgage_sub_mortgage':
      // s.32(5)(b): the entire original claim when sale of the original property is sought.
      return Math.round(amount('originalClaim') > 0 ? amount('originalClaim') : amount('amount'));
  }

  const numbers = suitType.inputFields.map((field) => amount(field.id));
  switch (suitType.comparison) {
    case 'higher':
      return Math.round(Math.max(...numbers));
    case 'lower':
      return Math.round(Math.min(...numbers));
    case 'sum':
      return Math.round(numbers.reduce((a, b) => a + b, 0));
    default:
      return Math.round(numbers[0]);
  }
}
