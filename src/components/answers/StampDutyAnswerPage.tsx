import Link from 'next/link';
import PresetLink from './PresetLink';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import JsonLd from '@/components/seo/JsonLd';
import { buildArticleSchema } from '@/lib/seo/article-json-ld';
import type { StampAnswerModel } from '@/lib/answers/stamp-duty-model';
import { getStampDutyAnswer } from '@/data/answers/stamp-duty-answers';
import { formatDate, rupees } from '@/lib/answers/format';
import { AnswerTable, CheckedLine, RelatedList, SourceList, capitalise } from './AnswerParts';

export default function StampDutyAnswerPage({ model }: { readonly model: StampAnswerModel }) {
  const { spec, rows, headline } = model;
  const path = `/stamp-duty-calculator/${spec.slug}`;
  const related = spec.related
    .map((slug) => getStampDutyAnswer(slug))
    .filter((a): a is NonNullable<typeof a> => a !== undefined)
    .map((a) => ({ href: `/stamp-duty-calculator/${a.slug}`, label: a.metaTitle }));

  return (
    <div className="content-page reference-page answer-page">
      <JsonLd data={buildArticleSchema({ headline: spec.h1, description: spec.metaDescription, path, dateModified: model.checkedOn })} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Stamp Duty Calculator', href: '/stamp-duty-calculator' },
          { label: capitalise(spec.metaTitle.replace(/^Stamp Duty on (a |an )?/i, '').replace(/ in Karnataka$/, '')) },
        ]}
      />

      <header>
        <p className="answer-eyebrow">Karnataka stamp duty</p>
        <h1>{spec.h1}</h1>
        <div className="answer-box">
          <p>
            {capitalise(spec.caseName)} ({headline.valueLines.join(', ')}): stamp duty is{' '}
            <span className="answer-fee">{rupees(headline.stampDuty)}</span>. The total payable is{' '}
            <span className="answer-fee">{rupees(headline.total)}</span>
            {headline.totalNote ? `, ${headline.totalNote}` : ''}.
          </p>
          <p>
            This is under {spec.sectionRef} of the Karnataka Stamp Act, 1957. Registration fee: {headline.registrationFee}.
            Checked on <time dateTime={model.checkedOn}>{formatDate(model.checkedOn)}</time>.
          </p>
        </div>
      </header>

      <section aria-labelledby="examples">
        <h2 id="examples">Worked examples</h2>
        <AnswerTable label={`Worked examples: ${spec.h1}`} wide>
          <thead>
            <tr>
              <th scope="col">Case</th>
              <th scope="col" className="num">Value or term</th>
              <th scope="col" className="num">Stamp duty</th>
              <th scope="col" className="num">Cess</th>
              <th scope="col" className="num">Surcharge</th>
              <th scope="col" className="num">Registration fee</th>
              <th scope="col" className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={`${row.instrumentId}-${i}`} className={row === headline ? 'is-headline' : undefined}>
                <th scope="row">
                  {row.label}
                  <span className="cell-note">{row.section}</span>
                </th>
                <td className="num">
                  {row.valueLines.map((line) => <span key={line} style={{ display: 'block' }}>{line}</span>)}
                </td>
                <td className="num">{rupees(row.stampDuty)}</td>
                <td className={row.cess.startsWith('Ask') ? 'ask' : 'num'}>{row.cess}</td>
                <td className={row.surcharge.startsWith('Ask') ? 'ask' : 'num'}>{row.surcharge}</td>
                <td className={row.registrationFee.startsWith('Ask') ? 'ask' : 'num'}>{row.registrationFee}</td>
                <td className="num fee">
                  {rupees(row.total)}
                  {row.totalNote && <span className="cell-note">{row.totalNote}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        {model.notes.length > 0 && (
          <ul className="answer-notes">
            {model.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        )}
      </section>

      <section aria-labelledby="rule">
        <h2 id="rule">The rule in plain words</h2>
        {spec.rule.map((sentence) => <p key={sentence}>{sentence}</p>)}
        <p>
          The rule is in {spec.sectionRef} of the{' '}
          <Link href="/laws/karnataka-stamp-act-1957">Karnataka Stamp Act, 1957</Link>.
          The registration fee is under the <Link href="/laws/registration-act-1908">Registration Act, 1908</Link>{' '}
          and a notification of the Stamps and Registration Department.
        </p>
      </section>

      <p className="answer-cta no-print">
        <PresetLink href={model.calculatorHref} className="btn-primary">Open the calculator with these values</PresetLink>
      </p>

      {spec.trap && (
        <section aria-labelledby="trap">
          <h2 id="trap">A common trap</h2>
          <div className="answer-trap">
            <p>{spec.trap.text}</p>
            <SourceList sources={spec.trap.sources} />
          </div>
        </section>
      )}

      <RelatedList heading="Other Karnataka stamp duty answers" links={related} />

      <CheckedLine tool="stamp-duty" />
      <div className="mt-8"><Disclaimer /></div>
    </div>
  );
}
