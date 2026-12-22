import type { BreakdownStep, StampDutyInput, StampDutyResult } from '@/types/stamp-duty';
import { getInstrumentById } from '../constants/instruments';
import { PLACE_LABELS, REGISTRATION_FEE_UNCONFIRMED_NOTE, SURCHARGE_PERCENT } from '../constants/rates';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';
import { computeDuty } from './duty';
import { computeCess, computeSurcharge, isSmallMortgageSurchargeExempt } from './add-ons';
import { addOnApplies, isFamilyDeal } from './place';
import { computeRegistrationFee } from './registration-fee';

const UNCONFIRMED_ADD_ON_NOTE =
  'Whether additional duty (cess) and surcharge apply to this document is unconfirmed. Neither is included here. Confirm with the sub‑registrar.';

const NOT_APPLICABLE_REG_NOTE =
  'Affidavits are sworn before a notary or magistrate. Registration is not required, so no registration fee is included.';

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
  const familyDeal = isFamilyDeal(instrument, input);
  const familyPoa = familyDeal && instrument.familyKind === 'poa';

  // Cess and surcharge are percentages of the duty, also on the family fixed amounts (except fixed family POA).
  const cess = duty > 0 && !familyPoa && addOnApplies(instrument.cess, input) ? computeCess(duty) : 0;
  const surchargeExemptSmallMortgage =
    duty > 0 &&
    addOnApplies(instrument.surcharge, input) &&
    isSmallMortgageSurchargeExempt(instrument.id, place, base.baseValue);
  const surcharge =
    duty > 0 && !familyPoa && addOnApplies(instrument.surcharge, input)
      ? computeSurcharge(duty, place, { instrumentId: instrument.id, amountSecured: base.baseValue })
      : 0;

  // Registration fee: Article I and Article III(a)(i) JDA are verified; family deeds are not; affidavits are not registered at an SRO.
  const notApplicableReg = instrument.registrationFee === 'not_applicable';
  const verifiedFee =
    (instrument.registrationFee === 'two_percent' || instrument.registrationFee === 'two_percent_per_hundred') &&
    !familyDeal;
  const registrationFee = notApplicableReg
    ? 0
    : verifiedFee
      ? computeRegistrationFee(base.baseValue, instrument.registrationFee)
      : null;
  const registrationFeeNote = notApplicableReg
    ? NOT_APPLICABLE_REG_NOTE
    : registrationFee === null
      ? REGISTRATION_FEE_UNCONFIRMED_NOTE
      : instrument.registrationFee === 'two_percent_per_hundred'
        ? 'Registration fee of 2% (Rs 2 per Rs 100 or part thereof) in force from 31 August 2025 (notification RD/46/MNMU/2025).'
        : 'Registration fee of 2% in force from 31 August 2025 (notification RD/46/MNMU/2025).';

  const totalPayable = duty + cess + surcharge + (registrationFee ?? 0);
  const totalExcludesRegistrationFee = registrationFee === null && instrument.dutyMethod !== 'nil';

  const unconfirmedAddOns = !familyPoa && (instrument.cess === 'unconfirmed' || instrument.surcharge === 'unconfirmed');
  const smallMortgageNote = surchargeExemptSmallMortgage
    ? place === 'village'
      ? 'No rural surcharge applies on a mortgage up to Rs 2,000 (Karnataka Panchayat Raj Act s. 205(1) First Proviso).'
      : 'No municipal surcharge applies on a mortgage up to Rs 2,500 (Karnataka Municipalities Act s. 99(1) Proviso).'
    : null;
  const notes = [
    ...base.notes,
    ...(smallMortgageNote ? [smallMortgageNote] : []),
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

  const registrationStep: BreakdownStep = notApplicableReg
    ? { label: 'Registration fee', value: 'Not applicable', noWrap: true }
    : registrationFee === null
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
