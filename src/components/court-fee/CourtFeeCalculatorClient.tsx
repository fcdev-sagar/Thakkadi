'use client';

import { useState } from 'react';
import Link from 'next/link';
import CalculatorShell from '@/components/court-fee/CalculatorShell';
import RefundCalculator from '@/components/court-fee/RefundCalculator';
import Disclaimer from '@/components/shared/Disclaimer';
import CommonCases from '@/components/answers/CommonCases';
import StatePicker from '@/components/court-fees/StatePicker';
import type { StateLink } from '@/lib/court-fees/state-links';
import { COURT_FEE_ANSWERS } from '@/data/answers/court-fee-answers';
import '@/styles/answers.css';

const COMMON_CASES = [
  { href: '/court-fee-calculator/chart', label: 'Court fees chart (prints on A4)' },
  ...COURT_FEE_ANSWERS.map((a) => ({ href: `/court-fee-calculator/${a.slug}`, label: a.metaTitle.replace(' in Karnataka', '') })),
];
import { SUIT_TYPES, SUIT_GROUPS } from '@/lib/court-fee/constants/suit-categories';
import { AD_VALOREM_SLABS } from '@/lib/court-fee/constants/slabs';

type CalculatorMode = 'calculator' | 'refund';

const TAB_STYLE_ACTIVE = {
  background: 'var(--color-surface-muted)',
  color: 'var(--color-accent)',
  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
} as const;

const TAB_STYLE_INACTIVE = {
  background: 'transparent',
  color: 'var(--color-text-tertiary)',
} as const;

export default function CourtFeeCalculatorClient({ states }: { readonly states: readonly StateLink[] }) {
  const [mode, setMode] = useState<CalculatorMode>('calculator');

  return (
    <div className="calculator-page max-w-3xl mx-auto w-full px-4 py-6">
      <div className="calculator-heading mb-6">
        <p className="eyebrow calculator-kicker"><span>02 / COURT FEES</span><span className="jurisdiction-pill">By state</span></p>
        <h1
          className="text-2xl font-bold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}
        >
          Court Fee Calculator
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Each state sets its own court fees. Pick your state to open its calculator. Karnataka is on this page.
        </p>
        <StatePicker states={states} current="Karnataka" />
        <h2 className="state-section-heading">Karnataka court fees</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Pick the type of suit, enter its value, and get the fee with the section of the Act.
        </p>
        <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>
          Under the <Link href="/laws/karnataka-court-fees-act-1958" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Karnataka Court Fees &amp; Suits Valuation Act, 1958</Link>
        </p>
        <p className="text-sm mt-3" style={{ color: 'var(--color-text-secondary)' }}>
          For a money claim, find its row in Schedule I and apply the base fee plus the rate on
          the amount above the threshold. Other proceedings can use different valuation rules or fixed fees.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/court-fee-calculator/rules" className="rules-link rules-link-teal">
            View All Rules
          </Link>
          <Link href="/court-fee-calculator/chart" className="rules-link">
            Article 1 slab chart (A4)
          </Link>
          <Link href="/blog/karnataka-court-fees-explained" className="rules-link">
            Worked examples
          </Link>
        </div>
      </div>

      {/* Intro */}
      <details className="intro-section no-print">
        <summary>About this tool</summary>
        <div className="intro-content">
          <p>
            This calculator computes court fees payable under the Karnataka Court Fees and Suits Valuation Act, 1958
            (with later amendments). Select from {SUIT_TYPES.length} suit types across {SUIT_GROUPS.length} categories — property suits, money
            suits, matrimonial petitions, succession matters, appeals, and more.
          </p>
          <p>
            The engine applies the {AD_VALOREM_SLABS.length}-row ad valorem slab table for value-based suits and fixed-fee schedules for
            specific petition types. It also includes a Refund Estimator for settlements under Section 89 CPC, compromises
            before evidence, rejected plaints, and remands. All calculations are deterministic and run entirely in your
            browser — this tool is specific to Karnataka courts.
          </p>
        </div>
      </details>

      {/* Calculator / Refund toggle */}
      <div
        role="tablist"
        className="flex rounded-xl p-1 mb-5 gap-1"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'calculator'}
          aria-controls="panel-calculator"
          onClick={() => setMode('calculator')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
          style={mode === 'calculator' ? TAB_STYLE_ACTIVE : TAB_STYLE_INACTIVE}
        >
          <span>{'\u20B9'}</span>
          <span>Fee Calculator</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'refund'}
          aria-controls="panel-refund"
          onClick={() => setMode('refund')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
          style={mode === 'refund' ? TAB_STYLE_ACTIVE : TAB_STYLE_INACTIVE}
        >
          <span>{'\u21A9'}</span>
          <span>Refund Estimator</span>
        </button>
      </div>

      <div role="tabpanel" id="panel-calculator">
        {mode === 'calculator' && <CalculatorShell />}
      </div>
      <div role="tabpanel" id="panel-refund">
        {mode === 'refund' && <RefundCalculator />}
      </div>

      <CommonCases items={COMMON_CASES} />

      <div className="mt-8">
        <Disclaimer />
        <div className="mt-3 text-center">
          <Link
            href="/feedback?calculator=court-fee"
            className="feedback-issue-link gap-1.5"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
              <line x1="4" y1="22" x2="4" y2="15" />
            </svg>
            Report an issue with these rules
          </Link>
        </div>
      </div>
    </div>
  );
}
