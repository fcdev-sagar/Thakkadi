'use client';

import { useId, useState } from 'react';
import { computeRefund } from '@/lib/court-fees/engine';
import { formatFee } from '@/lib/court-fees/format';
import type { StateCourtFees } from '@/lib/court-fees/types';
import ProvenanceLine from './ProvenanceLine';

interface Props {
  readonly state: StateCourtFees;
}

export default function StateRefund({ state }: Props) {
  const id = useId();
  const [ruleId, setRuleId] = useState(state.refunds[0]?.id ?? '');
  const [paidText, setPaidText] = useState('');
  const [shown, setShown] = useState(false);

  if (state.refunds.length === 0) return null;
  const rule = state.refunds.find((r) => r.id === ruleId) ?? state.refunds[0];
  const paid = Number(paidText.replace(/,/g, ''));
  const outcome = computeRefund(rule, paid);

  return (
    <section className="cf-section" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="cf-h2">
        Refund of court fee in {state.name}
      </h2>
      <div className="calculator-workspace cf-calculator">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setShown(true);
          }}
          noValidate
        >
          <div className="form-group">
            <label htmlFor={`${id}-event`} className="form-label">
              What happened to the case?
            </label>
            <select
              id={`${id}-event`}
              className="form-select"
              value={rule.id}
              onChange={(event) => {
                setRuleId(event.target.value);
                setShown(false);
              }}
            >
              {state.refunds.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.event}
                </option>
              ))}
            </select>
          </div>
          <p className="cf-rule-text">{rule.text}</p>
          {rule.fraction && (
            <>
              <div className="form-group">
                <label htmlFor={`${id}-paid`} className="form-label">
                  Court fee paid (Rs.)
                </label>
                <div className="relative">
                  <span className="form-input-prefix">Rs.</span>
                  <input
                    id={`${id}-paid`}
                    type="text"
                    inputMode="decimal"
                    className="form-input"
                    placeholder="e.g. 6,248.00"
                    value={paidText}
                    autoComplete="off"
                    onChange={(event) => {
                      setPaidText(event.target.value.replace(/[^0-9.,]/g, ''));
                      setShown(false);
                    }}
                    aria-invalid={shown && !outcome.ok ? true : undefined}
                  />
                </div>
                {shown && !outcome.ok && <p className="form-error">{outcome.error}</p>}
              </div>
              <button type="submit" className="btn btn-primary w-full">
                Work out the refund
              </button>
            </>
          )}
        </form>
        <div role="region" aria-label="Refund result" aria-live="polite">
          {shown && outcome.ok && (
            <div className="result-card cf-result">
              <div className="result-fee-label">Refund</div>
              <div className="result-fee">{outcome.refund === 0 ? 'Nothing comes back' : formatFee(outcome.refund)}</div>
            </div>
          )}
        </div>
        <ProvenanceLine provenance={rule.provenance} />
        {rule.historical && (
          <p className="cf-note">This rule applied to settlements before the date above. It is shown for older cases.</p>
        )}
      </div>
    </section>
  );
}
