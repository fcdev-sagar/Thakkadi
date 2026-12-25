import type { CalculatorInput, FeeResult, BreakdownStep, FixedFeeTier, SlabApplication, SuitTypeDefinition } from '@/types/court-fee';
import { getSuitTypeById, SEC_47_TIERS } from '@/lib/court-fee/constants/suit-categories';
import { computeAdValoremFee } from './ad-valorem';
import { lookupFixedTieredFee } from './fixed-fees';
import { computeProbateFee, probateFeeNeedsCapNote, rs, PROBATE_APPLICATION_NOTE, PROBATE_CAP_NOTE, PROBATE_CONTEST_NOTE } from './probate-fees';
import { wholeRupeesUp } from '@/lib/court-fee/utils/whole-rupees';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';

const ADOPTION_COURT_NOTE =
  'Sec. 25(a) Rs. 25 applies only in a Civil Judge (formerly Junior Division) court up to Rs. 5,000. In a Senior Civil Judge court, Bengaluru City Civil Court or Family Court, Sec. 25(b) charges Rs. 100 up to Rs. 15,000 and Rs. 250 above Rs. 15,000.';

const HABEAS_NOTE =
  'No fee applies to a petition by the person in custody. If someone else files it, confirm the fee with the High Court registry.';

/** Words to put after an equation whose answer was rounded, so it does not read as exact. */
const roundedUp = (exact: number) => (wholeRupeesUp(exact) - exact > 0.0001 ? ' (rounded up to the next rupee)' : '');
const roundedNearest = (exact: number) => (Number.isInteger(exact) ? '' : ' (rounded to the nearest rupee)');

/** Format a slab-by-slab Schedule I, Article 1 computation string. */
function formatSlabComputation(value: number, fee: number, slab: SlabApplication, prefix = '', suffix = ''): string {
  const ratePct = `${Number((slab.rate * 100).toFixed(2))}%`;
  const roundedValue = Math.round(value);
  const note = roundedUp(slab.baseFee + slab.amountInSlab * slab.rate);
  const core =
    slab.baseFee === 0
      ? `Schedule I, Art. 1, Slab ${slab.slabLabel}: ${ratePct} of ${formatIndianCurrency(roundedValue)} = ${formatIndianCurrency(fee)}`
      : `Schedule I, Art. 1, Slab ${slab.slabLabel}: ${formatIndianCurrency(slab.baseFee)} (up to ${formatIndianCurrency(roundedValue - slab.amountInSlab)}) + ${ratePct} of ${formatIndianCurrency(slab.amountInSlab)} (${formatIndianCurrency(slab.feeInSlab)}) = ${formatIndianCurrency(fee)}`;
  return `${prefix}${core}${note}${suffix}`;
}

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
      ...(suitType.id === 'habeas_corpus' ? { notes: [HABEAS_NOTE] } : {}),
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
    const computation = formatSlabComputation(
      effectiveValue,
      damagesFee,
      slab,
      '',
      `. Total with ${formatIndianCurrency(fixed)} fixed fee = ${formatIndianCurrency(fee)}`,
    );
    return { fee, section: suitType.section, suitLabel: suitType.label, valueBasis: suitType.valueBasis, effectiveValue, breakdown, slabApplied: slab, computation, isExempt: false };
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

    let computation = baseFee.tierDescription;
    if (extension > 0) {
      const extensionFee = computeProbateFee(extension);
      const extensionCharge = Math.ceil(extensionFee.fee * 1.5);
      breakdown.push({ label: 'Added by Extension', value: formatIndianCurrency(extension) });
      breakdown.push({
        label: 'Extension Fee (1.5x)',
        value: `${formatIndianCurrency(extensionFee.fee)} x 1.5 = ${formatIndianCurrency(extensionCharge)}`,
      });
      fee += extensionCharge;
      const extensionText =
        `Added by extension, ${rs(extension)}: ${extensionFee.tierDescription} ` +
        `One and a half times ${rs(extensionFee.fee)} = ${rs(extensionCharge)}${roundedUp(extensionFee.fee * 1.5)}.`;
      computation = base > 0
        ? `In the certificate, ${rs(base)}: ${baseFee.tierDescription} ${extensionText} ` +
          `Court fee: ${rs(baseFee.fee)} + ${rs(extensionCharge)} = ${rs(fee)}.`
        : extensionText;
    }

    if (probateFeeNeedsCapNote(base) || probateFeeNeedsCapNote(extension)) {
      notes.push(PROBATE_CAP_NOTE);
    }
    notes.push(PROBATE_APPLICATION_NOTE);
    if (!suitType.isExtendedProbate) notes.push(PROBATE_CONTEST_NOTE);
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: base + extension,
      breakdown,
      computation,
      notes,
      isExempt: false,
    };
  }

  // ── Step 6: Handle difference_ad_valorem ─────────────────────────────────

  if (suitType.feeMethod === 'difference_ad_valorem') {
    const awarded = Math.round(input.values['awardedAmount'] ?? 0);
    const claimed = Math.round(input.values['claimedAmount'] ?? 0);
    // Section 48: either side can appeal, so a body asking for a lower award also pays on the difference.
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
    const prefix = `Difference: ${formatIndianCurrency(claimed)} - ${formatIndianCurrency(awarded)} = ${formatIndianCurrency(difference)}. `;
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: difference,
      breakdown,
      slabApplied: slab,
      computation: formatSlabComputation(difference, fee, slab, prefix),
      isExempt: false,
    };
  }

  // ── Step 6b: Direct plaint/appeal fee option for Sec. 49 / Art. 5 / Art. 5A ─

  if (
    (suitType.id === 'appeal_general' || suitType.id === 'review_within_90d' || suitType.id === 'review_after_90d') &&
    (input.values['plaintFee'] ?? 0) > 0
  ) {
    const plaintFee = Math.round(input.values['plaintFee'] ?? 0);
    const fractionMultiplier = suitType.feeMethod === 'fraction_of_fee' ? (suitType.fraction ?? 1) : 1;
    const fee = Math.ceil(plaintFee * fractionMultiplier);
    breakdown.push({ label: 'Fee Payable on Plaint / Appeal', value: formatIndianCurrency(plaintFee) });
    if (fractionMultiplier !== 1) {
      breakdown.push({ label: 'Fraction Applied', value: fractionMultiplier === 0.5 ? '1/2' : String(fractionMultiplier) });
    }
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    const computation =
      fractionMultiplier === 0.5
        ? `1/2 of fee payable on plaint or appeal (${formatIndianCurrency(plaintFee)}) = ${formatIndianCurrency(fee)}${roundedUp(plaintFee * fractionMultiplier)}`
        : `Same fee as payable in the court of first instance: ${formatIndianCurrency(fee)}`;
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue: 0,
      breakdown,
      computation,
      isExempt: false,
    };
  }

  if (
    (suitType.id === 'appeal_general' || suitType.id === 'review_within_90d' || suitType.id === 'review_after_90d') &&
    effectiveValue <= 0
  ) {
    throw new Error('Enter either the subject-matter value or the fee payable in the court of first instance');
  }

  // ── Step 7: Handle fraction_of_fee ───────────────────────────────────────

  if (suitType.feeMethod === 'fraction_of_fee') {
    const fractionMultiplier = suitType.fraction ?? 1;
    const fracText = fractionMultiplier === 0.5 ? '1/2' : String(fractionMultiplier);
    const valueLabel =
      suitType.id === 'insolvency_petition' ? 'Compensation Claimed'
      : suitType.id === 'succession_appeal' ? 'Value of Subject Matter'
      : 'Original Suit Value';
    breakdown.push({ label: valueLabel, value: formatIndianCurrency(effectiveValue) });

    const { fee: fullFee, slab } = computeAdValoremFee(effectiveValue);
    breakdown.push({ label: 'Full Ad Valorem Fee', value: formatIndianCurrency(fullFee) });
    breakdown.push({ label: 'Fraction Applied', value: fracText });

    const fee = Math.ceil(fullFee * fractionMultiplier);
    breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(fee) });
    const computation = formatSlabComputation(
      effectiveValue,
      fullFee,
      slab,
      '',
      `. Fraction applied: ${fracText} of ${formatIndianCurrency(fullFee)} = ${formatIndianCurrency(fee)}${roundedUp(fullFee * fractionMultiplier)}`,
    );
    return {
      fee,
      section: suitType.section,
      suitLabel: suitType.label,
      valueBasis: suitType.valueBasis,
      effectiveValue,
      breakdown,
      slabApplied: slab,
      computation,
      isExempt: false,
    };
  }

  // ── Step 8: Ad valorem (full or fractional) ──────────────────────────────

  const derivationParts: string[] = [];
  if (suitType.id === 'landlord_tenant') {
    const rent = Math.round(input.values['amount'] ?? 0);
    const premium = Math.round(input.values['premium'] ?? 0);
    breakdown.push({ label: 'Annual rent', value: formatIndianCurrency(rent) });
    breakdown.push({ label: 'Premium', value: premium > 0 ? formatIndianCurrency(premium) : 'None' });
    breakdown.push({ label: 'Rent plus premium', value: formatIndianCurrency(effectiveValue) });
    if (premium > 0) {
      derivationParts.push(`Rent ${formatIndianCurrency(rent)} + premium ${formatIndianCurrency(premium)} = ${formatIndianCurrency(effectiveValue)}.`);
    }
  } else {
    breakdown.push({ label: 'Value Entered', value: formatIndianCurrency(effectiveValue) });
    if (suitType.id === 'mortgage_redemption') {
      const due = Math.round(input.values['amountDue'] ?? 0);
      const quarter = Math.round((input.values['principal'] ?? 0) / 4);
      if (effectiveValue !== due) {
        const principal = Math.round(input.values['principal'] ?? 0);
        derivationParts.push(`1/4 of principal ${formatIndianCurrency(principal)} = ${formatIndianCurrency(quarter)}${roundedNearest(principal / 4)}.`);
      }
    } else if (suitType.id === 'set_aside_attachment') {
      const mv = Math.round(input.values['marketValue'] ?? 0);
      const quarter = Math.round(mv / 4);
      const att = Math.round(input.values['attachmentAmount'] ?? 0);
      if (quarter <= att) {
        derivationParts.push(`1/4 of ${formatIndianCurrency(mv)} = ${formatIndianCurrency(quarter)}${roundedNearest(mv / 4)}.`);
      }
    }
  }

  let valueForComputation = effectiveValue;
  if (suitType.feeMethod === 'ad_valorem_fraction' && suitType.fraction) {
    valueForComputation = Math.round(effectiveValue * suitType.fraction);
    const fractionLabel = suitType.fraction === 0.5 ? '1/2' : suitType.fraction === 0.25 ? '1/4' : suitType.fraction === 0.2 ? '1/5' : `${suitType.fraction}`;
    breakdown.push({
      label: 'Fraction Applied',
      value: `${fractionLabel} of ${formatIndianCurrency(effectiveValue)} = ${formatIndianCurrency(valueForComputation)}`,
    });
    derivationParts.push(`${fractionLabel} of ${formatIndianCurrency(effectiveValue)} = ${formatIndianCurrency(valueForComputation)}${roundedNearest(effectiveValue * suitType.fraction)}.`);
  }

  if (suitType.minimumValue && valueForComputation < suitType.minimumValue) {
    const beforeFloor = valueForComputation;
    breakdown.push({
      label: 'Minimum Threshold',
      value: `Value raised from ${formatIndianCurrency(beforeFloor)} to minimum ${formatIndianCurrency(suitType.minimumValue)}`,
    });
    derivationParts.push(`Raised from ${formatIndianCurrency(beforeFloor)} to minimum ${formatIndianCurrency(suitType.minimumValue)}.`);
    valueForComputation = suitType.minimumValue;
  }

  const { fee: computedFee, slab } = computeAdValoremFee(valueForComputation);
  breakdown.push({
    label: 'Slab Applied',
    value: `Slab ${slab.slabLabel} (${(slab.rate * 100).toFixed(1)}%)`,
  });

  let finalFee = computedFee;
  let capSuffix = '';
  if (suitType.feeCap && computedFee > suitType.feeCap) {
    breakdown.push({
      label: 'Fee Cap',
      value: `Capped from ${formatIndianCurrency(computedFee)} to maximum ${formatIndianCurrency(suitType.feeCap)}`,
    });
    finalFee = suitType.feeCap;
    capSuffix = `. Capped at maximum ${formatIndianCurrency(suitType.feeCap)}`;
  }

  breakdown.push({ label: 'Court Fee', value: formatIndianCurrency(finalFee) });

  const prefix = derivationParts.length > 0 ? `${derivationParts.join(' ')} ` : '';
  const computation = formatSlabComputation(valueForComputation, computedFee, slab, prefix, capSuffix);

  return {
    fee: finalFee,
    section: suitType.section,
    suitLabel: suitType.label,
    valueBasis: suitType.valueBasis,
    effectiveValue: valueForComputation,
    breakdown,
    slabApplied: slab,
    computation,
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
  const notes = suitType.id === 'adoption' ? [ADOPTION_COURT_NOTE] : undefined;
  return {
    fee,
    section: suitType.section,
    suitLabel: suitType.label,
    valueBasis: suitType.valueBasis,
    effectiveValue: value,
    breakdown,
    ...(notes ? { notes } : {}),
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
