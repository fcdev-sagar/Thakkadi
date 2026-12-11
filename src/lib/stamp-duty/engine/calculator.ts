import type { BreakdownStep, StampDutyInput, StampDutyResult } from '@/types/stamp-duty';
import { getInstrumentById } from '../constants/instruments';
import { PLACE_LABELS, REGISTRATION_FEE_UNCONFIRMED_NOTE, SURCHARGE_PERCENT } from '../constants/rates';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';
import { computeDuty } from './duty';
import { computeCess, computeSurcharge } from './add-ons';
import { addOnApplies, isFamilyDeal } from './place';
import { computeRegistrationFee } from './registration-fee';

const UNCONFIRMED_ADD_ON_NOTE =
  'Whether additional duty (cess) and surcharge apply to this document is unconfirmed. Neither is included here. Confirm with the sub‑registrar.';

const LEASE_FAMILY_NOTE =
  'Leases to close family members may pay a lower fixed duty under the Act; confirm with the sub‑registrar.';
const LEASE_FAMILY_INSTRUMENTS: readonly string[] = ['lease_short_term', 'lease_long_term'];

export function calculateStampDuty(input: StampDutyInput): StampDutyResult {
  const instrument = getInstrumentById(input.instrumentId);
  if (!instrument) {
    throw new Error(`Unknown instrument: ${input.instrumentId}`);
  }

  const base = computeDuty(instrument, input);
  const duty = base.duty;
  const place = input.place ?? 'city';

  // Cess and surcharge are percentages of the duty, also on the family fixed amounts.
  const cess = duty > 0 && addOnApplies(instrument.cess, input) ? computeCess(duty) : 0;
  const surcharge = duty > 0 && addOnApplies(instrument.surcharge, input) ? computeSurcharge(duty, place) : 0;

  // Registration fee: only the Article I ad valorem documents are verified; family deeds are not.
  const verifiedFee = instrument.registrationFee === 'two_percent' && !isFamilyDeal(instrument, input);
  const registrationFee = verifiedFee ? computeRegistrationFee(base.baseValue) : null;
  const registrationFeeNote = registrationFee === null
    ? REGISTRATION_FEE_UNCONFIRMED_NOTE
    : 'Registration fee of 2% in force from 31 August 2025 (notification RD/46/MNMU/2025).';

  const totalPayable = duty + cess + surcharge + (registrationFee ?? 0);
  const totalExcludesRegistrationFee = registrationFee === null && instrument.dutyMethod !== 'nil';

  const unconfirmedAddOns = instrument.cess === 'unconfirmed' || instrument.surcharge === 'unconfirmed';
  const notes = [
    ...base.notes,
    ...(unconfirmedAddOns ? [UNCONFIRMED_ADD_ON_NOTE] : []),
    ...(LEASE_FAMILY_INSTRUMENTS.includes(instrument.id) ? [LEASE_FAMILY_NOTE] : []),
  ];

  const charges: readonly BreakdownStep[] = [
    ...(cess > 0 ? [{ label: 'Additional duty / cess (10% of stamp duty)', value: formatIndianCurrency(cess) }] : []),
    ...(surcharge > 0
      ? [{
          label: `Surcharge (${SURCHARGE_PERCENT[place]}% of stamp duty, ${PLACE_LABELS[place]})`,
          value: formatIndianCurrency(surcharge),
        }]
      : []),
  ];

  const registrationStep: BreakdownStep = registrationFee === null
    ? { label: 'Registration fee', value: 'Ask the sub‑registrar', noWrap: true }
    : { label: 'Registration fee (2%)', value: formatIndianCurrency(registrationFee) };

  const breakdown: readonly BreakdownStep[] = [
    ...base.steps,
    ...charges,
    registrationStep,
    {
      label: totalExcludesRegistrationFee ? 'Total payable (excluding registration fee)' : 'Total payable',
      value: formatIndianCurrency(totalPayable),
      isHighlight: true,
    },
  ];

  return {
    instrumentLabel: instrument.label,
    section: isFamilyDeal(instrument, input) && instrument.familySection ? instrument.familySection : instrument.section,
    sectionNote: instrument.sectionNote,
    dutyValue: base.dutyValue,
    stampDuty: duty,
    surcharge,
    cess,
    registrationFee,
    registrationFeeNote,
    totalPayable,
    totalExcludesRegistrationFee,
    notes,
    breakdown,
    isNilDuty: instrument.dutyMethod === 'nil',
    propertyValue: input.propertyValue ?? 0,
  };
}
