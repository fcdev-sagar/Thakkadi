import Link from 'next/link';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import JsonLd from '@/components/seo/JsonLd';
import { AnswerTable, CheckedLine } from '@/components/answers/AnswerParts';
import { getActBySlug, getSectionById } from '@/data/laws';
import type { SectionPageSpec } from '@/data/laws/section-pages';
import { VERIFICATION } from '@/data/verification';
import { calculateCourtFee } from '@/lib/court-fee/fee-engine/calculator';
import { buildArticleSchema } from '@/lib/seo/article-json-ld';
import { formatDate, rupees } from '@/lib/answers/format';

/** Keeps "Rs." and its amount on one line. */
const keepAmounts = (text: string) => text.replaceAll('Rs. ', 'Rs.\u00a0');

/** "24(a)" reads "Section 24(a)"; "Explanation 1" stays as it is. */
const ruleName = (label: string) => (/^\d/.test(label) ? `Section ${label}` : label);

/** One section of an Act: its text, what each clause means and worked fees from the engine. */
export default function SectionExplainer({ page }: { readonly page: SectionPageSpec }) {
  const act = getActBySlug(page.actSlug)!;
  const section = getSectionById(`${page.actSlug}/${page.slug}`)!;
  const actPath = `/laws/${page.actSlug}`;
  const [official] = VERIFICATION['court-fee'].sources;
  const examples = page.examples.map((example) => ({
    ...example,
    result: calculateCourtFee({ suitTypeId: example.suitTypeId, values: { ...example.values } }),
    entered: Object.values(example.values)[0],
  }));

  return (
    <div className="content-page reading-page answer-page">
      <JsonLd data={buildArticleSchema({ headline: page.h1, description: page.metaDescription, path: `${actPath}/${page.slug}`, dateModified: page.textCheckedOn })} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Legal Library', href: '/laws' },
          { label: act.shortName, href: actPath },
          { label: `Section ${section.number}` },
        ]}
      />

      <header>
        <p className="answer-eyebrow">{section.title}</p>
        <h1>{page.h1}</h1>
        <p>{page.intro}</p>
      </header>

      <section aria-labelledby="text">
        <h2 id="text">The text of section {section.number}</h2>
        <blockquote className="statute-text" cite={official.url}>{section.fullText}</blockquote>
        <p className="answer-updated">
          Source:{' '}
          <a href={official.url} target="_blank" rel="noopener noreferrer">{official.label}</a>.
          Text checked on <time dateTime={page.textCheckedOn}>{formatDate(page.textCheckedOn)}</time>.
        </p>
      </section>

      <section aria-labelledby="meaning">
        <h2 id="meaning">{page.clauses.length > 1 ? 'What each part means' : 'What it means'}</h2>
        {page.clauses.map((clause) => (
          <div key={clause.label}>
            <h3>{ruleName(clause.label)}: {clause.heading}</h3>
            <p>{keepAmounts(clause.plain)}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="examples">
        <h2 id="examples">Worked fee examples</h2>
        <AnswerTable label={`Worked fee examples under section ${section.number}`}>
          <thead>
            <tr>
              <th scope="col">Rule</th>
              <th scope="col" className="num">Fee worked on</th>
              <th scope="col" className="num">Court fee</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((example) => (
              <tr key={example.label}>
                <th scope="row">
                  {example.rule}
                  <span className="cell-note">{example.label}</span>
                </th>
                <td className="num">{example.result.effectiveValue > 0 ? rupees(example.result.effectiveValue) : 'Fixed fee'}</td>
                <td className="num fee">{rupees(example.result.fee)}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        <ul className="answer-notes">
          {examples.map((example) => (
            <li key={example.label}>
              <strong>{example.rule}, {example.label.toLowerCase()}.</strong>{' '}
              {keepAmounts(example.situation)} {rupees(example.entered)}.
              {example.detail && ` ${keepAmounts(example.detail)}`}
              {example.result.computation && ` ${keepAmounts(example.result.computation)}.`}
            </li>
          ))}
        </ul>
      </section>

      <p className="answer-cta no-print">
        <Link href="/court-fee-calculator" className="btn-primary">Work out your court fee</Link>
      </p>

      <ul className="answer-links section-links">
        <li><Link href={page.costPage.href}>{page.costPage.label}</Link></li>
        <li><Link href={actPath}>{act.fullName}</Link></li>
      </ul>

      <CheckedLine tool="court-fee" />
      <div className="mt-8"><Disclaimer /></div>
    </div>
  );
}
