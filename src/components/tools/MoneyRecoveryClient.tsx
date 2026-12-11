'use client';

import { useState } from 'react';
import Link from 'next/link';
import CurrencyInput from '@/components/ui/CurrencyInput';
import ToolHeading from './ToolHeading';
import { Fact, Facts } from './Fact';
import { calculateMoneyRecovery, validateMoneyRecovery, type MoneyRecoveryResult } from '@/lib/money-recovery/money-recovery';
import type { CourtPlace } from '@/data/karnataka-courts';
import { rs } from '@/lib/tools/format';
import { sectionWords } from '@/lib/answers/format';

export default function MoneyRecoveryClient() {
  const [principal, setPrincipal] = useState<number | undefined>(undefined);
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');
  const [months, setMonths] = useState('');
  const [place, setPlace] = useState<CourtPlace>('elsewhere');
  const [commercial, setCommercial] = useState(false);
  const [result, setResult] = useState<MoneyRecoveryResult | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const input = {
      principal: principal ?? 0,
      ratePercent: rate.trim() === '' ? 0 : Number(rate),
      years: years.trim() === '' ? 0 : Number(years),
      months: months.trim() === '' ? 0 : Number(months),
      place,
      commercial,
    };
    const problem = validateMoneyRecovery(input);
    if (problem) {
      setResult(null);
      setError(problem);
      return;
    }
    try {
      setError(undefined);
      setResult(calculateMoneyRecovery(input));
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : 'Check the numbers and try again.');
    }
  }

  return (
    <div className="calculator-page max-w-3xl mx-auto w-full px-4 py-6">
      <ToolHeading number="06" label="MONEY RECOVERY" pill="Karnataka" title="Money Recovery Calculator">
        <p className="tool-lead">
          The court fee for a money recovery suit in Karnataka depends on your total claim, which is the money owed plus the interest you ask for.
        </p>
        <p className="tool-lead">
          Enter the amount, the interest and the period. You get the claim, the fee, the court and the time limit.
        </p>
      </ToolHeading>

      <form className="card tool-form" onSubmit={submit} noValidate>
        <div className="tool-fields">
          <div className="wide">
            <CurrencyInput id="mr-principal" label="Amount owed to you" placeholder="Enter the amount in rupees" value={principal} onChange={(v) => { setPrincipal(v); setError(undefined); }} />
          </div>
          <div className="form-group">
            <label htmlFor="mr-rate" className="form-label">Interest you claim, % a year</label>
            <input id="mr-rate" className="form-input" inputMode="decimal" placeholder="For example 12" value={rate} onChange={(e) => { setRate(e.target.value.replace(/[^0-9.]/g, '')); setError(undefined); }} autoComplete="off" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="mr-years">Period of interest</label>
            <div className="tool-fields" style={{ gap: '0 8px' }}>
              <input id="mr-years" className="form-input" inputMode="numeric" placeholder="Years" aria-label="Years" value={years} onChange={(e) => { setYears(e.target.value.replace(/\D/g, '')); setError(undefined); }} autoComplete="off" />
              <input id="mr-months" className="form-input" inputMode="numeric" placeholder="Months" aria-label="Months" value={months} onChange={(e) => { setMonths(e.target.value.replace(/\D/g, '')); setError(undefined); }} autoComplete="off" />
            </div>
          </div>
          <div className="form-group wide" style={{ marginBottom: 0 }}>
            <p className="form-help" style={{ marginTop: 0, marginBottom: 12 }}>
              This adds simple interest, with no compounding. The court decides what interest you get, for example under section 34 of the Code of Civil Procedure. The tool only adds up what you claim.
            </p>
          </div>
          <div className="form-group wide">
            <label htmlFor="mr-place" className="form-label">Where will you file?</label>
            <select id="mr-place" className="form-select" value={place} onChange={(e) => setPlace(e.target.value as CourtPlace)}>
              <option value="elsewhere">Karnataka, outside Bengaluru city</option>
              <option value="bengaluru-city">Bengaluru city</option>
            </select>
          </div>
          <div className="wide">
            <label className="tool-check">
              <input type="checkbox" checked={commercial} onChange={(e) => setCommercial(e.target.checked)} />
              <span>This is a commercial dispute, as section 2(1)(c) of the Commercial Courts Act, 2015 defines it. Leave this off if you are unsure.</span>
            </label>
          </div>
        </div>
        {error && <p className="form-error" role="alert" style={{ marginBottom: 12 }}>{error}</p>}
        <button type="submit" className="btn-primary">Work out the claim</button>
      </form>

      {result && (
        <div className="tool-result animate-in" aria-live="polite">
          <div className="result-card">
            <div className="tool-result-label">Karnataka court fee on your claim</div>
            <div className="tool-result-fee">{rs(result.courtFee)}</div>
            <Facts>
              <Fact label="Amount owed" num>{rs(result.principal)}</Fact>
              <Fact label="Interest claimed" num>{rs(result.interest)}</Fact>
              <Fact label="Total claim" num>{rs(result.totalClaim)}</Fact>
              <Fact label="Fee rule">{sectionWords(result.courtFeeSection).replace(/^s/, 'S')} of the Karnataka Court Fees and Suits Valuation Act, 1958. This is the same fee as the <Link href="/court-fee-calculator">court fee calculator</Link> gives.</Fact>
              <Fact label="Court">
                {result.court.court}. {result.court.reason}
              </Fact>
              <Fact label="Time limit">
                Usually 3 years. See <Link href="#time-limit">when time starts</Link> below, then check your dates in the <Link href="/limitation-calculator">limitation calculator</Link>.
              </Fact>
            </Facts>
          </div>
        </div>
      )}
    </div>
  );
}
