'use client';

import Link from 'next/link';
import StampDutyShell from '@/components/stamp-duty/StampDutyShell';
import Disclaimer from '@/components/shared/Disclaimer';
import CommonCases from '@/components/answers/CommonCases';
import { STAMP_DUTY_ANSWERS } from '@/data/answers/stamp-duty-answers';
import '@/styles/answers.css';

const COMMON_CASES = STAMP_DUTY_ANSWERS.map((a) => ({
  href: `/stamp-duty-calculator/${a.slug}`,
  label: a.metaTitle.replace(' in Karnataka', ''),
}));
import { INSTRUMENTS, STAMP_CATEGORIES } from '@/lib/stamp-duty/constants/instruments';

export default function StampDutyCalculatorClient() {
  return (
    <div className="calculator-page max-w-3xl mx-auto w-full px-4 py-6">
      <div className="calculator-heading mb-6">
        <p className="eyebrow calculator-kicker"><span>03 / STAMP DUTY</span><span className="jurisdiction-pill">Karnataka</span></p>
        <h1
          className="text-2xl font-bold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}
        >
          Karnataka Stamp Duty Calculator
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
          Free stamp duty calculator for Karnataka. Pick the document, enter the value and the place, and get the
          stamp duty, additional duty and surcharge, and the registration fee where it is confirmed.
        </p>
        <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>
          Under the <Link href="/laws/karnataka-stamp-act-1957" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Karnataka Stamp Act, 1957</Link> &amp;{' '}
          <Link href="/laws/registration-act-1908" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Registration Act, 1908</Link>
        </p>
      </div>

      {/* Intro */}
      <details className="intro-section no-print">
        <summary>About this tool</summary>
        <div className="intro-content">
          <p>
            This calculator works out stamp duty under the Karnataka Stamp Act, 1957 for {INSTRUMENTS.length} kinds of document across
            {STAMP_CATEGORIES.length} categories. It adds the additional duty (cess) and the surcharge where the Act applies them, and the
            2% registration fee where that fee could be verified. Each result shows the Karnataka article number it
            is based on.
          </p>
          <p>
            A sale deed pays a flat 5% of market value. There are no slabs. The lower 2% and 3% rates apply only to the
            first sale of a new flat or apartment from the builder, up to Rs 45 lakh, on the whole value. Gifts,
            releases and settlements between family members pay a fixed duty that depends on the place. The
            additional duty is 10% of the duty. The surcharge is 2% of the duty in towns and cities and 3% in
            villages. The registration fee is 2% of the value (in force from 31 August 2025) for sale deeds and the
            other documents it was confirmed for. For the rest, the result tells you to confirm it with the
            sub‑registrar. Everything runs in your browser and nothing is stored.
          </p>
        </div>
      </details>

      <StampDutyShell />

      <CommonCases items={COMMON_CASES} />

      <div className="mt-8">
        <Disclaimer />
        <div className="mt-3 text-center">
          <Link
            href="/feedback?calculator=stamp-duty"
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
