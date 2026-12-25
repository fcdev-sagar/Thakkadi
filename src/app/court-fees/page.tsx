import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import { SUIT_TYPES } from '@/lib/court-fee/constants/suit-categories';
import { getPublishedStates } from '@/lib/court-fees/states';
import '@/styles/states.css';
import { courtFeeSocial } from './social';

const TITLE = 'Court Fee Calculator by State';
const DESCRIPTION =
  'Find the court fee calculator for your state, including Karnataka, Maharashtra, Delhi, Tamil Nadu, Kerala, Rajasthan, Punjab and Haryana.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/court-fees' },
  ...courtFeeSocial(TITLE, DESCRIPTION, '/court-fees'),
};

interface Row {
  readonly name: string;
  readonly href: string;
  readonly linkText: string;
  readonly law: string;
}

const KARNATAKA: Row = {
  name: 'Karnataka',
  href: '/court-fee-calculator',
  linkText: 'Karnataka court fee calculator',
  law: `Karnataka Court Fees and Suits Valuation Act, 1958. The calculator covers ${SUIT_TYPES.length} suit types.`,
};

const COMING_LATER = [
  {
    name: 'Gujarat',
    why: 'The Act prints two plaint fee scales that disagree. We have not settled which one applies.',
  },
  {
    name: 'Madhya Pradesh',
    why: 'So far we have only the plaint fee scale, as quoted in High Court orders.',
  },
  {
    name: 'Uttar Pradesh',
    why: 'The official text we found is in Hindi, was last changed in 2017 and leaves gaps.',
  },
  {
    name: 'West Bengal',
    why: 'We have not been able to open an official copy of the 2002 fee schedule.',
  },
];

export default function CourtFeesHubPage() {
  const rows: Row[] = [
    ...getPublishedStates().map((state) => ({
      name: state.name,
      href: `/court-fees/${state.slug}`,
      linkText: `${state.name} court fee calculator`,
      law: state.law.summary,
    })),
    KARNATAKA,
  ].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <div className="calculator-breadcrumbs">
        <div className="pt-6">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Court fees' }]} />
        </div>
      </div>
      <div className="calculator-page cf-page">
        <div className="calculator-heading">
          <p className="eyebrow calculator-kicker">
            <span>02 / COURT FEES</span>
            <span className="jurisdiction-pill">By state</span>
          </p>
          <h1 className="cf-h1">Court fee calculator by state</h1>
          <p className="cf-first-line">
            Court fees are set by each state, so the same suit pays a different fee in each. Pick your state to see its fee chart and calculator.
          </p>
        </div>

        <section className="cf-section" aria-labelledby="cf-states-heading">
          <h2 id="cf-states-heading" className="cf-h2">
            Court fees in your state
          </h2>
          <ul className="cf-state-list">
            {rows.map((row) => (
              <li key={row.name} className="cf-state-row">
                <Link href={row.href} className="cf-state-link">
                  {row.linkText}
                  <span aria-hidden="true"> {'→'}</span>
                </Link>
                <p>{row.law}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="cf-section" aria-labelledby="cf-later-heading">
          <h2 id="cf-later-heading" className="cf-h2">
            Coming later
          </h2>
          <ul className="cf-state-list">
            {COMING_LATER.map((item) => (
              <li key={item.name} className="cf-state-row">
                <p className="cf-state-later">{item.name}</p>
                <p>{item.why}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="cf-section" aria-labelledby="cf-how-heading">
          <h2 id="cf-how-heading" className="cf-h2">
            How these calculators are checked
          </h2>
          <p className="cf-lead">
            Each state page names the law it uses, the section behind every fee and the date it was checked. Anything not confirmed from official text is labelled.
          </p>
          <Link href="/feedback" className="rules-link">
            Report a wrong fee
          </Link>
        </section>

        <Disclaimer />
      </div>
    </>
  );
}
