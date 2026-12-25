import Link from 'next/link';
import PresetLink from './PresetLink';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import JsonLd from '@/components/seo/JsonLd';
import { buildArticleSchema } from '@/lib/seo/article-json-ld';
import { COURT_FEE_ACT_SLUG, type CourtFeeAnswerModel } from '@/lib/answers/court-fee-model';
import { getCourtFeeAnswer } from '@/data/answers/court-fee-answers';
import { formatDate, rupees, sectionWords } from '@/lib/answers/format';
import { courtByValueSentences } from '@/lib/answers/court-by-value-text';
import { usesLandValueRule } from '@/lib/court-fee/constants/suit-categories';
import { sectionPageHref } from '@/data/laws/section-pages';
import { AnswerTable, CheckedLine, RelatedList, SourceList, capitalise } from './AnswerParts';

export default function CourtFeeAnswerPage({ model }: { readonly model: CourtFeeAnswerModel }) {
  const { spec, rows, headline, headlineSuit, fixedTiers, lawLinks } = model;
  const path = `/court-fee-calculator/${spec.slug}`;
  const tierLabel = headlineSuit.tierValueLabel ?? 'Value of your share';
  const related = spec.related
    .map((slug) => getCourtFeeAnswer(slug))
    .filter((a): a is NonNullable<typeof a> => a !== undefined)
    .map((a) => ({ href: `/court-fee-calculator/${a.slug}`, label: a.metaTitle }));

  return (
    <div className="content-page reading-page answer-page">
      <JsonLd data={buildArticleSchema({ headline: spec.h1, description: spec.metaDescription, path, dateModified: model.checkedOn })} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Court Fee Calculator', href: '/court-fee-calculator' },
          { label: capitalise(spec.metaTitle.replace(/^Court Fee for (a |an )?/i, '').replace(/ in Karnataka$/, '')) },
        ]}
      />

      <header>
        <p className="answer-eyebrow">Karnataka court fee</p>
        <h1>{spec.h1}</h1>
        <div className="answer-box">
          <p>
            {capitalise(spec.caseName)}{model.valueDescription && `, ${model.valueDescription}`}: the Karnataka court fee is{' '}
            <span className="answer-fee">{rupees(headline.fee)}</span>.
          </p>
          <p>
            This is {sectionWords(headlineSuit.section)} of the Karnataka Court Fees and Suits Valuation Act, 1958.
            Checked on <time dateTime={model.checkedOn}>{formatDate(model.checkedOn)}</time>.
          </p>
          {spec.answerNote && <p><strong>{spec.answerNote}</strong></p>}
        </div>
      </header>

      <section aria-labelledby="examples">
        <h2 id="examples">Worked examples</h2>
        <AnswerTable label={`Worked examples: ${spec.h1}`}>
          <thead>
            <tr>
              <th scope="col">Case</th>
              <th scope="col" className="num">Value entered</th>
              {model.showChargedOn && <th scope="col" className="num">Fee worked on</th>}
              <th scope="col" className="num">Court fee</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={`${row.suitTypeId}-${i}`} className={row === headline ? 'is-headline' : undefined}>
                <th scope="row">
                  {row.label}
                  <span className="cell-note">{sectionWords(row.section)}</span>
                </th>
                <td className="num ask">
                  {row.valueLines.length === 0 ? '-' : row.valueLines.map((line) => <span key={line} style={{ display: 'block' }}>{line}</span>)}
                </td>
                {model.showChargedOn && <td className="num">{row.chargedOn === null ? '-' : rupees(row.chargedOn)}</td>}
                <td className="num fee">{rupees(row.fee)}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        {model.computations.length > 0 && (
          <ul className="answer-notes">
            {model.computations.map((c) => (
              <li key={c.label}><strong>{c.label}.</strong> {c.text}</li>
            ))}
          </ul>
        )}
        {model.notes.length > 0 && (
          <ul className="answer-notes">
            {model.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        )}
        {fixedTiers && (
          <AnswerTable label={`Fixed fee by ${tierLabel.toLowerCase()}`}>
            <caption>Fixed fee by {tierLabel.toLowerCase()}, {sectionWords(headlineSuit.section)}</caption>
            <thead>
              <tr>
                <th scope="col">{tierLabel}</th>
                <th scope="col" className="num">Fixed fee</th>
              </tr>
            </thead>
            <tbody>
              {fixedTiers.map((tier) => (
                <tr key={tier.min}>
                  <td>
                    {tier.max === null
                      ? `${rupees(tier.min)} and above`
                      : tier.min === 0
                        ? `Up to ${rupees(tier.max)}`
                        : `${rupees(tier.min)} to ${rupees(tier.max)}`}
                  </td>
                  <td className="num fee">{rupees(tier.fee)}</td>
                </tr>
              ))}
            </tbody>
          </AnswerTable>
        )}
      </section>

      <section aria-labelledby="rule">
        <h2 id="rule">The rule in plain words</h2>
        {spec.rule.map((sentence) => <p key={sentence}>{sentence}</p>)}
        <p>
          The rule is in {spec.sectionRef} of the{' '}
          <Link href={`/laws/${COURT_FEE_ACT_SLUG}`}>Karnataka Court Fees and Suits Valuation Act, 1958</Link>.
          {lawLinks.length > 0 && (
            <>
              {' '}Read it in the library:{' '}
              {lawLinks.map((link, i) => (
                <span key={link.href}>
                  {i > 0 && ', '}
                  <Link href={link.href}>{link.label}</Link>
                </span>
              ))}
              .
            </>
          )}
        </p>
        {rows.some((r) => usesLandValueRule(r.section)) && (
          <p>
            For land that pays land revenue,{' '}
            <Link href={sectionPageHref(`${COURT_FEE_ACT_SLUG}/section-7`)!}>section 7(2)</Link>{' '}
            can set the value from the revenue or net profits, not the sale price. House sites and gardens use the market value.
          </p>
        )}
        <p>The slab table used for ad valorem fees is on the <Link href="/court-fee-calculator/chart">Karnataka court fees chart</Link>.</p>
      </section>

      <p className="answer-cta no-print">
        <PresetLink href={model.calculatorHref} className="btn-primary">Open the calculator with these values</PresetLink>
      </p>

      {spec.courtByValue && (
        <section aria-labelledby="court">
          <h2 id="court">Which court to file in</h2>
          <p><strong>Outside Bengaluru city.</strong></p>
          {courtByValueSentences(spec.courtByValue).map((sentence) => <p key={sentence}>{sentence}</p>)}
          <p><strong>In Bengaluru city.</strong> {spec.courtByValue.bengaluruCity}</p>
          {spec.courtByValue.notes.map((note) => <p key={note}>{note}</p>)}
          <p className="answer-updated">Source: {spec.courtByValue.source.label}</p>
          {spec.slug === 'money-recovery-suit' && (
            <p><Link href="/money-recovery-calculator">Add interest and see the court and the time limit for your claim</Link>.</p>
          )}
        </section>
      )}

      {spec.trap && (
        <section aria-labelledby="trap">
          <h2 id="trap">A common trap</h2>
          <div className="answer-trap">
            <p>{spec.trap.text}</p>
            <SourceList sources={spec.trap.sources} />
          </div>
        </section>
      )}

      <section aria-labelledby="limitation">
        <h2 id="limitation">Time limit</h2>
        <p>{spec.limitation.text}</p>
        <ul className="answer-links">
          {spec.limitation.links?.map((link) => <li key={link.href}><PresetLink href={link.href}>{link.label}</PresetLink></li>)}
          <li><Link href="/limitation-calculator">Limitation calculator</Link></li>
          <li><Link href="/limitation-calculator/rules">Limitation rules</Link></li>
          <li><Link href="/laws/limitation-act-1963">Limitation Act, 1963 in the library</Link></li>
        </ul>
      </section>

      <RelatedList heading="Other Karnataka court fee answers" links={related} />

      <CheckedLine tool="court-fee" />
      <div className="mt-8"><Disclaimer /></div>
    </div>
  );
}
