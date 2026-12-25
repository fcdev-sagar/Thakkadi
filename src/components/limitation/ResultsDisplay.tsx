'use client';

import Link from 'next/link';
import type { CalculationResult, LegalOption } from '@/types/limitation';
import LawReferenceLink from '@/components/ui/LawReferenceLink';
import ShareButton from '@/components/shared/ShareButton';
import PrintButton from '@/components/ui/PrintButton';
import { PrintSlipFooter, PrintSlipHeader } from '@/components/shared/PrintSlip';
import { ALTERNATIVE_GROUP_NOTES, coverageNote } from '@/data/limitation-rules';
import { VERIFICATION } from '@/data/verification';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
function formatCheckedDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function UrgentAlertIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function ClockDeadlineIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

interface ResultsDisplayProps {
  result: CalculationResult;
  summary: {
    totalOptions: number;
    activeOptions: number;
    expiredOptions: number;
    urgentOptions: number;
    mostUrgent: LegalOption | null;
  };
  onReset: () => void;
}

const ConfidenceBadge = ({ level }: { level: string }) => {
  const config = {
    high: { class: 'badge-success', icon: '\u2713', label: 'High Confidence' },
    medium: { class: 'badge-warning', icon: '~', label: 'Medium Confidence' },
    low: { class: 'badge-danger', icon: '!', label: 'Low Confidence' },
  };

  const { class: className, icon, label } = config[level as keyof typeof config] || config.medium;

  return (
    <span className={`badge ${className}`}>
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
    </span>
  );
};

const UrgencyIndicator = ({ daysRemaining, isExpired, awaitingStart }: { daysRemaining: number | null; isExpired: boolean; awaitingStart: boolean }) => {
  if (awaitingStart) {
    return (
      <div style={{ color: 'var(--color-text-secondary)' }}>
        <span className="font-bold text-lg">Deadline not started</span>
        <p className="text-sm">Waiting for the certificate date</p>
      </div>
    );
  }

  if (daysRemaining === null) {
    return (
      <div className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
        <span className="text-2xl">{'\u2713'}</span>
        <div>
          <span className="font-bold text-lg">No fixed deadline</span>
          <p className="text-sm">File within a reasonable time</p>
        </div>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div style={{ color: 'var(--color-error)' }}>
        <span className="font-bold text-lg">Expired</span>
        <p className="text-sm">Limitation period has ended</p>
      </div>
    );
  }

  if (daysRemaining <= 7) {
    return (
      <div className="flex items-center gap-2.5 animate-pulse-soft" style={{ color: 'var(--color-accent)' }}>
        <UrgentAlertIcon />
        <div>
          <span className="font-bold text-lg">{daysRemaining} days left</span>
          <p className="text-sm">Urgent - Act immediately</p>
        </div>
      </div>
    );
  }

  if (daysRemaining <= 30) {
    return (
      <div className="flex items-center gap-2.5" style={{ color: 'var(--color-accent)' }}>
        <ClockDeadlineIcon />
        <div>
          <span className="font-bold text-lg">{daysRemaining} days left</span>
          <p className="text-sm">Time is limited</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
      <span className="text-2xl">{'\u2713'}</span>
      <div>
        <span className="font-bold text-lg">{daysRemaining} days left</span>
        <p className="text-sm">Sufficient time available</p>
      </div>
    </div>
  );
};

const Callout = ({ children }: { children: React.ReactNode }) => (
  <div className="alert mb-5">{children}</div>
);

const getCardClass = (option: LegalOption): string => {
  if (option.isExpired) return 'option-card expired';
  if (option.daysRemaining === null) return 'option-card safe';
  if (option.daysRemaining <= 7) return 'option-card urgent';
  if (option.daysRemaining <= 30) return 'option-card warning';
  return 'option-card safe';
};

const OptionCard = ({ option, index }: { option: LegalOption; index: number }) => {
  return (
    <div
      className={`${getCardClass(option)} animate-fade-in`}
      style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'both' }}
    >
      {/* Every card has the same six rows, so cards side by side line up. */}
      <div className="option-card-header">
        <div className="min-w-0">
          <h3 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{option.actionName}</h3>
          <p className="text-sm mt-1 flex items-center gap-1" style={{ color: 'var(--color-text-tertiary)' }}>
            <span>{'\u2192'}</span> {option.forum}
          </p>
        </div>
        <ConfidenceBadge level={option.confidenceLevel} />
      </div>

      <p className="option-card-description leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{option.description}</p>

      <div className="option-card-box">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Limitation Period</p>
            <p className="font-bold text-lg" style={{ color: 'var(--color-text-secondary)' }}>{option.limitationPeriod}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Last Date to File</p>
            <p className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{option.formattedLastDate ?? (option.awaitingStart ? 'Not started yet' : 'No fixed date')}</p>
          </div>
        </div>

        {option.excludedDays > 0 && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
              <span>+{option.excludedDays} days excluded</span>
            </div>
            {option.excludedPeriodDescription && (
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>{option.excludedPeriodDescription}</p>
            )}
          </div>
        )}
      </div>

      <div className="option-card-status">
        <UrgencyIndicator daysRemaining={option.daysRemaining} isExpired={option.isExpired} awaitingStart={Boolean(option.awaitingStart)} />
      </div>

      <div className="option-card-notes">
        {option.awaitingStart && (
          <Callout>
            <p className="text-sm font-medium">{option.awaitingStart}</p>
          </Callout>
        )}

        {option.noFixedPeriod && (
          <Callout>
            <p className="text-sm font-medium">{option.noFixedPeriod}</p>
          </Callout>
        )}

        {option.countedFrom && (
          <Callout>
            <p className="text-sm font-medium">Counted from {option.countedFrom}</p>
          </Callout>
        )}

        {option.covidNote && (
          <Callout>
            <p className="text-sm">{option.covidNote}</p>
          </Callout>
        )}

        {option.holidayNotice && (
          <Callout>
            <p className="text-sm">{option.holidayNotice}</p>
          </Callout>
        )}

        {option.stateNote && (
          <Callout>
            <p className="text-sm">{option.stateNote}</p>
          </Callout>
        )}
      </div>

      {/* Legal Basis - Visible by default */}
      <div className="pt-3 space-y-1.5" style={{ borderTop: '1px solid var(--color-divider)' }}>
        <p className="text-sm flex items-center gap-1.5 flex-wrap" style={{ color: 'var(--color-text-secondary)' }}>
          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Legal Basis:</span>
          <LawReferenceLink reference={option.lawReference} />
        </p>
        {option.section && (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{option.section}</p>
        )}
        {option.additionalNotes && (
          <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>{option.additionalNotes}</p>
        )}
        {option.confidenceExplanation && (
          <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>{option.confidenceExplanation}</p>
        )}
      </div>
    </div>
  );
};

type OptionBlock =
  | { readonly kind: 'single'; readonly option: LegalOption; readonly index: number }
  | { readonly kind: 'group'; readonly id: string; readonly members: readonly { option: LegalOption; index: number }[] };

/** Alternative routes sit together under one line, at the place of the first of them. */
function groupOptions(options: readonly LegalOption[]): readonly OptionBlock[] {
  const blocks: OptionBlock[] = [];
  options.forEach((option, index) => {
    const id = option.alternativeGroup;
    const existing = id ? blocks.find((b) => b.kind === 'group' && b.id === id) : undefined;
    if (existing && existing.kind === 'group') {
      (existing.members as { option: LegalOption; index: number }[]).push({ option, index });
    } else if (id) {
      blocks.push({ kind: 'group', id, members: [{ option, index }] });
    } else {
      blocks.push({ kind: 'single', option, index });
    }
  });
  return blocks;
}

export default function ResultsDisplay({ result, summary, onReset }: ResultsDisplayProps) {
  const notCovered = coverageNote(result.input.caseType, result.input.courtLevel, result.input.judgmentType);
  return (
    <div className="space-y-6 animate-fade-in print-slip">
      <PrintSlipHeader
        tool="limitation"
        title="Limitation Period Calculation"
        actLine="Under the Limitation Act, 1963 and the procedural law that applies to the case"
      />

      {/* Header Card */}
      <div className="card result-card p-6 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)' }}>Your Legal Options</h2>
            <p className="mt-1" style={{ color: 'var(--color-text-tertiary)' }}>Based on your case details</p>
          </div>
          <div className="result-actions flex flex-wrap items-center gap-2 no-print">
            <button type="button" onClick={onReset} className="btn btn-ghost">
              <span>{'\u2190'}</span>
              <span>New Calculation</span>
            </button>
            <ShareButton title="Limitation Period Calculation" text="Check out my limitation period calculation on Thakkadi" />
            <PrintButton />
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="stat-card">
            <p className="stat-value animate-count-up" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>{summary.totalOptions}</p>
            <p className="stat-label" style={{ color: 'var(--color-text-secondary)' }}>Total Options</p>
          </div>
          <div className="stat-card">
            <p className="stat-value animate-count-up" style={{ fontFamily: 'var(--font-mono)', animationDelay: '0.1s', color: 'var(--color-success)' }}>{summary.activeOptions}</p>
            <p className="stat-label" style={{ color: 'var(--color-text-secondary)' }}>Still Available</p>
          </div>
          <div className="stat-card">
            <p className="stat-value animate-count-up" style={{ fontFamily: 'var(--font-mono)', animationDelay: '0.2s', color: 'var(--color-text-tertiary)' }}>{summary.expiredOptions}</p>
            <p className="stat-label" style={{ color: 'var(--color-text-secondary)' }}>Expired</p>
          </div>
          <div className="stat-card">
            <p className="stat-value animate-count-up" style={{ fontFamily: 'var(--font-mono)', animationDelay: '0.3s', color: 'var(--color-accent)' }}>{summary.urgentOptions}</p>
            <p className="stat-label" style={{ color: 'var(--color-text-secondary)' }}>Urgent (&lt;7 days)</p>
          </div>
        </div>

        {/* Most Urgent Alert */}
        {summary.mostUrgent && summary.mostUrgent.daysRemaining !== null && !summary.mostUrgent.isExpired && (
          <div
            className={`alert ${
              summary.mostUrgent.daysRemaining <= 7
                ? 'alert-danger'
                : summary.mostUrgent.daysRemaining <= 30
                ? 'alert-warning'
                : 'alert-info'
            }`}
          >
            <span className="mt-0.5">
              {summary.mostUrgent.daysRemaining <= 7 ? <UrgentAlertIcon /> : <ClockDeadlineIcon />}
            </span>
            <div>
              <p className="font-semibold">
                {summary.mostUrgent.daysRemaining <= 7 ? 'Urgent Action Required' : 'Next Deadline'}
              </p>
              <p className="text-sm mt-1">
                <span className="font-bold">{summary.mostUrgent.actionName}</span>
                {' expires on '}
                <span className="font-bold">{summary.mostUrgent.formattedLastDate}</span>
                {' \u2014 '}
                <span className="font-bold">{summary.mostUrgent.daysRemaining} days remaining</span>
              </p>
            </div>
          </div>
        )}

        <p className="result-provenance">
          <span>
            Checked {formatCheckedDate(VERIFICATION['limitation'].checkedOn)} against{' '}
            <Link href="/laws/limitation-act-1963">Limitation Act, 1963</Link>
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

      {/* No Options Message */}
      {result.options.length === 0 && (
        <div className="card p-8 text-center">
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>No Matching Options Found</h3>
          <p className="max-w-md mx-auto" style={{ color: 'var(--color-text-tertiary)' }}>
            This may be due to the specific combination of case type, court, and judgment type.
            Please consult a legal professional for guidance.
          </p>
        </div>
      )}

      {notCovered && (
        <div className="alert alert-warning">
          <p className="text-sm">{notCovered}</p>
        </div>
      )}

      {/* Options Grid */}
      <div className="option-grid">
        {groupOptions(result.options).map((block) =>
          block.kind === 'single' ? (
            <OptionCard key={`${block.option.action}-${block.index}`} option={block.option} index={block.index} />
          ) : (
            <section key={block.id} className="option-group" aria-label="Alternative courts">
              <p className="option-group-note font-semibold">{ALTERNATIVE_GROUP_NOTES[block.id]}</p>
              <div className="option-grid">
                {block.members.map(({ option, index }) => (
                  <OptionCard key={`${option.action}-${index}`} option={option} index={index} />
                ))}
              </div>
            </section>
          ),
        )}
      </div>

      {/* Case Summary Card */}
      <div className="card p-6">
        <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
          <span>Case Details Used</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Case Type</p>
            <p className="font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>{result.input.caseType}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Court</p>
            <p className="font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>{result.input.courtLevel.replace(/_/g, ' ')}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Judgment Type</p>
            <p className="font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>{result.input.judgmentType}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Judgment Date</p>
            <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {new Date(`${result.input.judgmentDate}T00:00:00`).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
        <p className="text-xs mt-4 pt-4" style={{ color: 'var(--color-text-tertiary)', borderTop: '1px solid var(--color-border)' }}>
          Calculated at: {new Date(result.calculatedAt).toLocaleString('en-IN')} · Indicative timelines only, not legal advice.
        </p>
      </div>

      <PrintSlipFooter />
    </div>
  );
}
