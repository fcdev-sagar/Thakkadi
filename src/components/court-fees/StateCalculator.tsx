'use client';

import { useId, useMemo, useRef, useState } from 'react';
import CurrencyInput from '@/components/ui/CurrencyInput';
import { computeFee, type FeeOutcome } from '@/lib/court-fees/engine';
import { formatFee } from '@/lib/court-fees/format';
import type { Filing, StateCourtFees } from '@/lib/court-fees/types';
import ProvenanceLine from './ProvenanceLine';

interface Props {
  readonly state: StateCourtFees;
}

function groupFilings(filings: readonly Filing[]): [string, Filing[]][] {
  const groups = new Map<string, Filing[]>();
  for (const filing of filings) {
    groups.set(filing.group, [...(groups.get(filing.group) ?? []), filing]);
  }
  return [...groups.entries()];
}

export default function StateCalculator({ state }: Props) {
  const id = useId();
  const resultRef = useRef<HTMLDivElement>(null);
  const [filingId, setFilingId] = useState(state.filings[0].id);
  const [value, setValue] = useState(0);
  const [option, setOption] = useState('');
  const [outcome, setOutcome] = useState<FeeOutcome | null>(null);

  const groups = useMemo(() => groupFilings(state.filings), [state.filings]);
  const filing = state.filings.find((f) => f.id === filingId) ?? state.filings[0];
  const spec = filing.fee;
  const needsValue = spec.kind !== 'fixed' && spec.kind !== 'choice';

  function change(next: string) {
    setFilingId(next);
    setOption('');
    setOutcome(null);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = computeFee(state, filing, { value: needsValue ? value : undefined, option });
    setOutcome(result);
    if (result.ok) requestAnimationFrame(() => resultRef.current?.focus());
  }

  return (
    <div className="calculator-workspace cf-calculator">
      <form onSubmit={submit} noValidate>
        <div className="form-group">
          <label htmlFor={`${id}-filing`} className="form-label">
            What are you filing?
          </label>
          <select
            id={`${id}-filing`}
            className="form-select"
            value={filingId}
            onChange={(event) => change(event.target.value)}
          >
            {groups.map(([group, items]) => (
              <optgroup key={group} label={group}>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {filing.hint && <p className="form-help">{filing.hint}</p>}
        </div>

        {spec.kind === 'choice' && (
          <div className="form-group">
            <label htmlFor={`${id}-option`} className="form-label">
              {spec.label}
            </label>
            <select
              id={`${id}-option`}
              className="form-select"
              value={option}
              onChange={(event) => {
                setOption(event.target.value);
                setOutcome(null);
              }}
              aria-invalid={outcome && !outcome.ok ? true : undefined}
            >
              <option value="">Choose one</option>
              {spec.options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {needsValue && 'input' in spec && (
          <CurrencyInput
            id={`${id}-value`}
            label={spec.input.label}
            placeholder="e.g. 5,00,000"
            helpText={spec.input.help}
            value={value}
            onChange={(next) => {
              setValue(next);
              setOutcome(null);
            }}
            error={outcome && !outcome.ok ? outcome.error : undefined}
          />
        )}

        {spec.kind === 'choice' && outcome && !outcome.ok && (
          <p role="alert" className="form-error">
            {outcome.error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full">
          Calculate court fee
        </button>
      </form>

      <div ref={resultRef} tabIndex={-1} role="region" aria-label="Court fee result" aria-live="polite" className="cf-result-wrap">
        {outcome?.ok && (
          <div className="result-card cf-result">
            <div className="result-fee-label">Court fee payable in {state.name}</div>
            <div className="result-fee">{formatFee(outcome.fee)}</div>
            <table className="breakdown-table">
              <tbody>
                {outcome.lines.map((line, i) => (
                  <tr key={`${line.label}-${i}`} className={line.label === 'Court fee' ? 'breakdown-row-highlight' : undefined}>
                    <td className="breakdown-label">{line.label}</td>
                    <td className="breakdown-value">{line.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {outcome.notes.map((note) => (
              <p key={note} className="cf-note">
                Payable {note}.
              </p>
            ))}
            <ProvenanceLine provenance={filing.provenance} />
          </div>
        )}
      </div>
    </div>
  );
}
