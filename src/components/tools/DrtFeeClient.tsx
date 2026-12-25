'use client';

import { useState } from 'react';
import Link from 'next/link';
import CurrencyInput from '@/components/ui/CurrencyInput';
import ToolHeading from './ToolHeading';
import { Fact, Facts } from './Fact';
import { calculateDrtFee, FILINGS, type DrtFeeResult, type DrtFiling } from '@/lib/drt/drt-fee';
import { rs } from '@/lib/tools/format';

const MAX_DEBT = 1_000_00_00_000;

export default function DrtFeeClient() {
  const [filingId, setFilingId] = useState<DrtFiling>('recovery');
  const [debt, setDebt] = useState<number | undefined>(undefined);
  const [result, setResult] = useState<DrtFeeResult | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const filing = FILINGS.find((f) => f.id === filingId)!;

  function change(id: DrtFiling) {
    setFilingId(id);
    setResult(null);
    setError(undefined);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (filing.needsDebt && (!debt || debt <= 0)) {
      setResult(null);
      setError('Enter the debt amount.');
      document.getElementById('drt-debt')?.focus();
      return;
    }
    if (debt && debt > MAX_DEBT) {
      setResult(null);
      setError('The debt cannot be more than Rs 1,000 crore.');
      return;
    }
    setError(undefined);
    setResult(calculateDrtFee(filingId, filing.needsDebt ? debt : undefined));
  }

  return (
    <div className="calculator-page max-w-3xl mx-auto w-full px-4 py-6">
      <ToolHeading number="05" label="DEBTS RECOVERY TRIBUNAL" pill="India" title="DRT Fee Calculator">
        <p className="tool-lead">
          DRT court fees depend on what you file and on the debt. A Debts Recovery Tribunal (DRT) hears bank and loan recovery cases.
        </p>
        <p className="tool-lead">
          Pick the filing and enter the debt to see the fee, the time limit and any deposit.
        </p>
      </ToolHeading>

      <form className="card tool-form" onSubmit={submit} noValidate>
        <div className="form-group">
          <label htmlFor="drt-filing" className="form-label">What are you filing?</label>
          <select id="drt-filing" className="form-select" value={filingId} onChange={(e) => change(e.target.value as DrtFiling)}>
            {FILINGS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </div>
        {filing.needsDebt && (
          <CurrencyInput
            id="drt-debt"
            label={filing.debtLabel ?? 'Debt'}
            placeholder="Enter the amount in rupees"
            helpText={filing.debtHelp ?? 'The amount of debt, not the value of the security.'}
            value={debt}
            onChange={(v) => { setDebt(v); setError(undefined); }}
            error={error}
          />
        )}
        <button type="submit" className="btn-primary">Work out the fee</button>
      </form>

      {result && (
        <div className="tool-result animate-in" aria-live="polite">
          <div className="result-card">
            {result.belowThreshold ? (
              <p className="tool-warning" style={{ marginBottom: 0 }}>
                The DRT does not take a debt below Rs 20,00,000 (S.O. 4312(E), 6 September 2018). A recovery application for this debt goes to a civil court. See the{' '}
                <Link href="/money-recovery-calculator">money recovery calculator</Link>.
              </p>
            ) : (
              <>
                {result.sarfaesiInapplicable && (
                  <p className="tool-warning">
                    <strong>Section 31(h) warning.</strong> The SARFAESI Act does not apply to a financial asset not exceeding Rs 1,00,000. Check whether SARFAESI measures are maintainable for this amount.
                  </p>
                )}
                <div className="tool-result-label">{result.filing.label}</div>
                <div className="tool-result-fee">{rs(result.fee as number)}</div>
                <Facts>
                  {filing.needsDebt && debt !== undefined && <Fact label="Debt">{rs(debt)}</Fact>}
                  <Fact label="Rule">
                    {result.filing.rule}
                    {result.filing.ownSiteCopy && <span className="tool-label-note">From the DRT&apos;s own website copy. The 2003 Gazette was not found.</span>}
                  </Fact>
                  {result.filing.timeLimit && <Fact label="Time limit">{result.filing.timeLimit}</Fact>}
                  {result.filing.deposit && <Fact label="Deposit">{result.filing.deposit}</Fact>}
                  {result.deposit && (
                    <Fact label="Deposit in rupees" num>
                      {result.deposit.usual === result.deposit.lowest
                        ? `${rs(result.deposit.usual)} (50% mandatory for a borrower or judgment-debtor; nil for a bank or financial institution).`
                        : `${rs(result.deposit.usual)} usually (50%), and not less than ${rs(result.deposit.lowest)} (25%) if reduced. Bank or financial institution appellants pay no pre-deposit.`}
                    </Fact>
                  )}
                  {filing.id === 'recovery' && (
                    <Fact label="Refund on settlement">
                      50% refund if settled before the hearing starts, or 25% if settled before the final order. Under the May 2026 amendment (G.S.R. 372(E)) to the DRT (Refund of Court Fee) Rules, 2013, the applicant may apply individually. No refund while recovery proceedings are pending before the Recovery Officer.
                    </Fact>
                  )}
                  <Fact label="Fee changes">Changes to the fee schedule after 2020 were not confirmed against the Gazette. Check with the registry before you pay.</Fact>
                </Facts>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
