'use client';

import { useState } from 'react';
import { SUIT_ARTICLES_BY_ID, SUIT_ARTICLES, SUIT_GROUPS, UNNAMED_SUITS } from '@/data/limitation-suits';
import { ARBITRATION_LABELS } from '@/lib/limitation/filing/arbitration';
import { CONSUMER_ORDER_LABELS } from '@/lib/limitation/filing/consumer';
import { WRITTEN_STATEMENT_LABELS } from '@/lib/limitation/filing/written-statement';
import type { ArbitrationKind, ConsumerOrderKind, FilingInput, FilingPath, WrittenStatementKind } from '@/types/filing';
import '@/styles/limitation-paths.css';

export interface FilingFormValues {
  readonly kind: string;
  readonly d1: string;
  readonly d2: string;
  readonly d3: string;
  readonly d4: string;
  readonly d5: string;
}

export const EMPTY_FILING_VALUES: FilingFormValues = { kind: '', d1: '', d2: '', d3: '', d4: '', d5: '' };

interface Props {
  readonly path: FilingPath;
  readonly initial: FilingFormValues;
  readonly error: string | null;
  readonly onSubmit: (input: FilingInput) => void;
}

const today = () => new Date().toISOString().split('T')[0];

function DateField({ id, label, value, onChange, help, optional, min }: { id: string; label: string; value: string; onChange: (v: string) => void; help?: string; optional?: boolean; min?: string }) {
  return (
    <div className="filing-field">
      <label htmlFor={id} className="input-label">
        {label}
        {optional && <span className="badge badge-success text-xs ml-2">Optional</span>}
      </label>
      <input id={id} type="date" className="input" value={value} max={today()} min={min} onChange={(e) => onChange(e.target.value)} aria-describedby={help ? `${id}-help` : undefined} />
      {help && <p id={`${id}-help`} className="form-help">{help}</p>}
    </div>
  );
}

function WrongCourt({ values, set }: { values: FilingFormValues; set: (k: keyof FilingFormValues, v: string) => void }) {
  return (
    <details className="filing-extra">
      <summary>Case filed in the wrong court first (section 14)</summary>
      <p className="form-help">If you spent time in a court that could not hear the case, with due care and in good faith, that time is added. Enter the day that case began and the day it ended.</p>
      <DateField id="wrong-from" label="Wrong-court case began" value={values.d4} onChange={(v) => set('d4', v)} optional />
      <DateField id="wrong-to" label="Wrong-court case ended" value={values.d5} onChange={(v) => set('d5', v)} optional min={values.d4 || undefined} />
    </details>
  );
}

/** One short form for each "what are you filing" path. */
export default function FilingForm({ path, initial, error, onSubmit }: Props) {
  const [values, setValues] = useState<FilingFormValues>(initial);
  const [missing, setMissing] = useState<string | null>(null);
  const set = (key: keyof FilingFormValues, value: string) => setValues((v) => ({ ...v, [key]: value }));

  const article = SUIT_ARTICLES_BY_ID.get(values.kind);
  const unnamed = UNNAMED_SUITS.some((s) => s.id === values.kind);

  const submit = () => {
    const opt = (v: string) => (v ? v : undefined);
    setMissing(null);
    if (path === 'suit') {
      if (!values.kind) return setMissing('Choose the kind of suit.');
      if (!unnamed && !values.d1) return setMissing('Enter the date time starts.');
      return onSubmit({ path, articleId: values.kind, startDate: values.d1, discoveryDate: opt(values.d2), acknowledgmentDate: opt(values.d3), wrongCourtFrom: opt(values.d4), wrongCourtTo: opt(values.d5) });
    }
    if (path === 'cheque') {
      if (!values.d1 || !values.d2) return setMissing('Enter the cheque date and the bank memo date.');
      return onSubmit({ path, chequeDate: values.d1, returnMemoDate: values.d2, noticeReceivedDate: opt(values.d3) });
    }
    if (path === 'consumer') {
      if (!values.d1) return setMissing('Enter the date the cause of action arose.');
      if (values.d2 && !values.kind) return setMissing('Choose which Commission passed the order.');
      return onSubmit({ path, causeDate: values.d1, orderDate: opt(values.d2), orderKind: values.d2 ? (values.kind as ConsumerOrderKind) : undefined, wrongCourtFrom: opt(values.d4), wrongCourtTo: opt(values.d5) });
    }
    if (path === 'written') {
      if (!values.kind) return setMissing('Choose the kind of case.');
      if (values.kind === 'karnataka' && !values.d2) return setMissing('Enter the date the suit was filed.');
      if (!values.d1) return setMissing('Enter the date the summons was served.');
      if (values.kind === 'karnataka') return onSubmit({ path, kind: 'karnataka', serviceDate: values.d1, suitFiledDate: values.d2 });
      return onSubmit({ path, kind: values.kind as WrittenStatementKind, serviceDate: values.d1 });
    }
    if (!values.kind) return setMissing('Choose what you are filing.');
    if (!values.d1) return setMissing('Enter the date.');
    return onSubmit({ path, kind: values.kind as ArbitrationKind, startDate: values.d1, wrongCourtFrom: opt(values.d4), wrongCourtTo: opt(values.d5) });
  };

  const title: Record<FilingPath, string> = {
    suit: 'Filing a suit',
    cheque: 'Cheque bounce case',
    consumer: 'Consumer complaint',
    written: 'Written statement',
    arbitration: 'Arbitration award',
  };

  return (
    <div className="card limitation-wizard filing-form">
      <div className="wizard-heading">
        <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>{title[path]}</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Fill in the dates you know</p>
      </div>
      <form
        className="max-w-md mx-auto"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {path === 'suit' && (
          <>
            <div className="filing-field">
              <label htmlFor="suit-kind" className="input-label">What is the suit for?</label>
              <select id="suit-kind" className="form-select" value={values.kind} onChange={(e) => set('kind', e.target.value)}>
                <option value="">Choose one</option>
                {SUIT_GROUPS.map((group) => (
                  <optgroup key={group} label={group}>
                    {SUIT_ARTICLES.filter((a) => a.group === group).map((a) => (
                      <option key={a.id} value={a.id}>{a.label} (Art. {a.article})</option>
                    ))}
                  </optgroup>
                ))}
                <optgroup label="No article names these">
                  {UNNAMED_SUITS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </optgroup>
              </select>
            </div>
            {article && (
              <>
                <DateField id="suit-start" label={article.startLabel} value={values.d1} onChange={(v) => set('d1', v)} help={article.help} />
                <details className="filing-extra">
                  <summary>Fraud, mistake or a hidden document (section 17)</summary>
                  <p className="form-help">Fill this only if the suit rests on fraud or mistake, or the right or document was hidden by fraud. Time then starts on the day you found out.</p>
                  <DateField id="suit-found" label="Date you found out, or could have with reasonable care" value={values.d2} onChange={(v) => set('d2', v)} optional />
                </details>
                <details className="filing-extra">
                  <summary>Acknowledgment or part payment (sections 18 and 19)</summary>
                  <p className="form-help">A signed written acknowledgment of the debt, or a part payment acknowledged in writing, made before time ran out starts a fresh period. Enter the last one.</p>
                  <DateField id="suit-ack" label="Date of the last acknowledgment or part payment" value={values.d3} onChange={(v) => set('d3', v)} optional />
                </details>
                <WrongCourt values={values} set={set} />
              </>
            )}
          </>
        )}

        {path === 'cheque' && (
          <>
            <DateField id="cheque-date" label="Date on the cheque" value={values.d1} onChange={(v) => set('d1', v)} />
            <DateField id="cheque-memo" label="Date of the bank's return memo" value={values.d2} onChange={(v) => set('d2', v)} min={values.d1 || undefined} help="Use the day you got the bank's information that the cheque was returned." />
            <DateField id="cheque-notice" label="Date the other side received your notice" value={values.d3} onChange={(v) => set('d3', v)} optional min={values.d2 || undefined} help="Leave it empty if you have not sent the notice yet. The dates then assume the latest case, and say so." />
          </>
        )}

        {path === 'consumer' && (
          <>
            <DateField id="consumer-cause" label="Date the cause of action arose" value={values.d1} onChange={(v) => set('d1', v)} help="For example the day of the defect, the denied claim or the failed service." />
            <details className="filing-extra">
              <summary>Already have an order? See the appeal and review dates</summary>
              <div className="filing-field">
                <label htmlFor="consumer-kind" className="input-label">Which Commission passed the order?</label>
                <select id="consumer-kind" className="form-select" value={values.kind} onChange={(e) => set('kind', e.target.value)}>
                  <option value="">Choose one</option>
                  {(Object.keys(CONSUMER_ORDER_LABELS) as ConsumerOrderKind[]).map((k) => <option key={k} value={k}>{CONSUMER_ORDER_LABELS[k]}</option>)}
                </select>
              </div>
              <DateField id="consumer-order" label="Date of the order" value={values.d2} onChange={(v) => set('d2', v)} optional />
            </details>
            <WrongCourt values={values} set={set} />
          </>
        )}

        {path === 'written' && (
          <>
            <div className="filing-field">
              <label htmlFor="ws-kind" className="input-label">What kind of case is it?</label>
              <select id="ws-kind" className="form-select" value={values.kind} onChange={(e) => set('kind', e.target.value)}>
                <option value="">Choose one</option>
                {(Object.keys(WRITTEN_STATEMENT_LABELS) as WrittenStatementKind[]).map((k) => <option key={k} value={k}>{WRITTEN_STATEMENT_LABELS[k]}</option>)}
              </select>
              {values.kind === 'commercial' && <p className="form-help">A commercial dispute of Rs 3 lakh or more.</p>}
              {values.kind === 'karnataka' && <p className="form-help">Any civil suit in a Karnataka court, whatever its value.</p>}
            </div>
            {values.kind === 'karnataka' && (
              <DateField id="ws-filed" label="Date the suit was filed" value={values.d2} onChange={(v) => set('d2', v)} help="The date the plaint was filed in court. The case status page on eCourts shows it. The 120-day rule covers suits filed from 5 June 2025." />
            )}
            <DateField id="ws-served" label="Date the summons was served on you" value={values.d1} onChange={(v) => set('d1', v)} />
          </>
        )}

        {path === 'arbitration' && (
          <>
            <div className="filing-field">
              <label htmlFor="arb-kind" className="input-label">What are you filing?</label>
              <select id="arb-kind" className="form-select" value={values.kind} onChange={(e) => set('kind', e.target.value)}>
                <option value="">Choose one</option>
                {(Object.keys(ARBITRATION_LABELS) as ArbitrationKind[]).map((k) => <option key={k} value={k}>{ARBITRATION_LABELS[k]}</option>)}
              </select>
            </div>
            <DateField
              id="arb-date"
              label={values.kind === 's34' || !values.kind ? 'Date you received the award' : 'Date of the order you are appealing'}
              value={values.d1}
              onChange={(v) => set('d1', v)}
              help={values.kind === 's34' || !values.kind ? 'If you asked the tribunal to correct the award (section 33), use the day that request was decided.' : undefined}
            />
            {values.kind === 's34' && <WrongCourt values={values} set={set} />}
          </>
        )}

        {(missing || error) && (
          <div role="alert" className="alert alert-danger mt-4">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{missing ?? error}</span>
          </div>
        )}
        <div className="filing-actions">
          <button type="submit" className="btn-primary">
            <span>{unnamed ? 'See what applies' : 'Work out the dates'}</span>{' '}
            <span aria-hidden="true">{'→'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
