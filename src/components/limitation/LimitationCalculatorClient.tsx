'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import InputForm from '@/components/limitation/InputForm';
import ResultsDisplay from '@/components/limitation/ResultsDisplay';
import Disclaimer from '@/components/shared/Disclaimer';
import type { CaseInput, CalculationResult, LegalOption } from '@/types/limitation';
import { calculateLimitation, getResultsSummary } from '@/lib/limitation/limitation-engine';
import { LIMITATION_RULES } from '@/data/limitation-rules';
import { useUrlSync } from '@/lib/url-params/use-url-sync';
import { limitationParamsSchema } from '@/lib/url-params/schemas';
import { caseInputFromParams, paramsFromCaseInput, CLEARED_LIMITATION_PARAMS } from '@/lib/url-params/limitation';

interface CalculationResponse {
  result: CalculationResult;
  summary: {
    totalOptions: number;
    activeOptions: number;
    expiredOptions: number;
    urgentOptions: number;
    mostUrgent: LegalOption | null;
  };
}

function LimitationCalculatorInner() {
  const { parsed, updateUrl } = useUrlSync(limitationParamsSchema);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CalculationResponse | null>(null);

  useEffect(() => {
    const input = caseInputFromParams(parsed);
    if (!input) return;
    try {
      const result = calculateLimitation(input);
      // The saved inputs live in the address, which is only readable after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData({ result, summary: getResultsSummary(result) });
    } catch { setError('This saved calculation contains invalid dates. Please check the inputs.'); }
  }, [parsed]);

  const handleSubmit = (input: CaseInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = calculateLimitation(input);
      const summary = getResultsSummary(result);
      setData({ result, summary });

      updateUrl(paramsFromCaseInput(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setError(null);
    updateUrl(CLEARED_LIMITATION_PARAMS);
  };

  return (
    <div className="calculator-page limitation-page">
      <div className="calculator-inner">
        {/* Header */}
        <div className="calculator-heading mb-8 animate-fade-in">
          <p className="eyebrow calculator-kicker"><span>01 / FILING DEADLINES</span><span className="jurisdiction-pill">India</span></p>
          <h1
            className="text-2xl md:text-3xl font-bold mb-1"
            style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}
          >
            Limitation Period Calculator
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Free limitation calculator for the time left after a judgment. Enter the judgment date to see the last day
            to appeal, seek review or revision, file an SLP, or execute a decree.
          </p>
          <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>
            Under the <Link href="/laws/limitation-act-1963" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Limitation Act, 1963</Link> read with{' '}
            <Link href="/laws/cpc-1908" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>CPC</Link>,{' '}
            <Link href="/laws/bnss-2023" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>BNSS 2023</Link>,{' '}
            and <Link href="/laws/constitution" style={{ color: 'var(--color-accent)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>Constitution of India</Link>
          </p>
          <div className="mt-3">
            <Link href="/limitation-calculator/rules" className="rules-link">
              View All Rules
            </Link>
          </div>
        </div>

        {/* Intro */}
        <details className="intro-section no-print">
          <summary>About this tool</summary>
          <div className="intro-content">
            <p>
              This calculator computes post-judgment limitation periods under the Limitation Act, 1963 and related
              procedural laws. Enter your case type, court level, judgment type, and judgment date to see all available
              legal remedies — appeals, review petitions, Special Leave Petitions (SLP), curative petitions, and
              execution timelines — with their exact deadlines.
            </p>
            <p>
              The engine covers {LIMITATION_RULES.length} limitation rules across {new Set(LIMITATION_RULES.map((rule) => rule.fromCourt)).size} court levels, from the Civil Judge (Junior Division) to
              the Supreme Court of India. It accounts for certified copy exclusion under Section 12, holiday adjustment
              under Section 4, and special limitation periods for Family Courts, Commercial Courts, and Consumer Forums.
              All calculations are deterministic and run entirely in your browser — no data is sent to any server.
            </p>
          </div>
        </details>

        {/* Error Display */}
        {error && (
          <div className="mb-6 alert alert-danger animate-fade-in-scale">
            <span className="text-xl">!!</span>
            <div className="flex-1">
              <p className="font-semibold">Something went wrong</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
            <button
              onClick={handleReset}
              className="btn btn-ghost text-sm"
            >
              Try again
            </button>
          </div>
        )}

        {/* Main Content */}
        {data ? (
          <ResultsDisplay
            result={data.result}
            summary={data.summary}
            onReset={handleReset}
          />
        ) : (
          <InputForm onSubmit={handleSubmit} isLoading={isLoading} />
        )}

        {/* How it works + Disclaimer */}
        <footer className="mt-12 animate-fade-in" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
          <div className="card p-6 mb-6">
            <h3 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
              <span>How This Tool Works</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{ background: 'var(--color-surface-muted)', color: 'var(--color-accent)' }}
                >
                  1
                </div>
                <div>
                  <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>Rule-Based Calculations</p>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Uses the Limitation Act, 1963 and procedural laws</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{ background: 'var(--color-surface-muted)', color: 'var(--color-accent)' }}
                >
                  2
                </div>
                <div>
                  <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>Deterministic Engine</p>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>No AI/ML in date calculations — fully predictable</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{ background: 'var(--color-surface-muted)', color: 'var(--color-accent)' }}
                >
                  3
                </div>
                <div>
                  <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>Copy Exclusion</p>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Accounts for certified copy period (Section 12)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{ background: 'var(--color-surface-muted)', color: 'var(--color-accent)' }}
                >
                  4
                </div>
                <div>
                  <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>Holiday Adjustment</p>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Adjusts for court holidays (Section 4)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <Disclaimer />
            <div className="mt-3 text-center">
              <Link
                href="/feedback?calculator=limitation"
                className="feedback-issue-link"
              >
                {'\u{1F6A9}'} Report an issue with these rules
              </Link>
            </div>
          </div>

          <div className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            <p className="mb-2">
              <span className="font-medium">Sources:</span> The Limitation Act, 1963 {'\u2022'} CPC {'\u2022'} CrPC {'\u2022'} Supreme Court Rules
            </p>
            <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
              For indicative purposes only. This is not legal advice.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function LimitationCalculatorClient() {
  return (
    <Suspense>
      <LimitationCalculatorInner />
    </Suspense>
  );
}
