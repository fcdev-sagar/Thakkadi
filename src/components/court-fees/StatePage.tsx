import Link from 'next/link';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import LawCheck from '@/components/shared/LawCheck';
import JsonLd from '@/components/seo/JsonLd';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
import type { ToolId } from '@/data/verification';
import type { StateCourtFees } from '@/lib/court-fees/types';
import StateCalculator from './StateCalculator';
import StateChart from './StateChart';
import StateRefund from './StateRefund';
import '@/styles/states.css';

export default function StatePage({ state }: { readonly state: StateCourtFees }) {
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${state.name} Court Fee Calculator`,
          url: `/court-fees/${state.slug}`,
          description: state.metaDescription,
        })}
      />
      <div className="calculator-breadcrumbs">
        <div className="pt-6">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Court fees', href: '/court-fees' },
              { label: state.name },
            ]}
          />
        </div>
      </div>
      <div className="calculator-page cf-page">
        <div className="calculator-heading">
          <p className="eyebrow calculator-kicker">
            <span>02 / COURT FEES</span>
            <span className="jurisdiction-pill">{state.name}</span>
          </p>
          <h1 className="cf-h1">{state.name} court fee calculator</h1>
          <p className="cf-first-line">{state.firstLine}</p>
          <p className="cf-law">
            <strong>Law:</strong> {state.law.name}. {state.law.summary}
          </p>
          {state.related && (
            <p className="cf-law">
              <Link href={`/court-fees/${state.related.slug}`}>{state.related.text}</Link>
            </p>
          )}
        </div>

        <StateCalculator state={state} />
        <StateRefund state={state} />

        <section className="cf-section" aria-labelledby="cf-traps-heading">
          <h2 id="cf-traps-heading" className="cf-h2">
            Court fees in {state.name}: what to watch for
          </h2>
          <ul className="cf-traps">
            {state.traps.map((trap) => (
              <li key={trap.title}>
                <h3 className="cf-h3">{trap.title}</h3>
                <p>{trap.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <StateChart state={state} />

        <section className="cf-section" aria-labelledby="cf-unconfirmed-heading">
          <h2 id="cf-unconfirmed-heading" className="cf-h2">
            Not shown, or not yet confirmed
          </h2>
          <p className="cf-lead">
            These items are left out because the official text was not found or sources disagree. Ask the court registry before you rely on them.
          </p>
          <ul className="cf-unconfirmed">
            {state.notConfirmed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <div className="cf-footer-links">
          <Link href="/court-fees" className="rules-link">
            Court fees in other states
          </Link>
        </div>
      </div>
      <div className="calculator-faq">
        <LawCheck tool={state.verificationId as ToolId} />
        <Disclaimer />
      </div>
    </>
  );
}
