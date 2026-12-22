import type { Metadata } from 'next';
import Link from 'next/link';
import ToolFrame from '@/components/tools/ToolFrame';
import ConsumerFeeClient from '@/components/tools/ConsumerFeeClient';
import { AnswerTable } from '@/components/answers/AnswerParts';
import { CONSUMER_FEE_BANDS, CONSUMER_TIME_LIMITS, CRORE, LAKH, DISTRICT_LIMIT, STATE_LIMIT, consumerForum, type FeeBand } from '@/lib/consumer/consumer-fee';
import { PAGE_META } from '@/lib/seo/page-meta';
import { rs } from '@/lib/tools/format';

const { title, description } = PAGE_META['consumer-fee'];
const PATH = '/consumer-court-fee-calculator';

export const metadata: Metadata = { title, description, alternates: { canonical: PATH } };

function bandRange(band: FeeBand, index: number): string {
  const from = index === 0 ? null : CONSUMER_FEE_BANDS[index - 1].upTo;
  if (from === null) return `Up to ${rs(band.upTo as number)}`;
  return band.upTo === null ? `Above ${rs(from)}` : `Above ${rs(from)}, up to ${rs(band.upTo)}`;
}

export default function ConsumerCourtFeeCalculatorPage() {
  return (
    <ToolFrame tool="consumer-fee" name="Consumer Court Fee Calculator" path={PATH} description={description} breadcrumb="Consumer Court Fee Calculator" reference={
      <>
        <h2 id="fee-table">Consumer court fee table</h2>
        <p>
          This is rule 7(2) of the Consumer Protection (Consumer Disputes Redressal Commissions) Rules, 2020, as replaced by G.S.R. 606(E) on 17 August 2023. The amounts are the same as in 2020.
        </p>
        <AnswerTable label="Consumer commission fee by value paid">
          <thead>
            <tr>
              <th scope="col">Value paid for the goods or service</th>
              <th scope="col" className="num">Fee</th>
              <th scope="col">Commission</th>
            </tr>
          </thead>
          <tbody>
            {CONSUMER_FEE_BANDS.map((band, i) => (
              <tr key={band.fee}>
                <th scope="row">{bandRange(band, i)}</th>
                <td className="num fee">{band.fee === 0 ? 'Nil' : rs(band.fee)}</td>
                <td>{consumerForum(band.upTo ?? 10 * CRORE + 1)}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>

        <h2 id="commission">Which commission hears your complaint</h2>
        <p>
          The Consumer Protection (Jurisdiction of the District Commission, the State Commission and the National Commission) Rules, 2021 set the limits. They are G.S.R. 912(E), in force from 30 December 2021.
        </p>
        <ul>
          <li>The District Commission hears a value up to {rs(DISTRICT_LIMIT)}.</li>
          <li>The State Commission hears a value above {rs(DISTRICT_LIMIT)} and up to {rs(STATE_LIMIT)}.</li>
          <li>The National Commission hears a value above {rs(STATE_LIMIT)}.</li>
        </ul>
        <p>
          A complaint about an unfair contract is different. The State Commission hears it up to {rs(10 * CRORE)}, and the National Commission above that (sections 47(1)(a)(ii) and 58(1)(a)(ii)). The 2021 rules do not change this.
        </p>
        <p>
          The value is what you paid for the goods or service. It is not the compensation you claim.
        </p>

        <h2 id="where">Where you can file</h2>
        <p>
          Both the District Commission (<strong>section 34(2)(d)</strong>) and the State Commission (<strong>section 47(4)(d)</strong>) let you file a complaint where the complainant resides or personally works for gain, in addition to where the opposite party resides or carries on business or where the cause of action wholly or partly arose. The National Commission (<strong>section 58</strong>) exercises all-India territorial jurisdiction.
        </p>

        <h2 id="appeals">Appeals and pre-deposit</h2>
        <p>
          A consumer appealing the dismissal of a complaint (or seeking enhancement where no payment order was passed against them) pays <strong>no pre-deposit</strong>. The Act and the 2020 Rules prescribe no appeal fee. The mandatory 50% pre-deposit under sections 41, 51 and 67 applies only to a party who has been ordered to pay an amount by the lower commission.
        </p>

        <h2 id="time-limits">Time limits</h2>
        <p>These come from the Consumer Protection Act, 2019 and the Consumer Commission Procedure Regulations, 2020.</p>
        <AnswerTable label="Consumer commission time limits">
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">Time</th>
              <th scope="col">Where it is</th>
            </tr>
          </thead>
          <tbody>
            {CONSUMER_TIME_LIMITS.map((row) => (
              <tr key={row.step}>
                <th scope="row" className="wrap">{row.step}</th>
                <td className="ask">{row.period}</td>
                <td className="ask">{row.source}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>

        <h2 id="online">File online on e-Jagriti</h2>
        <p>
          Consumer complaints are filed online on <a href="https://e-jagriti.gov.in" target="_blank" rel="noopener noreferrer">e-Jagriti</a>. It replaced e-Daakhil from 1 January 2025. It covers the National Commission and every State and Union Territory.
        </p>
        <p>
          You register with a one-time password, file from anywhere, pay the fee online or offline, and follow the case. We did not check the screen-by-screen steps, so follow what the portal shows.
        </p>
        <p>
          Read the Act in the library: <Link href="/laws/consumer-protection-act-2019">Consumer Protection Act, 2019</Link>.
        </p>
        <p>The values above are in lakh and crore. One lakh is {rs(LAKH)}. One crore is {rs(CRORE)}.</p>
      </>
    }>
      <ConsumerFeeClient />
    </ToolFrame>
  );
}
