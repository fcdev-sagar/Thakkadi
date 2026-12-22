'use client';

import { useState } from 'react';
import Link from 'next/link';
import CurrencyInput from '@/components/ui/CurrencyInput';
import ToolHeading from './ToolHeading';
import { Fact, Facts } from './Fact';
import { calculateConsumerFee, type ConsumerFeeResult } from '@/lib/consumer/consumer-fee';
import { rs } from '@/lib/tools/format';

const MAX_VALUE = 1_000_00_00_000;

export default function ConsumerFeeClient() {
  const [value, setValue] = useState<number | undefined>(undefined);
  const [result, setResult] = useState<ConsumerFeeResult | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!value || value <= 0) {
      setResult(null);
      setError('Enter the value you paid for the goods or service.');
      document.getElementById('consumer-value')?.focus();
      return;
    }
    if (value > MAX_VALUE) {
      setResult(null);
      setError('The value cannot be more than Rs 1,000 crore.');
      return;
    }
    setError(undefined);
    setResult(calculateConsumerFee(value));
  }

  return (
    <div className="calculator-page max-w-3xl mx-auto w-full px-4 py-6">
      <ToolHeading number="04" label="CONSUMER COMMISSIONS" pill="India" title="Consumer Court Fee Calculator">
        <p className="tool-lead">
          Consumer court fees depend on the value you paid for the goods or service. They do not depend on the compensation you ask for.
        </p>
        <p className="tool-lead">
          Enter that value to see the fee, the commission to file in, and the time limits.
        </p>
      </ToolHeading>

      <form className="card tool-form" onSubmit={submit} noValidate>
        <p className="tool-warning">
          <strong>Common mistake.</strong> Do not enter the compensation you claim. Enter what you paid. For example, if you paid Rs 40,000 for a phone and claim Rs 10,00,000, enter Rs 40,000.
        </p>
        <CurrencyInput
          id="consumer-value"
          label="Value paid for the goods or service"
          placeholder="Enter the amount you paid"
          helpText="This is the consideration: the price you paid or agreed to pay."
          value={value}
          onChange={(v) => { setValue(v); setError(undefined); }}
          error={error}
        />
        <button type="submit" className="btn-primary">Work out the fee</button>
      </form>

      {result && (
        <div className="tool-result animate-in" aria-live="polite">
          <div className="result-card">
            <div className="tool-result-label">Consumer court fee</div>
            <div className="tool-result-fee">{result.fee === 0 ? 'Nil' : rs(result.fee)}</div>
            <Facts>
              <Fact label="Value paid">{rs(result.value)}</Fact>
              <Fact label="Commission">{result.forum} Commission</Fact>
              <Fact label="Where to file">
                {result.forum === 'District'
                  ? 'In the District Commission where you reside or personally work for gain (section 34(2)(d)), or where the opposite party resides or carries on business, or where the cause of action arose.'
                  : result.forum === 'State'
                    ? 'In the State Commission where you reside or personally work for gain (section 47(4)(d)), or where the opposite party resides or carries on business, or where the cause of action arose.'
                    : 'Before the National Commission (New Delhi, or a notified circuit bench), which has all-India territorial jurisdiction (section 58).'}
              </Fact>
              <Fact label="Appeals">
                A consumer appealing the dismissal of a complaint (with no order directing them to pay) pays no pre-deposit. The Act and the 2020 Rules prescribe no appeal fee. The 50% pre-deposit under sections 41, 51 and 67 applies only to an appellant ordered to pay an amount.
              </Fact>
              <Fact label="How to file">
                Online on <a href="https://e-jagriti.gov.in" target="_blank" rel="noopener noreferrer">e-Jagriti</a>. It replaced e-Daakhil from 1 January 2025.
              </Fact>
              <Fact label="How to pay">
                By demand draft, postal order, or electronically as the commission arranges (rule 7(1)).
              </Fact>
              <Fact label="Unfair contract">
                If the complaint is about an unfair contract term, the State Commission hears it up to Rs 10 crore and the National Commission above that. For your value that is the {result.unfairContractForum} Commission.
              </Fact>
              <Fact label="Time limit">
                File within 2 years of the cause of action. See <Link href="#time-limits">all time limits</Link> below.
              </Fact>
            </Facts>
          </div>
        </div>
      )}
    </div>
  );
}
