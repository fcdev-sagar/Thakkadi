'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import InputForm from '@/components/limitation/InputForm';
import ResultsDisplay from '@/components/limitation/ResultsDisplay';
import '@/styles/answers.css';
import CommonCases from '@/components/answers/CommonCases';
import { LIMITATION_ANSWERS } from '@/data/answers/limitation-answers';
import Disclaimer from '@/components/shared/Disclaimer';
import type { CaseInput, CalculationResult, LegalOption } from '@/types/limitation';
import { calculateLimitation, getResultsSummary } from '@/lib/limitation/limitation-engine';
import { LIMITATION_RULES } from '@/data/limitation-rules';
import { useUrlSync } from '@/lib/url-params/use-url-sync';
import { limitationParamsSchema } from '@/lib/url-params/schemas';
import FilingPathPicker, { type CalculatorPath } from '@/components/limitation/FilingPathPicker';
import FilingForm, { EMPTY_FILING_VALUES, type FilingFormValues } from '@/components/limitation/FilingForm';
import FilingResults from '@/components/limitation/FilingResults';
import { calculateFiling } from '@/lib/limitation/filing-engine';
import { filingInputFromParams, paramsFromFilingInput, CLEARED_FILING_PARAMS } from '@/lib/url-params/filing';
import type { FilingInput, FilingResult } from '@/types/filing';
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

const COMMON_CASES = LIMITATION_ANSWERS.map((a) => ({ href: `/limitation-calculator/${a.slug}`, label: a.metaTitle }));

function LimitationCalculatorInner() {
  const { parsed, saveInputs } = useUrlSync(limitationParamsSchema);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CalculationResponse | null>(null);

  // null until the saved address has been read, so a shared link never flashes the path picker.
  const [path, setPath] = useState<CalculatorPath | 'picker' | null>(null);
  const [filing, setFiling] = useState<FilingResult | null>(null);
  const [filingValues, setFilingValues] = useState<FilingFormValues>(EMPTY_FILING_VALUES);

  useEffect(() => {
    const filingInput = filingInputFromParams(parsed);
    if (parsed?.fp && parsed.fp !== 'judgment') {
      // The saved inputs live in the address, which is only readable after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPath(parsed.fp);
      setFilingValues({ kind: parsed.fk ?? '', d1: parsed.f1 ?? '', d2: parsed.f2 ?? '', d3: parsed.f3 ?? '', d4: parsed.f4 ?? '', d5: parsed.f5 ?? '' });
      if (filingInput) {
        try {
          setFiling(calculateFiling(filingInput));
        } catch {
          setError('This saved calculation contains invalid dates. Please check the inputs.');
        }
      }
      return;
    }
    const input = caseInputFromParams(parsed);
    if (!input) {
      setPath(parsed?.fp === 'judgment' ? 'judgment' : 'picker');
      return;
    }
    setPath('judgment');
    try {
      const result = calculateLimitation(input);
      setData({ result, summary: getResultsSummary(result) });
    } catch { setError('This saved calculation contains invalid dates. Please check the inputs.'); }
  }, [parsed]);

  const handleFilingSubmit = (input: FilingInput) => {
    setError(null);
    try {
      setFiling(calculateFiling(input));
      saveInputs(paramsFromFilingInput(input));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    }
  };

  const choosePath = (next: CalculatorPath | 'picker') => {
    setPath(next);
    setFiling(null);
    setData(null);
    setError(null);
    setFilingValues(EMPTY_FILING_VALUES);
    saveInputs({ ...CLEARED_LIMITATION_PARAMS, ...CLEARED_FILING_PARAMS, fp: next === 'picker' ? undefined : next });
  };

  const handleSubmit = (input: CaseInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = calculateLimitation(input);
      const summary = getResultsSummary(result);
      setData({ result, summary });

      saveInputs({ ...paramsFromCaseInput(input), fp: 'judgment' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setFiling(null);
    setError(null);
    saveInputs({ ...CLEARED_LIMITATION_PARAMS, ...CLEARED_FILING_PARAMS, fp: path === 'picker' || path === null ? undefined : path });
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
            Free limitation calculator for India. Work out the last day to file a suit, a cheque bounce complaint, a consumer
            complaint, a written statement or an arbitration application, or to appeal after a judgment.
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
              This calculator works out the last day to file under the Limitation Act, 1963 and related laws. Choose what you
              are filing: a suit, a cheque bounce complaint, a consumer complaint, a written statement, an arbitration
              application, or a remedy after a judgment (appeal, review, revision, SLP, curative petition, execution).
              Each date comes with the section it rests on.
            </p>
            <p>
              The after-judgment path covers {LIMITATION_RULES.length} rules across {new Set(LIMITATION_RULES.map((rule) => rule.fromCourt)).size} court levels, from the Civil Judge (Junior Division) to
              the Supreme Court of India. It accounts for certified copy exclusion under Section 12, holiday adjustment
              under Section 4, and special limitation periods for Family Courts, Commercial Courts, and Consumer Forums.
              All calculations are deterministic and run entirely in your browser — no data is sent to any server.
            </p>
          </div>
        </details>

        {/* Error Display */}
        {error && (
          <div className="mb-6 alert alert-danger animate-fade-in-scale">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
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
        {path !== null && path !== 'picker' && !data && !filing && (
          <p className="path-switch no-print">
            <span>Showing: {path === 'judgment' ? 'After a judgment' : { suit: 'Filing a suit', cheque: 'Cheque bounce case', consumer: 'Consumer complaint', written: 'Written statement', arbitration: 'Arbitration award' }[path]}</span>
            <button type="button" onClick={() => choosePath('picker')}>Change what you are filing</button>
          </p>
        )}
        {path === 'picker' && <FilingPathPicker onSelect={choosePath} />}
        {path === 'judgment' && (data ? (
          <ResultsDisplay
            result={data.result}
            summary={data.summary}
            onReset={handleReset}
          />
        ) : (
          <InputForm onSubmit={handleSubmit} isLoading={isLoading} />
        ))}
        {path !== null && path !== 'picker' && path !== 'judgment' && (filing ? (
          <FilingResults result={filing} onReset={handleReset} />
        ) : (
          <FilingForm key={`${path}-${JSON.stringify(filingValues)}`} path={path} initial={filingValues} error={null} onSubmit={handleFilingSubmit} />
        ))}

        <CommonCases items={COMMON_CASES} />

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
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Moves past Sundays and national holidays, and warns about others (Section 4)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <Disclaimer />
            <div className="mt-3 text-center">
              <Link
                href="/feedback?calculator=limitation"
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

          <div className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            <p>
              <span className="font-medium">Sources:</span> The Limitation Act, 1963 {'\u2022'} CPC {'\u2022'} BNSS 2023 / CrPC {'\u2022'} Supreme Court Rules, 2013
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
