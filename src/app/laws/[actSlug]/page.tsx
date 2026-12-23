import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getActBySlug, getSectionsForAct, getAllActSlugs, getDocumentsForAct } from '@/data/laws';
import SectionEntry from '@/components/laws/SectionEntry';
import HashAutoExpand from '@/components/laws/HashAutoExpand';
import LawsDisclaimer from '@/components/laws/LawsDisclaimer';
import DocumentLinks from '@/components/laws/DocumentLinks';
import CourtFeesActIntro from '@/components/laws/CourtFeesActIntro';
import CourtFeesActOverview from '@/components/laws/CourtFeesActOverview';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import { toolsForAct } from '@/data/tool-links';
import { PAGE_META } from '@/lib/seo/page-meta';
import { COURT_FEE_ACT_SLUG } from '@/lib/answers/court-fee-model';
import '@/styles/examples.css';
import '@/styles/answers.css';

const CONVERTER_LINKS: Record<string, { href: string; label: string }> = {
  'bnss-2023': { href: '/crpc-to-bnss', label: 'Find the BNSS section for any CrPC section with the CrPC to BNSS converter' },
  'crpc-1973': { href: '/crpc-to-bnss', label: 'Find the BNSS section for any CrPC section with the CrPC to BNSS converter' },
};

interface PageProps {
  params: Promise<{ actSlug: string }>;
}

export async function generateStaticParams() {
  return getAllActSlugs().map((slug) => ({ actSlug: slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { actSlug } = await params;
  const act = getActBySlug(actSlug);
  if (!act) return { title: 'Not Found | Thakkadi' };

  const alternates = { canonical: `/laws/${actSlug}` };
  if (actSlug === COURT_FEE_ACT_SLUG) {
    const { title, description } = PAGE_META['court-fee-act'];
    return { title: { absolute: title }, description, alternates };
  }

  return {
    title: `${act.shortName} — Legal Library`,
    description: `${act.fullName} — browse verbatim legal text of provisions referenced by Thakkadi calculators.`,
    alternates,
  };
}

export default async function ActPage({ params }: PageProps) {
  const { actSlug } = await params;
  const act = getActBySlug(actSlug);
  if (!act) notFound();

  const sections = getSectionsForAct(act.id);
  const documents = getDocumentsForAct(act.id);
  const pdf = documents.find((doc) => doc.provenance.mimeType === 'application/pdf');
  const tools = toolsForAct(act.id);
  const isCourtFeeAct = act.id === COURT_FEE_ACT_SLUG;

  const CATEGORY_LABELS: Record<string, string> = {
    central_act: 'Central Act',
    state_act: 'State Act',
    constitution: 'Constitution',
    court_rules: 'Court Rules',
  };

  return (
    <div className="content-page reference-page">
      <div className="max-w-4xl mx-auto">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Legal Library', href: '/laws' },
            { label: act.shortName },
          ]}
        />

        {/* Act Header */}
        <div className="content-heading">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className="text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider"
              style={{
                background: 'var(--color-surface-muted)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {CATEGORY_LABELS[act.category] ?? act.category}
            </span>
            <span
              className="text-xs font-mono"
              style={{ color: 'var(--color-text-tertiary)' }}
            >
              Last verified: {act.lastVerified}
            </span>
          </div>
          <h1
            className="text-2xl md:text-3xl font-extrabold mb-1"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--color-text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            {act.fullName}
          </h1>
          {isCourtFeeAct ? (
            <CourtFeesActIntro />
          ) : (
            <p
              className="text-sm mb-4"
              style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}
            >
              {act.description}
            </p>
          )}

          {CONVERTER_LINKS[actSlug] && (
            <p className="text-sm mb-4">
              <Link href={CONVERTER_LINKS[actSlug].href} className="rules-link">{CONVERTER_LINKS[actSlug].label}</Link>
            </p>
          )}

          {/* External links */}
          {(act.externalLinks.length > 0 || pdf) && (
            <div className="flex items-center gap-2 flex-wrap">
              {pdf && !isCourtFeeAct && (
                <a href={pdf.provenance.filePath} download className="rules-link act-pdf-link">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download PDF
                </a>
              )}
              {act.externalLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rules-link"
                  style={{ fontSize: '0.75rem' }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {tools.length > 0 && (
            <p className="act-tools">
              Used by:
              <span className="act-tools-list">
                {tools.map((tool) => (
                  <Link key={tool.key} href={tool.href}>{tool.name}</Link>
                ))}
              </span>
            </p>
          )}
        </div>

        {isCourtFeeAct && <CourtFeesActOverview />}

        {/* Section count header */}
        <p
          className="text-xs font-bold uppercase tracking-wider mb-3"
          style={{ color: 'var(--color-accent)' }}
        >
          {sections.length > 0 ? `${sections.length} ${sections.length === 1 ? 'provision' : 'provisions'}` : 'Full text available below'}
        </p>

        {/* Sections (collapsible — each section IS a TOC entry) */}
        <div>
          {sections.map((section) => (
            <SectionEntry key={section.id} section={section} />
          ))}
        </div>

        <HashAutoExpand />
        <DocumentLinks documents={documents} />

        {/* Disclaimer */}
        <LawsDisclaimer />

        {/* Back to library */}
        <div className="mt-6 text-center">
          <Link href="/laws" className="rules-link">
            {'\u2190'} Back to Legal Library
          </Link>
        </div>
      </div>
    </div>
  );
}
