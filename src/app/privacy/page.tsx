import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/shared/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Thakkadi privacy policy. 100% client-side calculations, no user accounts, and no calculation inputs sent to any server or analytics provider.',
  alternates: { canonical: 'https://thakkadi.in/privacy' },
};

function RuleDivider() {
  return <div className="rule-divider" style={{ margin: '2.5rem 0' }} />;
}

function SectionHeading({ children }: { readonly children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.35rem',
        fontWeight: 700,
        color: 'var(--color-accent)',
        letterSpacing: '-0.01em',
        marginBottom: '0.75rem',
      }}
    >
      {children}
    </h2>
  );
}

function PolicySection({
  heading,
  children,
}: {
  readonly heading: string;
  readonly children: React.ReactNode;
}) {
  return (
    <section>
      <SectionHeading>{heading}</SectionHeading>
      <div
        style={{
          fontSize: '0.9rem',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.8,
        }}
      >
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="content-page reading-page">
      <div className="max-w-3xl mx-auto">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Privacy Policy' },
          ]}
        />

        {/* Hero */}
        <div className="content-heading">
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              letterSpacing: '-0.02em',
              marginBottom: '0.75rem',
            }}
          >
            Privacy Policy
          </h1>
          <p
            style={{
              fontSize: '1.05rem',
              color: 'var(--color-text-secondary)',
              maxWidth: '36rem',
              margin: '0 auto',
              lineHeight: 1.7,
            }}
          >
            Your privacy is not just respected — it is structurally guaranteed.
          </p>
        </div>



        {/* TL;DR */}
        <div
          className="disclaimer"
          style={{ marginBottom: '2rem' }}
        >
          <strong>TL;DR</strong> — Every calculation runs in your browser.
          Thakkadi requires no accounts and does not send your calculation
          inputs or results to our server or to any analytics provider.
          Aggregate traffic is measured via Google Analytics 4, Cloudflare Web
          Analytics, and Umami.
        </div>

        <PolicySection heading="100% Client-Side Calculations">
          <p>
            All calculations on Thakkadi run in your browser. What you enter is
            not added to the page address, so the analytics services that record
            page visits do not receive it. Your browser remembers your last
            inputs on that page so that reload and the Back button work.
          </p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="Cookies">
          <p>
            Thakkadi itself sets no login, session, or application cookies.
            We use <strong>Google Analytics 4</strong> to understand aggregate
            site usage, which sets first-party <code>_ga</code> cookies to
            distinguish unique visitors across visits.{' '}
            <strong>Cloudflare Web Analytics</strong> and <strong>Umami</strong>{' '}
            operate without cookies.
          </p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="No Accounts">
          <p>
            There is no registration, no login, and no user accounts. We do not
            collect names, email addresses, or any personal information.
          </p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="URL Sharing">
          <p>
            When you press Share, your inputs are added to the link after a{' '}
            <code>#</code> sign so that a colleague can open the same
            calculation. Browsers do not send that part of a link to any server,
            and the page removes it from the address before analytics load.
            Anyone you send the link to can read the inputs, so treat shared
            links accordingly. Links shared before December 2026 carried the
            inputs after a <code>?</code> sign. Opening one of those sends them
            to our web host as part of the page request, but not to analytics.
          </p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="Feedback on GitHub">
          <p>The feedback form prepares an issue draft in your browser. Opening the draft sends its contents to GitHub. A GitHub account is required to submit, and submitted issues are public. Do not include personal information or confidential case details.</p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="Third-Party Services">
          <p>
            To measure aggregate page visits and site performance, your browser
            loads scripts from three analytics services:
          </p>
          <ul style={{ marginTop: '0.75rem', paddingLeft: '1.25rem' }}>
            <li>
              <strong>Google Analytics 4</strong> — Uses first-party{' '}
              <code>_ga</code> cookies to distinguish aggregate visitors.
            </li>
            <li>
              <strong>Cloudflare Web Analytics</strong> — Measures aggregate
              traffic and Core Web Vitals performance without cookies.
            </li>
            <li>
              <strong>Umami</strong> — Privacy-focused, cookieless pageview
              analytics.
            </li>
          </ul>
          <p style={{ marginTop: '0.75rem' }}>
            Calculator inputs and calculation results are never included in
            analytics events sent to any provider.
          </p>
        </PolicySection>

        <RuleDivider />

        <PolicySection heading="Open Source Verification">
          <p>
            Every privacy claim on this page can be independently verified by
            reading the source code. Thakkadi is fully open source.
          </p>
          <p style={{ marginTop: '0.75rem' }}>
            <a
              href="https://github.com/a1filtercoffee/Thakkadi"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--color-accent)',
                fontWeight: 600,
                textDecoration: 'none',
                borderBottom: '1px dashed var(--color-accent)',
              }}
            >
              View source on GitHub
            </a>
          </p>
        </PolicySection>

        <RuleDivider />

        <p
          style={{
            fontSize: '0.8rem',
            color: 'var(--color-text-tertiary)',
            textAlign: 'center',
          }}
        >
          Last updated: December 2026
        </p>

        {/* Back */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {'\u2190'} Back to calculators
          </Link>
        </div>
      </div>
    </div>
  );
}
