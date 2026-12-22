import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import FAQSection from '@/components/shared/FAQSection';
import LawCheck from '@/components/shared/LawCheck';
import '@/styles/converter.css';
import { VERIFICATION } from '@/data/verification';
import { PAIR_CONFIG } from '@/lib/converter/config';
import { anchorId, entryNotes, formatRef, headline, lookupOld, otherSides, parseRef, sectionTitle, splitRef } from '@/lib/converter/core';
import { getPairData } from '@/lib/converter/data';
import type { QuoteBlock, SectionContent, SourceQuote } from '@/lib/converter/section-types';
import { SOURCE_LABEL } from '@/lib/converter/source-names';
import { buildFAQSchema } from '@/lib/seo/json-ld';
import ConverterSwitcher from './ConverterSwitcher';

const SITE_URL = 'https://thakkadi.in';

function buildArticleSchema({
  headline: articleHeadline,
  description,
  url,
  dateModified,
}: {
  headline: string;
  description: string;
  url: string;
  dateModified: string;
}): Record<string, unknown> {
  const fullUrl = `${SITE_URL}${url}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: articleHeadline,
    description,
    url: fullUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
    dateModified,
    inLanguage: 'en-IN',
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

function Block({ block }: { block: QuoteBlock }) {
  return (
    <p>
      {block.label && <span className="converter-quote-label">{block.label}</span>}
      {block.parts.map((part, i) =>
        part.mark ? (
          <span key={i} className={part.mark === 'removed' ? 'converter-mark-removed' : 'converter-mark-added'}>{part.text}</span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  );
}

function Quote({ quote, heading }: { quote: SourceQuote; heading: string }) {
  return (
    <div className="converter-quote">
      <h3>{heading}</h3>
      <p className="converter-quote-source">{SOURCE_LABEL[quote.law]}</p>
      <blockquote>{quote.blocks.map((b, i) => <Block key={i} block={b} />)}</blockquote>
      {quote.notQuoted && <p className="converter-quote-skipped">{quote.notQuoted}</p>}
    </div>
  );
}

export default function SectionPage({ content }: { readonly content: SectionContent }) {
  const cfg = PAIR_CONFIG[content.pair];
  const data = getPairData(content.pair);
  const verification = VERIFICATION[content.pair];
  const ref = parseRef(content.oldRef)!;
  const entries = lookupOld(data, ref);
  const main = entries.find((e) => e.ref === content.oldRef) ?? entries[0];
  const related = entries.filter((e) => e !== main);
  const others = otherSides(data, 'old', main);
  const notes = entryNotes(data, main, 'old');
  const hasMarks = [...content.oldQuotes, ...content.newQuotes].some((q) => q.blocks.some((b) => b.parts.some((p) => p.mark)));
  const tableAnchor = anchorId(cfg.oldLaw, main.ref);
  const [ncrbSource, gazetteSource] = verification.sources;
  const answer = headline(data, 'old', main);
  const pageUrl = `/${cfg.slug}/${content.slug}`;

  return (
    <div className="content-page reference-page">
      <div className="max-w-5xl mx-auto">
        <JsonLd
          data={buildArticleSchema({
            headline: content.title,
            description: content.description,
            url: pageUrl,
            dateModified: verification.checkedOn,
          })}
        />
        <JsonLd data={buildFAQSchema(content.faqs.map((f) => ({ question: f.question, answer: f.answer })))} />
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: `${cfg.oldLaw} to ${cfg.newLaw} converter`, href: `/${cfg.slug}` },
            { label: `${cfg.oldLaw} ${formatRef(content.oldRef)}` },
          ]}
        />
        <ConverterSwitcher active={content.pair} />

        <div className="content-heading">
          <h1 className="converter-answer">{answer}</h1>
          <ul className="converter-result-titles">
            <li><b>{cfg.oldLaw} {splitRef(main.ref).section}</b> {main.title}</li>
            {others.map((o) => <li key={o.ref}><b>{cfg.newLaw} {splitRef(o.ref).section}</b> {o.title}</li>)}
          </ul>
          {notes.length > 0 && (
            <ul className="converter-result-notes">
              {notes.map((n) => <li key={n.text} className={`converter-note ${n.tone === 'warn' ? 'converter-note-warn' : ''}`}>{n.text}</li>)}
            </ul>
          )}
          {related.length > 0 && (
            <p style={{ marginTop: 12 }}>
              The table also lists: {related.map((e, i) => <span key={e.ref}>{i > 0 && '; '}{headline(data, 'old', e)}</span>)}.
            </p>
          )}
        </div>

        <section className="converter-section" aria-labelledby="texts" style={{ marginTop: 0 }}>
          <h2 id="texts">The two texts</h2>
          {hasMarks && (
            <p className="converter-legend">
              <span className="converter-mark-removed">Struck-through words</span> are in the old text only.{' '}
              <span className="converter-mark-added">Bold green words</span> are in the new text only.
            </p>
          )}
          <div className="converter-quote-grid two">
            <div>
              {content.oldQuotes.map((q) => <Quote key={`${q.law}-${q.section}`} quote={q} heading={`${cfg.oldLaw} section ${q.section}`} />)}
            </div>
            <div>
              {content.newQuotes.map((q) => <Quote key={`${q.law}-${q.section}`} quote={q} heading={`${cfg.newLaw} section ${q.section}`} />)}
            </div>
          </div>
        </section>

        <section className="converter-section" aria-labelledby="changes">
          <h2 id="changes">What changed</h2>
          <ul className="converter-changes">
            {content.changes.map((c) => <li key={c.heading}><b>{c.heading}</b>{c.text}</li>)}
          </ul>
        </section>

        <section className="converter-section" aria-labelledby="official">
          <h2 id="official">Official sources</h2>
          <ul>
            <li><a href={gazetteSource.url} target="_blank" rel="noopener noreferrer">{gazetteSource.label}</a></li>
            <li><a href={ncrbSource.url} target="_blank" rel="noopener noreferrer">{ncrbSource.label}</a></li>
          </ul>
          <p>
            The government tables are &quot;for reference only&quot;. Notification S.O. 2790(E) says old references are read as the corresponding provisions of the new law.
          </p>
          <p>
            <Link href={`/${cfg.slug}#${tableAnchor}`}>See this row in the full {cfg.oldLaw} to {cfg.newLaw} table</Link>
          </p>
        </section>

        <section className="converter-section" aria-labelledby="nearby">
          <h2 id="nearby">Nearby sections</h2>
          <ul className="converter-neighbours">
            {content.neighbours.map((n) => {
              const hit = lookupOld(data, parseRef(n.ref)!)[0];
              const title = sectionTitle(data, 'old', n.ref);
              return (
                <li key={n.ref}>
                  <b>{cfg.oldLaw} {formatRef(n.ref)}</b> {title}.{' '}
                  {hit && <span>{headline(data, 'old', hit)}.</span>} {n.why}
                </li>
              );
            })}
          </ul>
          <p><Link href={`/${cfg.slug}`}>Open the {cfg.oldLaw} to {cfg.newLaw} converter and full table</Link></p>
        </section>

        <div className="mt-10"><LawCheck tool={content.pair} heading="Checked against official tables" /></div>
        <div className="mt-10"><FAQSection items={content.faqs.map((f) => ({ ...f }))} /></div>
      </div>
    </div>
  );
}
