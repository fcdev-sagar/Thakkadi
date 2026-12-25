import PresetLink from './PresetLink';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import JsonLd from '@/components/seo/JsonLd';
import { buildArticleSchema } from '@/lib/seo/article-json-ld';
import { getLimitationAnswer } from '@/data/answers/limitation-answers';
import type { LimitationAnswerModel } from '@/lib/answers/limitation-model';
import { formatDate } from '@/lib/answers/format';
import { hasSectionFour } from '@/lib/limitation/filing/deadline';
import { AnswerTable, CheckedLine, RelatedList, SourceList } from './AnswerParts';

export default function LimitationAnswerPage({ model }: { readonly model: LimitationAnswerModel }) {
  const { spec, rows, checkedOn } = model;
  const path = `/limitation-calculator/${spec.slug}`;
  const anyMoves = rows.some((row) => row.result.deadlines.some(hasSectionFour));
  const related = [
    ...spec.related
      .map((slug) => getLimitationAnswer(slug))
      .filter((a): a is NonNullable<typeof a> => a !== undefined)
      .map((a) => ({ href: `/limitation-calculator/${a.slug}`, label: a.metaTitle })),
    { href: '/limitation-calculator', label: 'Limitation calculator' },
    ...spec.otherLinks,
  ];

  return (
    <div className="content-page reading-page answer-page">
      <JsonLd data={buildArticleSchema({ headline: spec.h1, description: spec.metaDescription, path, dateModified: checkedOn })} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Limitation Calculator', href: '/limitation-calculator' },
          { label: spec.breadcrumb },
        ]}
      />

      <header>
        <p className="answer-eyebrow">Limitation</p>
        <h1>{spec.h1}</h1>
        <div className="answer-box">
          <p>{spec.answer[0]}</p>
          <p>
            {spec.answer[1]} Checked on <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.
          </p>
        </div>
      </header>

      <section aria-labelledby="examples">
        <h2 id="examples">Worked examples</h2>
        {rows.map((row) => (
          <AnswerTable key={row.label} label={`Worked example: ${row.label}`}>
            <caption>{row.label}</caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">Time allowed</th>
                <th scope="col">Last day</th>
              </tr>
            </thead>
            <tbody>
              {row.result.deadlines.map((d) => (
                <tr key={d.id}>
                  <th scope="row">
                    {d.title}
                    <span className="cell-note">{d.basis}</span>
                  </th>
                  <td>{d.period}</td>
                  <td>
                    {d.lastDate ? formatDate(d.lastDate) : null}
                    {d.assumed && <span className="cell-note">Assumed</span>}
                    {d.nextWorkingDate && <span className="cell-note">Court closed: section 4 allows {formatDate(d.nextWorkingDate)}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </AnswerTable>
        ))}
        <ul className="answer-notes">
          <li>
            {anyMoves
              ? 'Dates show the day the period ends. Where a court filing ends on a Sunday or one of the three national holidays, the next working day allowed by section 4 of the Limitation Act is shown under the date. Other dates are not moved. Check your court\'s calendar for other holidays.'
              : 'Dates show the day the period ends. This time is set by the procedure law, not the Limitation Act, so a date is not moved for a court holiday. File on or before the date shown.'}
          </li>
        </ul>
      </section>

      <section aria-labelledby="rule">
        <h2 id="rule">The rule in plain words</h2>
        {spec.rule.map((sentence) => <p key={sentence}>{sentence}</p>)}
        <p>The rule is in {spec.sectionRef}.</p>
        <SourceList sources={spec.sources} />
      </section>

      <p className="answer-cta no-print">
        <PresetLink href={model.calculatorHref} className="btn-primary">Work out your own dates</PresetLink>
      </p>

      <section aria-labelledby="trap">
        <h2 id="trap">A common trap</h2>
        <div className="answer-trap">
          <p>{spec.trap.text}</p>
          <SourceList sources={spec.trap.sources} />
        </div>
      </section>

      <RelatedList heading="Other limitation answers" links={related} />

      <CheckedLine tool="limitation" />
      <div className="mt-8"><Disclaimer /></div>
    </div>
  );
}
