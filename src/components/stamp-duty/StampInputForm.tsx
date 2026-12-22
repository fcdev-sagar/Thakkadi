'use client';

import { useCallback, useState } from 'react';
import type { InstrumentDefinition, StampDutyInput } from '@/types/stamp-duty';
import { validateStampDutyInput } from '@/lib/stamp-duty/utils/validation';
import { placeQuestions } from '@/lib/stamp-duty/engine/place';
import { FAMILY_MEMBERS } from '@/lib/stamp-duty/constants/families';
import { PLACE_LABELS } from '@/lib/stamp-duty/constants/rates';
import CurrencyInput from '@/components/ui/CurrencyInput';
import StampChoice from './StampChoice';

interface StampInputFormProps {
  readonly instrument: InstrumentDefinition;
  readonly input: StampDutyInput;
  readonly onChangeInput: (partial: Partial<StampDutyInput>) => void;
  readonly onCalculate: () => void;
  readonly onBack: () => void;
  readonly error: string | null;
}

const PLACE_OPTIONS = (['city', 'town', 'village'] as const).map((value) => ({ value, label: PLACE_LABELS[value] }));
const YES_NO = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] as const;
const yesNo = (v: boolean | undefined) => (v === undefined ? undefined : v ? 'yes' : 'no');

export default function StampInputForm({
  instrument,
  input,
  onChangeInput,
  onCalculate,
  onBack,
  error,
}: StampInputFormProps) {
  const [localError, setLocalError] = useState<{ message: string; field: string } | null>(null);
  const displayError = localError?.message ?? error;
  const errorField = localError?.field ?? null;
  const errorProps = (field: string) => (errorField === field ? { 'aria-invalid': true as const, 'aria-describedby': 'stamp-input-error' } : {});
  const choiceError = (field: string) => (errorField === field ? displayError ?? undefined : undefined);
  // Money fields and yes/no questions show their own message; other errors use the box above the button.
  const shownInline = errorField === 'propertyValue' || errorField === 'annualRent' || (errorField?.includes('-') ?? false);
  const questions = placeQuestions(instrument, input);
  const isFamily = instrument.familyKind !== undefined && input.isFamilyRelation === true;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const validation = validateStampDutyInput(input, instrument);
      if (!validation.success) {
        setLocalError({ message: validation.error, field: validation.field });
        document.getElementById(validation.field)?.focus();
        return;
      }
      setLocalError(null);
      onCalculate();
    },
    [onCalculate, input, instrument],
  );

  return (
    <div className="animate-in">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm mb-4 cursor-pointer hover:opacity-80 transition-opacity"
        style={{ color: 'var(--color-accent)', fontWeight: 600 }}
        aria-label="Go back to instruments"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to instruments
      </button>

      <h2
        className="text-lg font-semibold mb-1"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
      >
        {instrument.label}
      </h2>
      <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        {instrument.description}
      </p>

      <form onChangeCapture={() => setLocalError(null)} onSubmit={handleSubmit} className="flex flex-col gap-4">
        {instrument.familyKind && (
          <StampChoice
            name="family"
            label={
              instrument.familyKind === 'poa'
                ? 'Is this power given to a listed family member, free, and with no interest of their own in the property?'
                : 'Is this between family members?'
            }
            help={`Family members for this deed: ${FAMILY_MEMBERS[instrument.familyKind]}${instrument.familyKind === 'poa' ? ' Answer No if they paid for the power, or already have an interest in the property, such as an agreement to buy it. That power pays full duty.' : ''}`}
            options={[{ value: 'yes', label: 'Yes, family member' }, { value: 'no', label: 'No' }]}
            selected={yesNo(input.isFamilyRelation)}
            onSelect={(v) => onChangeInput({ isFamilyRelation: v === 'yes' })}
            error={choiceError('family-yes')}
          />
        )}

        {instrument.requiresValue && !isFamily && (
          <CurrencyInput
            id="propertyValue"
            label={instrument.valueLabel ?? 'Value'}
            placeholder="e.g. 50,00,000"
            helpText={instrument.valueHelp}
            error={errorField === 'propertyValue' ? displayError ?? undefined : undefined}
            value={input.propertyValue}
            onChange={(val) => onChangeInput({ propertyValue: val })}
          />
        )}

        {instrument.asksFirstSaleFlat && (
          <StampChoice
            name="firstSale"
            label="Is this the first sale of a new flat or apartment from the builder?"
            help="Only the first sale of a new flat or apartment gets the lower rates (2% up to Rs 20 lakh, 3% up to Rs 45 lakh). Resales, plots, houses and land pay 5%."
            options={YES_NO}
            selected={yesNo(input.isFirstSaleFlat)}
            onSelect={(v) => onChangeInput({ isFirstSaleFlat: v === 'yes' })}
            error={choiceError('firstSale-yes')}
          />
        )}

        {instrument.requiresLeaseTerm && (
          <div className="form-group">
            <label htmlFor="leaseTermYears" className="form-label">Lease term (years)</label>
            <input
              {...errorProps('leaseTermYears')}
              id="leaseTermYears"
              type="number"
              min="0.01"
              max="30"
              step="any"
              className="form-input"
              placeholder="e.g. 1.5"
              value={input.leaseTermYears ?? ''}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onChangeInput({ leaseTermYears: isNaN(val) ? undefined : val });
              }}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
              Enter 0.92 for 11 months, or 1.5 for 18 months. Over 1 year up to 10 years pays 1%.
            </p>
          </div>
        )}

        {instrument.requiresLeaseTerm && (input.leaseTermYears ?? 0) > 0 && (input.leaseTermYears ?? 0) <= 1 && (
          <StampChoice
            name="leaseUse"
            label="Is the leased property residential or commercial?"
            options={[{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial or industrial' }]}
            selected={input.leaseUse}
            onSelect={(v) => onChangeInput({ leaseUse: v })}
            error={choiceError('leaseUse-residential')}
          />
        )}

        {instrument.requiresLeaseAmounts && (
          <>
            <CurrencyInput
              id="annualRent"
              label="Average annual rent"
              placeholder="e.g. 1,20,000"
              helpText="Total rent for the whole term divided by the number of years"
              error={errorField === 'annualRent' ? displayError ?? undefined : undefined}
              value={input.annualRent}
              onChange={(val) => onChangeInput({ annualRent: val })}
            />
            <CurrencyInput
              id="premium"
              label="Premium, fine, advance and security deposit (total)"
              placeholder="e.g. 5,00,000"
              helpText="Leave blank if there is none"
              value={input.premium}
              onChange={(val) => onChangeInput({ premium: val })}
            />
          </>
        )}

        {instrument.asksPerpetual && (
          <StampChoice
            name="perpetual"
            label="Is the lease in perpetuity (forever, or with no fixed end)?"
            help="Only a lease in perpetuity carries additional duty (cess) and surcharge."
            options={YES_NO}
            selected={yesNo(input.isPerpetual)}
            onSelect={(v) => onChangeInput({ isPerpetual: v === 'yes' })}
            error={choiceError('perpetual-yes')}
          />
        )}

        {(instrument.asksAttorneys || (instrument.familyKind === 'poa' && isFamily)) && (
          <StampChoice
            name="attorneys"
            label="How many people are given the power?"
            options={[{ value: 'up_to_5', label: 'Up to 5' }, { value: 'six_to_ten', label: '6 to 10' }]}
            selected={input.attorneys ?? (instrument.familyKind === 'poa' ? 'up_to_5' : undefined)}
            onSelect={(v) => onChangeInput({ attorneys: v })}
            error={choiceError('attorneys-up_to_5')}
          />
        )}

        {instrument.requiresShareCount && (
          <div className="form-group">
            <label htmlFor="shareCount" className="form-label">Number of shares</label>
            <input
              {...errorProps('shareCount')}
              id="shareCount"
              type="number"
              min="1"
              className="form-input"
              placeholder="e.g. 3"
              value={input.shareCount ?? ''}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                onChangeInput({ shareCount: isNaN(val) ? undefined : val });
              }}
            />
          </div>
        )}

        {questions.place && (
          <StampChoice
            name="place"
            layout="list"
            label="Where is the property?"
            options={PLACE_OPTIONS}
            selected={input.place}
            onSelect={(v) => onChangeInput({ place: v })}
            error={choiceError('place-city')}
          />
        )}

        {questions.bmrda && (
          <StampChoice
            name="bmrda"
            label="Is the property inside the Bengaluru Metropolitan Region (BMRDA) limits?"
            help={isFamily ? 'Inside BMRDA the family duty is Rs 5,000 even outside the city.' : undefined}
            options={YES_NO}
            selected={yesNo(input.inBmrda)}
            onSelect={(v) => onChangeInput({ inBmrda: v === 'yes' })}
            error={choiceError('bmrda-yes')}
          />
        )}

        {questions.uda && (
          <StampChoice
            name="uda"
            label="Is the property inside an Urban Development Authority (UDA) area?"
            options={YES_NO}
            selected={yesNo(input.inUda)}
            onSelect={(v) => onChangeInput({ inUda: v === 'yes' })}
            error={choiceError('uda-yes')}
          />
        )}

        {displayError && !shownInline && (
          <div id="stamp-input-error" role="alert" className="alert-danger">
            {displayError}
          </div>
        )}

        <button type="submit" className="btn btn-primary w-full mt-2">
          Calculate Stamp Duty &amp; Fees
        </button>
      </form>
    </div>
  );
}
