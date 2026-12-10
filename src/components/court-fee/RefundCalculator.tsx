'use client';

import { useState, useCallback } from 'react';
import type { RefundScenario } from '@/types/court-fee';
import { calculateRefund, REFUND_SCENARIOS } from '@/lib/court-fee/fee-engine/refund';
import { formatIndianCurrency } from '@/lib/court-fee/utils/format-currency';
import CurrencyInput from '@/components/ui/CurrencyInput';
import PrintButton from '@/components/ui/PrintButton';
import ShareButton from '@/components/shared/ShareButton';
import { PrintSlipFooter, PrintSlipHeader } from '@/components/shared/PrintSlip';

export default function RefundCalculator() {
  const [scenario, setScenario] = useState<RefundScenario | ''>('');
  const [feesPaid, setFeesPaid] = useState<number>(0);
  const [result, setResult] = useState<{
    refundAmount: number;
    refundPercentage: number;
    description: string;
    legalBasis: string;
  } | null>(null);

  const handleCalculate = useCallback(() => {
    if (!scenario || feesPaid <= 0) return;

    const refundResult = calculateRefund({
      scenario: scenario as RefundScenario,
      feesPaid,
    });
    setResult(refundResult);
  }, [scenario, feesPaid]);

  const handleReset = useCallback(() => {
    setScenario('');
    setFeesPaid(0);
    setResult(null);
  }, []);

  return (
    <div className="refund-section" style={{ background: 'var(--color-surface-muted)', borderRadius: '0.75rem', padding: '1.5rem', marginTop: '2rem' }}>
      <div className="flex items-center gap-2 mb-1">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ color: 'var(--color-accent)' }}
        >
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
        <h3
          className="text-base font-semibold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
        >
          Refund Estimator
        </h3>
      </div>
      <p className="text-xs mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        Estimate court fee refund based on applicable scenario
      </p>

      <div className="card p-4">
        <div className="form-group">
          <label htmlFor="refund-scenario" className="form-label">
            Refund Scenario
          </label>
          <select
            id="refund-scenario"
            className="form-select"
            value={scenario}
            onChange={(e) => {
              setScenario(e.target.value as RefundScenario | '');
              setResult(null);
            }}
          >
            <option value="">Select a scenario...</option>
            {REFUND_SCENARIOS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {scenario && (
          <>
            <CurrencyInput
              id="refund-fees-paid"
              label="Court Fees Paid (Rs.)"
              placeholder="Enter the amount of court fees paid"
              value={feesPaid || undefined}
              onChange={setFeesPaid}
            />

            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary flex-1"
                onClick={handleCalculate}
                disabled={feesPaid <= 0}
              >
                Estimate Refund
              </button>
              {result && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleReset}
                >
                  Clear
                </button>
              )}
            </div>
          </>
        )}

        {result && (
          <div
            className="mt-4 p-4 rounded-lg animate-in print-slip"
            style={{
              background: 'rgba(45, 90, 61, 0.15)',
              border: '1px solid rgba(45, 90, 61, 0.3)',
            }}
          >
            <PrintSlipHeader
              tool="court-fee"
              title="Karnataka Court Fee Refund Estimate"
              actLine="Under the Karnataka Court Fees & Suits Valuation Act, 1958"
              inputs={[
                { label: 'Scenario', value: REFUND_SCENARIOS.find((s) => s.value === scenario)?.label ?? '' },
                { label: 'Court fees paid', value: formatIndianCurrency(feesPaid) },
              ]}
            />
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                Estimated Refund
              </span>
              <span className="refund-badge">
                {formatIndianCurrency(result.refundAmount)}
              </span>
            </div>
            <div className="text-xs space-y-1" style={{ color: 'var(--color-text-secondary)' }}>
              <p>Refund: {result.refundPercentage}% of fees paid</p>
              <p>{result.description}</p>
              <p className="italic">Basis: {result.legalBasis}</p>
            </div>
            <PrintSlipFooter />
            <div className="flex items-center justify-end gap-2 mt-3 no-print">
              <ShareButton
                title="Court Fee Refund Estimate"
                text={`Court fee refund estimate on Thakkadi: ${formatIndianCurrency(result.refundAmount)} (${result.refundPercentage}% of fees paid)`}
              />
              <PrintButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
