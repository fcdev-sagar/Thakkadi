'use client';

import Link from 'next/link';
import type { FeeResult } from '@/types/court-fee';
import { formatIndianCurrency, formatInWords } from '@/lib/court-fee/utils/format-currency';
import PrintButton from '@/components/ui/PrintButton';
import ShareButton from '@/components/shared/ShareButton';
import { PrintSlipFooter, PrintSlipHeader } from '@/components/shared/PrintSlip';
import { VERIFICATION } from '@/data/verification';

interface ResultDisplayProps {
  readonly result: FeeResult;
  readonly onReset: () => void;
  readonly onBack: () => void;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
function formatCheckedDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const BASIS_LABEL_RE = /^(legal basis|section|provision|article|schedule)$/i;

export default function ResultDisplay({
  result,
  onReset,
  onBack,
}: ResultDisplayProps) {
  const topLegalBasis =
    'legalBasis' in result && typeof result.legalBasis === 'string' && result.legalBasis.trim()
      ? result.legalBasis.trim()
      : 'section' in result && typeof result.section === 'string' && result.section.trim()
      ? result.section.trim()
      : null;

  const hasBreakdownBasis = result.breakdown.some(
    (step) => BASIS_LABEL_RE.test(step.label.trim()) || (topLegalBasis !== null && step.value.trim() === topLegalBasis),
  );

  return (
    <div className="animate-in print-slip">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm mb-4 cursor-pointer hover:opacity-80 transition-opacity no-print"
        style={{ color: 'var(--color-accent)', fontWeight: 600 }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Change values
      </button>

      <PrintSlipHeader
        tool="court-fee"
        title="Karnataka Court Fee Calculation"
        actLine="Under the Karnataka Court Fees & Suits Valuation Act, 1958"
      />

      <div className="result-card">
        {/* Fee amount header */}
        <div className="result-header">
          {result.isExempt ? (
            <div className="animate-fee">
              <div className="result-fee-label">Court Fee</div>
              <div className="result-exempt">Exempt</div>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                No court fee is payable
              </p>
            </div>
          ) : (
            <div className="animate-fee">
              <div className="result-fee-label">Court Fee Payable</div>
              <div className="result-fee">{formatIndianCurrency(result.fee)}</div>
              {result.fee >= 1_00_000 && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  ({formatInWords(result.fee)})
                </p>
              )}
            </div>
          )}
        </div>

        {topLegalBasis && !hasBreakdownBasis && (
          <div className="px-3 py-2 flex items-center justify-between gap-3 text-xs" style={{ borderBottom: '1px solid var(--color-divider)' }}>
            <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Legal Basis</span>
            <Link
              href="/laws/karnataka-court-fees-act-1958"
              className="section-badge-link"
            >
              {topLegalBasis}
            </Link>
          </div>
        )}

        {/* Breakdown table */}
        <div className="p-1">
          <table className="breakdown-table">
            <tbody>
              {result.breakdown.map((step, i) => {
                const isHighlight = step.label === 'Court Fee';
                const isBasisRow =
                  BASIS_LABEL_RE.test(step.label.trim()) ||
                  (topLegalBasis !== null && step.value.trim() === topLegalBasis);
                return (
                  <tr
                    key={i}
                    className={`breakdown-row ${isHighlight ? 'breakdown-row-highlight' : ''}`}
                  >
                    <td className="breakdown-label">{step.label}</td>
                    <td className="breakdown-value">
                      {isBasisRow ? (
                        <Link
                          href="/laws/karnataka-court-fees-act-1958"
                          style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}
                        >
                          {step.value}
                        </Link>
                      ) : (
                        step.value
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {(result.computation || (result.notes?.length ?? 0) > 0) && (
          <div className="px-1 pt-2 space-y-2 text-sm tabular-nums" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
            {result.computation && (
              <div
                className="rounded-lg px-3.5 py-2.5"
                style={{ background: 'var(--color-surface-muted)', border: '1px solid var(--color-border)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  How this was worked out.{' '}
                </span>
                <span>{result.computation}</span>
              </div>
            )}
            {result.notes?.map((note) => (
              <p
                key={note}
                className="rounded-lg px-3.5 py-2 text-xs"
                style={{ background: 'var(--color-surface-muted)', border: '1px solid var(--color-border)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Note. </span>
                {note}
              </p>
            ))}
          </div>
        )}

        <p className="result-provenance">
          <span>
            Checked {formatCheckedDate(VERIFICATION['court-fee'].checkedOn)} against{' '}
            <Link href="/laws/karnataka-court-fees-act-1958">Karnataka Court Fees Act, 1958</Link>
          </span>
          <span aria-hidden="true" className="no-print">{' · '}</span>
          <a
            href="#law-check"
            className="no-print"
            onClick={(e) => {
              const el = document.querySelector('.law-check');
              if (el) {
                e.preventDefault();
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            Official sources ↓
          </a>
        </p>
      </div>

      <PrintSlipFooter />

      {/* Actions */}
      <div className="flex items-center justify-between mt-4 no-print">
        <button
          type="button"
          onClick={onReset}
          className="btn btn-ghost btn-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          New Calculation
        </button>
        <div className="flex items-center gap-2">
          <ShareButton title="Court Fee Calculation" text="Check out my court fee calculation on Thakkadi" />
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
