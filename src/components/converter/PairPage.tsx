import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import FAQSection from '@/components/shared/FAQSection';
import LawCheck from '@/components/shared/LawCheck';
import '@/styles/converter.css';
import { PAIR_COPY } from '@/data/converter/pair-copy';
import { PAIR_CONFIG, type PairId } from '@/lib/converter/config';
import { formatRef, newToOldTable, oldToNewTable, sectionTitle } from '@/lib/converter/core';
import { getPairData } from '@/lib/converter/data';
import { HIGH_DEMAND } from '@/lib/converter/high-demand';
import { buildFAQSchema, buildWebApplicationSchema } from '@/lib/seo/json-ld';
import ConverterSearch from './ConverterSearch';
import { TableNewToOld, TableOldToNew } from './ConverterTables';

export default function PairPage({ pair }: { readonly pair: PairId }) {
  const cfg = PAIR_CONFIG[pair];
  const copy = PAIR_COPY[pair];
  const data = getPairData(pair);
  const oldTable = oldToNewTable(data);
  const newTable = newToOldTable(data);
  const matched = oldTable.filter((e) => e.kind === 'corresponds').length;
  const deleted = oldTable.filter((e) => e.kind === 'deleted');
  const added = newTable.filter((e) => e.kind === 'new');
  const pages = HIGH_DEMAND.filter((h) => h.pair === pair);
  const pageName = `/${cfg.slug}`;

  return (
    <div className="content-page reference-page">
      <div className="max-w-5xl mx-auto">
        <JsonLd data={buildWebApplicationSchema({ name: `${cfg.oldLaw} to ${cfg.newLaw} converter`, url: pageName, description: copy.description })} />
        <JsonLd data={buildFAQSchema(copy.faqs.map((f) => ({ question: f.question, answer: f.answer })))} />
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: `${cfg.oldLaw} to ${cfg.newLaw} converter` }]} />

        <div className="content-heading">
          <h1 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>{copy.h1}</h1>
          <p className="converter-lead">{copy.lead}</p>
        </div>

        <ConverterSearch pair={pair} examples={copy.examples} />

        <div className="converter-statement" style={{ marginTop: 16 }}>
          <p>
            The government publishes these tables &quot;for reference only&quot;.
            Notification S.O. 2790(E) says old references are read as the corresponding provisions of the new law.
            So this page says &quot;corresponds to&quot;. It never says &quot;replaces&quot;.
          </p>
          <p>
            The {cfg.newFull} began on 1 July 2024.
            An offence or case from before that date can still run under the {cfg.oldFull}.
          </p>
        </div>

        <section className="converter-section" aria-labelledby="what-is-in-it">
          <h2 id="what-is-in-it">What the table covers</h2>
          <ul className="converter-quick">
            <li><b>{matched} {cfg.oldLaw} provisions</b>correspond to a {cfg.newLaw} provision.</li>
            <li><b>{deleted.length} {cfg.oldLaw} provisions</b>were deleted. Each is marked.</li>
            <li><b>{added.length} {cfg.newLaw} provisions</b>are new, with no {cfg.oldLaw} source.</li>
          </ul>
          <ul style={{ marginTop: 16 }}>
            {copy.cautions.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <details className="mt-3">
            <summary>List the deleted and new provisions</summary>
            <p><b>Deleted from the {cfg.oldLaw}:</b></p>
            <ul>
              {deleted.map((e) => <li key={e.ref}><a href={`#${cfg.oldLaw.toLowerCase()}-${e.ref.toLowerCase().replace(/[()]+/g, '-').replace(/-+$/, '').replace(/--+/g, '-')}`}>{cfg.oldLaw} {formatRef(e.ref)}</a> {e.title}</li>)}
            </ul>
            <p><b>New in the {cfg.newLaw}:</b></p>
            <ul>
              {added.map((e) => <li key={e.ref}><a href={`#${cfg.newLaw.toLowerCase()}-${e.ref.toLowerCase().replace(/[()]+/g, '-').replace(/-+$/, '').replace(/--+/g, '-')}`}>{cfg.newLaw} {formatRef(e.ref)}</a> {sectionTitle(data, 'new', e.ref)}</li>)}
            </ul>
          </details>
        </section>

        <section className="converter-section" aria-labelledby="popular">
          <h2 id="popular">Most searched sections</h2>
          <p>Each page quotes both texts and shows what changed.</p>
          <ul className="converter-jump">
            {pages.map((h) => (
              <li key={h.slug}><Link href={`/${cfg.slug}/${h.slug}`}>{cfg.oldLaw} {h.oldRef}</Link></li>
            ))}
          </ul>
        </section>

        <section className="converter-section" aria-labelledby="full-table">
          <h2 id="full-table">Full {cfg.oldLaw} to {cfg.newLaw} table</h2>
          <ul className="converter-jump">
            <li><a href="#table-old-to-new">{cfg.oldLaw} to {cfg.newLaw}</a></li>
            <li><a href="#table-new-to-old">{cfg.newLaw} to {cfg.oldLaw}</a></li>
          </ul>
          <p className="converter-actions" style={{ marginTop: 0 }}>
            <a className="btn-primary" href={cfg.pdf} download>Download the table as a PDF</a>
          </p>
          <h3 id="table-old-to-new" style={{ marginTop: 24 }}>{cfg.oldLaw} to {cfg.newLaw}</h3>
          <TableOldToNew pair={pair} />
          <h3 id="table-new-to-old" style={{ marginTop: 32 }}>{cfg.newLaw} to {cfg.oldLaw}</h3>
          <TableNewToOld pair={pair} />
        </section>

        <div className="mt-10"><LawCheck tool={pair} heading="Checked against official tables" /></div>
        <div className="mt-10"><FAQSection items={copy.faqs.map((f) => ({ ...f }))} /></div>
        <p className="mt-6 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          This is a reference, not legal advice. Read the official text before you rely on a section.
        </p>
      </div>
    </div>
  );
}
