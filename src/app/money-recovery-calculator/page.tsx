import type { Metadata } from 'next';
import Link from 'next/link';
import ToolFrame from '@/components/tools/ToolFrame';
import MoneyRecoveryClient from '@/components/tools/MoneyRecoveryClient';
import { AnswerTable } from '@/components/answers/AnswerParts';
import { MONEY_TIME_LIMITS } from '@/lib/money-recovery/money-recovery';
import { COMMERCIAL_MINIMUM, JUNIOR_JUDGE_LIMIT, SMALL_CAUSES_LIMIT_BENGALURU, SMALL_CAUSES_LIMIT_ELSEWHERE } from '@/data/karnataka-courts';
import { PAGE_META } from '@/lib/seo/page-meta';
import { rs } from '@/lib/tools/format';

const { title, description } = PAGE_META['money-recovery'];
const PATH = '/money-recovery-calculator';

export const metadata: Metadata = { title, description, alternates: { canonical: PATH } };

export default function MoneyRecoveryCalculatorPage() {
  return (
    <ToolFrame tool="money-recovery" name="Money Recovery Calculator" path={PATH} description={description} breadcrumb="Money Recovery Calculator" reference={
      <>
        <h2 id="court">Which court hears a money recovery suit in Karnataka</h2>
        <p>The court depends on the value of the suit. Here is the rule as we read it.</p>
        <ul>
          <li>Court of Small Causes: up to {rs(SMALL_CAUSES_LIMIT_BENGALURU)} in Bengaluru city and up to {rs(SMALL_CAUSES_LIMIT_ELSEWHERE)} elsewhere. It hears only the kinds of suit its Act does not except, and it is the only court for them.</li>
          <li>Civil Judge (Junior Division): up to {rs(JUNIOR_JUDGE_LIMIT)}. This limit applies from 19 June 2024. It was Rs 5,00,000 before.</li>
          <li>Senior Civil Judge: above {rs(JUNIOR_JUDGE_LIMIT)}.</li>
          <li>City Civil Court, Bengaluru: civil suits of any value in Bengaluru city. The exceptions are suits for the Small Causes Court or the High Court.</li>
          <li>Commercial Court: a commercial dispute of {rs(COMMERCIAL_MINIMUM)} or more. We found no higher value set by Karnataka, but this is unconfirmed. Unless you need urgent interim relief, section 12A of the Commercial Courts Act requires mediation before you file.</li>
        </ul>
        <p>
          We have not read the Gazette copy of Karnataka Act 33 of 2024, which raised the Rs 15,00,000 limit. We relied on a High Court judgment that quotes it. We have not confirmed whether these limits changed after the dates above.
        </p>
        <p>
          This tool decides the court by value only. Where the other side lives or the cause arose also matters, so check that with your advocate.
        </p>

        <h2 id="time-limit">Time limit for a money claim</h2>
        <p>
          The Limitation Act, 1963 gives 3 years for most money claims. Time starts on a different day for each kind of claim.
        </p>
        <AnswerTable label="Time limits for money claims">
          <thead>
            <tr>
              <th scope="col">Claim</th>
              <th scope="col">Article</th>
              <th scope="col">Time</th>
              <th scope="col">Time starts</th>
            </tr>
          </thead>
          <tbody>
            {MONEY_TIME_LIMITS.map((row) => (
              <tr key={row.article}>
                <th scope="row" className="wrap">{row.claim}</th>
                <td>{row.article}</td>
                <td>{row.time}</td>
                <td className="ask">{row.starts}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        <ul>
          <li>A late suit is dismissed even if the other side does not object (section 3). The court cannot excuse delay in a suit (section 5).</li>
          <li>A written acknowledgment of the debt, signed before time runs out, starts a fresh period (section 18). So does a part payment made before then, if the payer writes or signs an acknowledgment of it (section 19).</li>
        </ul>
        <p>
          Use the <Link href="/limitation-calculator">limitation calculator</Link> and read the <Link href="/laws/limitation-act-1963">Limitation Act, 1963</Link> in the library.
        </p>

        <h2 id="interest">About the interest</h2>
        <p>
          The court decides what interest you get. Section 34 of the <Link href="/laws/cpc-1908">Code of Civil Procedure</Link> covers interest on the money decreed, from the date of the suit and after the decree.
          This tool only adds up the simple interest that you say you will claim.
        </p>
        <p>
          The fee is the Karnataka money suit fee. See the <Link href="/court-fee-calculator/money-recovery-suit">court fee for a money recovery suit</Link> and the <Link href="/court-fee-calculator/chart">court fees chart</Link>.
        </p>
      </>
    }>
      <MoneyRecoveryClient />
    </ToolFrame>
  );
}
