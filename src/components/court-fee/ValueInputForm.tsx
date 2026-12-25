'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import type { SuitTypeDefinition } from '@/types/court-fee';
import CurrencyInput from '@/components/ui/CurrencyInput';
import SectionBadge from '@/components/ui/SectionBadge';
import { validateSuitInputs } from '@/lib/court-fee/utils/validation';
import { usesLandValueRule } from '@/lib/court-fee/constants/suit-categories';
import { sectionPageHref } from '@/data/laws/section-pages';

interface ValueInputFormProps {
  readonly suitType: SuitTypeDefinition;
  readonly values: Record<string, number>;
  readonly onChangeField: (field: string, value: number) => void;
  readonly onCalculate: () => void;
  readonly onBack: () => void;
  readonly error: string | null;
}

export default function ValueInputForm({
  suitType,
  values,
  onChangeField,
  onCalculate,
  onBack,
  error,
}: ValueInputFormProps) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      // For fixed/exempt suits with no input fields, just calculate
      if (suitType.inputFields.length === 0) {
        onCalculate();
        return;
      }

      const validationError = validateSuitInputs(values, suitType.inputFields);
      if (validationError) {
        const invalid = Object.fromEntries(suitType.inputFields.map(field => [field.id, validateSuitInputs(values, [field])]).filter(([, message]) => message)) as Record<string, string>;
        setFieldErrors(invalid);
        setLocalError(validationError);
        document.getElementById(Object.keys(invalid)[0])?.focus();
        return;
      }

      setFieldErrors({});
      setLocalError(null);
      onCalculate();
    },
    [suitType, values, onCalculate]
  );

  const displayError = localError ?? error;
  const hasNoInputs = suitType.inputFields.length === 0;

  return (
    <div className="animate-in">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm mb-4 cursor-pointer hover:opacity-80 transition-opacity"
        style={{ color: 'var(--color-accent)', fontWeight: 600 }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to suit types
      </button>

      <div className="flex items-start gap-3 mb-4">
        <div className="flex-1">
          <h2
            className="text-lg font-semibold mb-0.5"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
          >
            {suitType.label}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <SectionBadge section={suitType.section} />
            <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {suitType.valueBasis}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {hasNoInputs ? (
          <div
            className="text-center py-8 rounded-lg mb-4"
            style={{
              background: 'var(--color-surface-muted)',
            }}
          >
            <div
              className="w-10 h-10 rounded-lg mx-auto mb-3 flex items-center justify-center text-lg"
              style={{
                background: suitType.feeMethod === 'exempt' ? 'rgba(45, 90, 61, 0.1)' : 'rgba(212, 175, 55, 0.1)',
                color: suitType.feeMethod === 'exempt' ? 'var(--color-success)' : 'var(--color-accent)',
              }}
            >
              {suitType.feeMethod === 'exempt' ? '\u2713' : '\u20B9'}
            </div>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {suitType.feeMethod === 'exempt'
                ? 'This petition is exempt from court fees.'
                : `Fixed fee: ${suitType.valueBasis}`}
            </p>
            <p className="text-xs mt-1.5" style={{ color: 'var(--color-text-secondary)' }}>
              No additional input required — click below to view details
            </p>
          </div>
        ) : (
          suitType.inputFields.map((field) => (
            <CurrencyInput
              key={field.id}
              id={field.id}
              label={field.label}
              placeholder={field.placeholder}
              helpText={field.helpText}
              value={values[field.id]}
              error={fieldErrors[field.id]}
              onChange={(val) => { onChangeField(field.id, val); setLocalError(null); setFieldErrors(previous => { const next = { ...previous }; delete next[field.id]; return next; }); }}
            />
          ))
        )}

        {usesLandValueRule(suitType.section) && (
          <p className="form-help mb-3">
            For land that pays land revenue,{' '}
            <Link href={sectionPageHref('karnataka-court-fees-act-1958/section-7')!} className="underline">section 7(2)</Link>{' '}
            can set the value from the revenue or net profits, not the sale price. House sites and gardens use the market value.
          </p>
        )}

        {displayError && Object.keys(fieldErrors).length === 0 && (
          <div role="alert" className="form-error mb-3">{displayError}</div>
        )}

        <button type="submit" className="btn btn-primary w-full mt-2">
          Calculate Court Fee
        </button>
      </form>
    </div>
  );
}
