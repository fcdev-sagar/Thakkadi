import Link from 'next/link';
import { AnswerTable } from '@/components/answers/AnswerParts';
import { getSectionsForAct } from '@/data/laws';
import { AD_VALOREM_SLABS } from '@/lib/court-fee/constants/slabs';
import { percent, slabRange } from '@/lib/court-fee/utils/slab-text';
import { rupees } from '@/lib/answers/format';
import { sectionAnchor } from '@/lib/legal-reference/url-builder';
import type { LegalSection } from '@/types/legal-reference';

function ContentsList({ heading, sections }: { readonly heading: string; readonly sections: readonly LegalSection[] }) {
  return (
    <>
      <h3>{heading}</h3>
      <ul className="act-contents">
        {sections.map((section) => (
          <li key={section.id}>
            {/* A plain anchor, so the hash change opens the entry. */}
            <a href={`#${sectionAnchor(section.id)}`}>
              <span className="act-contents-number">{section.number.replace(/^Schedule I, /, '')}</span>
              <span>{section.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The Schedule I fee table and a list of the sections held on the court fees Act page. */
export default function CourtFeesActOverview() {
  const sections = getSectionsForAct('karnataka-court-fees-act-1958');

  return (
    <>
      <section aria-labelledby="fee-table" className="act-overview">
        <h2 id="fee-table">Court fee table: Schedule I, Article 1</h2>
        <p>Find the row for the value of your claim. The fee is worked out as shown in that row.</p>
        <AnswerTable label="Court fee table, Schedule I Article 1">
          <thead>
            <tr>
              <th scope="col">Value of the claim</th>
              <th scope="col">Court fee</th>
            </tr>
          </thead>
          <tbody>
            {AD_VALOREM_SLABS.map((slab) => (
              <tr key={slab.number}>
                <th scope="row">{slabRange(slab)}</th>
                <td>
                  {slab.baseFee > 0 && `${rupees(slab.baseFee)} + `}
                  {slab.threshold === 0
                    ? `${percent(slab.rate)} of the value`
                    : `${percent(slab.rate)} of the amount above ${rupees(slab.threshold)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        <p>
          Some suits use this table on a different value, and some pay a fixed fee. Use the{' '}
          <Link href="/court-fee-calculator">Karnataka court fee calculator</Link> or see the{' '}
          <Link href="/court-fee-calculator/chart">court fees chart</Link>.
        </p>
      </section>

      <section aria-labelledby="contents" className="act-overview">
        <h2 id="contents">Sections on this page</h2>
        <ContentsList heading="Sections" sections={sections.filter((s) => s.sectionType === 'section')} />
        <ContentsList heading="Schedule I" sections={sections.filter((s) => s.sectionType === 'schedule')} />
      </section>
    </>
  );
}
