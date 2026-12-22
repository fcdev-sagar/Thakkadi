'use client';

import Link from 'next/link';
import ShareButton from '@/components/shared/ShareButton';
import PrintButton from '@/components/ui/PrintButton';
import { PrintSlipFooter, PrintSlipHeader } from '@/components/shared/PrintSlip';
import { VERIFICATION } from '@/data/verification';
import type { Evidence, FilingDeadline, FilingNote, FilingResult } from '@/types/filing';
import '@/styles/limitation-paths.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
function formatCheckedDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const EVIDENCE_LABEL: Record<Exclude<Evidence, 'official'>, string> = {
  secondary: 'Secondary source only',
  unconfirmed: 'Unconfirmed',
};

function dayLabel(d: FilingDeadline): string {
  if (d.isExpired) return 'Time has run out';
  if (d.daysRemaining === 0) return 'Last day is today';
  return `${d.daysRemaining} days left`;
}

function Notes({ notes }: { readonly notes: readonly FilingNote[] }) {
  if (notes.length === 0) return null;
  return (
    <ul className="filing-notes">
      {notes.map((note) => (
        <li key={note.text}>
          {note.evidence && <span className={`evidence-label evidence-${note.evidence}`}>{EVIDENCE_LABEL[note.evidence]}</span>}
          <span>{note.text}</span>
        </li>
      ))}
    </ul>
  );
}

function DeadlineCard({ deadline }: { readonly deadline: FilingDeadline }) {
  const state = deadline.isExpired ? 'expired' : (deadline.daysRemaining ?? 99) <= 7 ? 'urgent' : (deadline.daysRemaining ?? 99) <= 30 ? 'warning' : 'safe';
  return (
    <div className={`filing-card filing-${state}`}>
      <h3 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{deadline.title}</h3>
      <p className="filing-what leading-relaxed mt-1" style={{ color: 'var(--color-text-secondary)' }}>{deadline.what}</p>
      <div className="filing-box">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Time allowed</p>
            <p className="font-bold text-lg" style={{ color: 'var(--color-text-secondary)' }}>{deadline.period}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide font-medium mb-1" style={{ color: 'var(--color-text-tertiary)' }}>Last day{deadline.assumed ? ' (assumed)' : ''}</p>
            <p className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{deadline.formattedLastDate}</p>
          </div>
        </div>
        <p className="filing-start">Time starts on: {deadline.startEvent}{deadline.startDate ? ` (${new Date(`${deadline.startDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })})` : ''}.</p>
      </div>
      <p className="filing-days font-bold">{dayLabel(deadline)}</p>
      {deadline.nextWorkingDate && (
        <div className="alert mb-4"><p className="text-sm">The last day falls on a day courts are normally closed. If the court is closed that day, section 4 lets you file on the next working day, {new Date(`${deadline.nextWorkingDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}. To be safe, file by the last day shown.</p></div>
      )}
      {deadline.covidNote && <div className="alert alert-info mb-4"><p className="text-sm">{deadline.covidNote}</p></div>}
      <Notes notes={deadline.notes} />
      <p className="filing-basis">Source: {deadline.basis}. {deadline.evidence === 'official' ? 'Official text read.' : ''}</p>
    </div>
  );
}

export default function FilingResults({ result, onReset }: { readonly result: FilingResult; readonly onReset: () => void }) {
  return (
    <div className="space-y-6 animate-fade-in print-slip">
      <PrintSlipHeader tool="limitation" title="Limitation Period Calculation" actLine="Under the Limitation Act, 1963 and the law that applies to the case" />
      <div className="card result-card p-6 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)' }}>{result.heading}</h2>
            <p className="mt-1" style={{ color: 'var(--color-text-tertiary)' }}>{result.deadlines.length > 0 ? 'Your dates, with the source for each' : 'Why no date is shown'}</p>
          </div>
          <div className="result-actions flex flex-wrap items-center gap-2 no-print">
            <button type="button" onClick={onReset} className="btn btn-ghost"><span>{'←'}</span><span>New Calculation</span></button>
            <ShareButton title="Limitation Period Calculation" text="Check out my limitation period calculation on Thakkadi" />
            <PrintButton />
          </div>
        </div>
        {result.notices.map((notice) => (
          <div key={notice} className="alert alert-warning mt-5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <p className="text-sm">{notice}</p>
          </div>
        ))}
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

      {result.deadlines.length > 0 && (
        <div className={`filing-grid${result.deadlines.length === 1 ? ' filing-grid-single' : ''}`}>
          {result.deadlines.map((d) => <DeadlineCard key={d.id} deadline={d} />)}
        </div>
      )}

      {result.facts.map((fact) => (
        <div key={fact.title} className="card p-6">
          <h3 className="font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>{fact.title}</h3>
          <Notes notes={fact.notes} />
        </div>
      ))}

      <p className="text-xs text-center" style={{ color: 'var(--color-text-tertiary)' }}>
        Calculated at: {new Date(result.calculatedAt).toLocaleString('en-IN')}. Indicative only. Not legal advice.
      </p>
      <PrintSlipFooter />
    </div>
  );
}
