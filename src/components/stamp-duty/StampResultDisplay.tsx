'use client';

import Link from 'next/link';
import type { StampDutyResult } from '@/types/stamp-duty';
import { formatIndianCurrency, formatInWords } from '@/lib/court-fee/utils/format-currency';
import PrintButton from '@/components/ui/PrintButton';
import ShareButton from '@/components/shared/ShareButton';
import { PrintSlipFooter, PrintSlipHeader } from '@/components/shared/PrintSlip';
import { VERIFICATION } from '@/data/verification';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
function formatCheckedDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

interface StampResultDisplayProps {
  readonly result: StampDutyResult;
  readonly onReset: () => void;
  readonly onBack: () => void;
}

export default function StampResultDisplay({
  result,
  onReset,
  onBack,
}: StampResultDisplayProps) {
  return (
    <div className="animate-in print-slip">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm mb-4 cursor-pointer hover:opacity-80 transition-opacity no-print"
        style={{ color: 'var(--color-accent)', fontWeight: 600 }}
        aria-label="Go back to change values"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Change values
      </button>

      <PrintSlipHeader
        tool="stamp-duty"
        title="Karnataka Stamp Duty Calculation"
        actLine="Under the Karnataka Stamp Act, 1957 & Registration Act, 1908"
      />

      <div className="stamp-result-card">
        {/* Total payable header */}
        <div className="stamp-result-header">
          {result.isNilDuty ? (
            <div className="animate-fee">
              <div className="stamp-result-fee-label">Stamp Duty</div>
              <div className="stamp-result-exempt">Nil</div>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                No stamp duty payable for {result.instrumentLabel}
              </p>
            </div>
          ) : (
            <div className="animate-fee">
              <div className="stamp-result-fee-label">
                {result.totalExcludesRegistrationFee ? 'Total Payable (excluding registration fee)' : 'Total Payable'}
              </div>
              <div className="stamp-result-fee">{formatIndianCurrency(result.totalPayable)}</div>
              {result.totalPayable >= 1_00_000 && (
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  ({formatInWords(result.totalPayable)})
                </p>
              )}
            </div>
          )}
        </div>

        {/* Instrument info */}
        <div
          className="px-4 py-2.5 flex items-center justify-between text-xs"
          style={{
            background: 'var(--color-surface-muted)',
            borderBottom: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <span className="font-semibold">{result.instrumentLabel}</span>
          <Link
            href="/laws/karnataka-stamp-act-1957"
            className="px-2 py-0.5 rounded font-semibold"
            style={{
              background: 'var(--color-surface-muted)',
              color: 'var(--color-accent)',
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            }}
          >
            {result.section}
          </Link>
        </div>
        {result.sectionNote && (
          <p className="px-4 py-2 text-xs" style={{ color: 'var(--color-text-secondary)', borderBottom: '1px solid var(--color-border)' }}>
            {result.sectionNote}
          </p>
        )}

        {/* Breakdown table */}
        <div className="p-1">
          <table className="breakdown-table">
            <tbody>
              {result.breakdown.map((step, i) => (
                <tr
                  key={i}
                  className={`breakdown-row ${step.isHighlight ? 'stamp-breakdown-highlight' : ''} ${step.isSubtotal ? 'breakdown-row-subtotal' : ''}`}
                >
                  <td className="breakdown-label">{step.label}</td>
                  <td className={`breakdown-value ${step.value.startsWith('Rs') ? 'stamp-amount' : ''} ${step.noWrap ? 'whitespace-nowrap' : ''}`}>{step.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* In-card notes: registration fee first, then the instrument notes, all in one style */}
        {[result.registrationFeeNote, ...result.notes].map((note) => (
          <p
            key={note}
            className="mx-4 mb-3 rounded-lg px-3 py-2 text-xs"
            style={{
              background: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {note}
          </p>
        ))}

        <p className="result-provenance mx-4 mb-4">
          <span>
            Checked {formatCheckedDate(VERIFICATION['stamp-duty'].checkedOn)} against{' '}
            <Link href="/laws/karnataka-stamp-act-1957">Karnataka Stamp Act, 1957</Link> &amp;{' '}
            <Link href="/laws/registration-act-1908">Registration Act, 1908</Link>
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
          <ShareButton title="Stamp Duty Calculation" text="Check out my stamp duty calculation on Thakkadi" />
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
