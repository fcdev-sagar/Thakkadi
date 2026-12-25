import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import Disclaimer from '@/components/shared/Disclaimer';
import JsonLd from '@/components/seo/JsonLd';
import PrintButton from '@/components/ui/PrintButton';
import { AnswerTable, CheckedLine } from '@/components/answers/AnswerParts';
import { AD_VALOREM_SLABS } from '@/lib/court-fee/constants/slabs';
import { percent, slabRange } from '@/lib/court-fee/utils/slab-text';
import { SUIT_TYPES } from '@/lib/court-fee/constants/suit-categories';
import { computeAdValoremFee } from '@/lib/court-fee/fee-engine/ad-valorem';
import { buildArticleSchema } from '@/lib/seo/article-json-ld';
import { checkedOn, formatDate, rupees } from '@/lib/answers/format';
import '@/styles/answers.css';

const TITLE = 'Karnataka Court Fees Chart: Slab Table and Fixed Fees';
const DESCRIPTION =
  'The full Karnataka court fee table: all 16 ad valorem slabs under Schedule I, Article 1, and the fixed fees. Printable on A4.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/court-fee-calculator/chart' },
  openGraph: { type: 'article', title: TITLE, description: DESCRIPTION, url: '/court-fee-calculator/chart' },
};

const COMMON_VALUES = [10_000, 50_000, 1_00_000, 5_00_000, 10_00_000, 25_00_000, 50_00_000, 1_00_00_000, 5_00_00_000];

const FIXED_SUITS = SUIT_TYPES.filter((s) => s.feeMethod === 'fixed' || s.feeMethod === 'fixed_tiered' || s.feeMethod === 'fixed_plus_ad_valorem');

function fixedFeeText(suit: (typeof FIXED_SUITS)[number]): string[] {
  if (suit.feeMethod === 'fixed') return [rupees(suit.fixedAmount ?? 0)];
  if (suit.feeMethod === 'fixed_plus_ad_valorem') return [rupees(suit.fixedAmount ?? 0), 'plus the slab fee on any damages claimed'];
  return (suit.fixedTiers ?? []).map((tier) =>
    tier.max === null
      ? `${rupees(tier.min)} and above: ${rupees(tier.fee)}`
      : tier.min === 0
        ? `Up to ${rupees(tier.max)}: ${rupees(tier.fee)}`
        : `${rupees(tier.min)} to ${rupees(tier.max)}: ${rupees(tier.fee)}`);
}

export default function CourtFeeChartPage() {
  const date = checkedOn('court-fee');
  return (
    <div className="content-page reference-page answer-page">
      <JsonLd data={buildArticleSchema({ headline: TITLE, description: DESCRIPTION, path: '/court-fee-calculator/chart', dateModified: date })} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Court Fee Calculator', href: '/court-fee-calculator' },
          { label: 'Court fees chart' },
        ]}
      />

      <header>
        <p className="answer-eyebrow">Karnataka court fees</p>
        <h1>Karnataka court fees chart</h1>
        <div className="answer-box">
          <p>
            For a money claim, find your amount in the table below. The fee is the base fee of that row plus the row rate on the amount above its threshold.
          </p>
          <p>
            This is Schedule I, Article 1 of the{' '}
            <Link href="/laws/karnataka-court-fees-act-1958">Karnataka Court Fees and Suits Valuation Act, 1958</Link>.
            Checked on <time dateTime={date}>{formatDate(date)}</time>.
          </p>
        </div>
        <p className="chart-actions no-print" style={{ marginTop: 16 }}>
          <PrintButton />
          <Link href="/court-fee-calculator">Open the court fee calculator</Link>
        </p>
      </header>

      <section aria-labelledby="slabs">
        <h2 id="slabs">Ad valorem slab table</h2>
        <p>Ad valorem means a fee worked out on the value of the claim. Fee = base fee + rate on the amount above the threshold.</p>
        <AnswerTable label="Ad valorem slab table, Schedule I Article 1">
          <thead>
            <tr>
              <th scope="col">Row</th>
              <th scope="col">Value of the claim</th>
              <th scope="col" className="num">Base fee</th>
              <th scope="col" className="num">Rate</th>
              <th scope="col" className="num">On the amount above</th>
              <th scope="col" className="num">Fee at the top of the row</th>
            </tr>
          </thead>
          <tbody>
            {AD_VALOREM_SLABS.map((slab) => (
              <tr key={slab.number}>
                <th scope="row">{slab.label}</th>
                <td>{slabRange(slab)}</td>
                <td className="num">{rupees(slab.baseFee)}</td>
                <td className="num">{percent(slab.rate)}</td>
                <td className="num">{rupees(slab.threshold)}</td>
                <td className="num">{slab.max === null ? 'No top' : rupees(computeAdValoremFee(slab.max).fee)}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
      </section>

      <section aria-labelledby="common">
        <h2 id="common">Fee at common values</h2>
        <AnswerTable label="Fee at common values">
          <thead>
            <tr>
              <th scope="col" className="num">Value of the claim</th>
              <th scope="col" className="num">Court fee</th>
            </tr>
          </thead>
          <tbody>
            {COMMON_VALUES.map((value) => (
              <tr key={value}>
                <td className="num">{rupees(value)}</td>
                <td className="num fee">{rupees(computeAdValoremFee(value).fee)}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
      </section>

      <section aria-labelledby="fixed">
        <h2 id="fixed">Fixed fees</h2>
        <p>These suits pay a fixed fee. Some fixed fees depend on the value.</p>
        <AnswerTable label="Fixed fees by suit type">
          <thead>
            <tr>
              <th scope="col">Suit or proceeding</th>
              <th scope="col">Section</th>
              <th scope="col" className="num">Fixed fee</th>
            </tr>
          </thead>
          <tbody>
            {FIXED_SUITS.map((suit) => (
              <tr key={suit.id}>
                <th scope="row">
                  {suit.label}
                  {suit.id === 'adoption' && (
                    <span className="cell-note">Rs. 25 is only for a Civil Judge (formerly Junior Division) court. Other courts, including Bengaluru City Civil Court and Family Courts, charge at least Rs. 100.</span>
                  )}
                </th>
                <td>{suit.section}</td>
                <td className="num">
                  {fixedFeeText(suit).map((line) => <span key={line} style={{ display: 'block' }}>{line}</span>)}
                </td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        <p>
          Other proceedings use the slab table on a different value, or a fraction of it.
          See the <Link href="/court-fee-calculator/rules">full list of rules</Link>, or read the{' '}
          <Link href="/blog/karnataka-court-fees-explained">worked examples guide</Link>.
        </p>
      </section>

      <CheckedLine tool="court-fee" />
      <div className="mt-8"><Disclaimer /></div>
    </div>
  );
}
