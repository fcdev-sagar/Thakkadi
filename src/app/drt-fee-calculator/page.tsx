import type { Metadata } from 'next';
import ToolFrame from '@/components/tools/ToolFrame';
import DrtFeeClient from '@/components/tools/DrtFeeClient';
import { AnswerTable } from '@/components/answers/AnswerParts';
import { DRT_REFUND_ROWS, DRT_RULE_7_ROWS } from '@/lib/drt/drt-fee';
import { PAGE_META } from '@/lib/seo/page-meta';

const { title, description } = PAGE_META['drt-fee'];
const PATH = '/drt-fee-calculator';

export const metadata: Metadata = { title, description, alternates: { canonical: PATH } };

const SARFAESI_ROWS = [
  { who: 'Borrower, guarantor or mortgagor, debt below Rs 10 lakh', fee: 'Rs 500 for every lakh or part of a lakh', rule: 'Clause 1(a)' },
  { who: 'Borrower, guarantor or mortgagor, debt Rs 10 lakh or more', fee: 'Rs 5,000 plus Rs 250 for every lakh or part of a lakh above Rs 10 lakh. Highest fee Rs 1,00,000.', rule: 'Clause 1(b)' },
  { who: 'Anyone else, debt below Rs 10 lakh', fee: 'Rs 125 for every lakh or part of a lakh', rule: 'Clause 1(c)' },
  { who: 'Anyone else, debt Rs 10 lakh or more', fee: 'Rs 1,250 plus Rs 125 for every lakh or part of a lakh above Rs 10 lakh. Highest fee Rs 50,000.', rule: 'Clause 1(d)' },
  { who: 'Any other application by any person', fee: 'Rs 200', rule: 'Clause 1(e)' },
];

export default function DrtFeeCalculatorPage() {
  return (
    <ToolFrame tool="drt-fee" name="DRT Fee Calculator" path={PATH} description={description} breadcrumb="DRT Fee Calculator" reference={
      <>
        <h2 id="what-is-checked">What was checked, and what was not</h2>
        <p>
          The DRT recovery application fee (row 1 of rule 7) is read from the official rules. Rows 2 to 6 come from the DRT&apos;s own website copy, because the 2003 Gazette was not found.
        </p>
        <p>
          We checked the 2016 amendment and it does not touch rule 7. That the fees are unchanged since 2003 rests on secondary sources only. Changes after 2020 were not confirmed against the Gazette.
        </p>

        <h2 id="rule-7">DRT fees, rule 7(2)</h2>
        <p>
          These are in the Debts Recovery Tribunal (Procedure) Rules, 1993, as shown in the copy on the DRT Chennai website. Secondary sources say G.S.R. 44(E) of 21 January 2003 set this table. The Gazette copy was not found.
          The Act does not apply to a debt below Rs 20 lakh, so row 1(a) no longer arises for a bank&apos;s application.
        </p>
        <AnswerTable label="DRT fees under rule 7(2)">
          <thead>
            <tr>
              <th scope="col">Filing</th>
              <th scope="col">Fee</th>
              <th scope="col">Row</th>
            </tr>
          </thead>
          <tbody>
            {DRT_RULE_7_ROWS.map((row) => (
              <tr key={row.filing}>
                <th scope="row" className="wrap">{row.filing}</th>
                <td className="ask">
                  {row.fee}
                  {row.ownSiteCopy && <span className="cell-note">From the DRT&apos;s own website copy. The 2003 Gazette was not found.</span>}
                </td>
                <td>{row.rule}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>

        <h2 id="drat">Appeal to the DRAT</h2>
        <p>
          The Debts Recovery Appellate Tribunal (DRAT) hears appeals from the DRT. The fee is in rule 8(2) of the DRAT (Procedure) Rules, 1994.
        </p>
        <AnswerTable label="DRAT appeal fee by debt">
          <thead>
            <tr>
              <th scope="col">Amount of debt due</th>
              <th scope="col" className="num">Fee</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Less than Rs 10 lakh</th><td className="num fee">Rs&nbsp;12,000</td></tr>
            <tr><th scope="row">Rs 10 lakh or more, but less than Rs 30 lakh</th><td className="num fee">Rs&nbsp;20,000</td></tr>
            <tr><th scope="row">Rs 30 lakh or more</th><td className="num fee">Rs&nbsp;30,000</td></tr>
          </tbody>
        </AnswerTable>
        <ul>
          <li>File the appeal within 30 days of receiving the order copy. A late appeal can be allowed for sufficient cause (section 20(3)). The period was 45 days before 1 September 2016.</li>
          <li>A person from whom debt is due must deposit 50% of the debt the DRT decided. The DRAT can reduce this, but not below 25% (section 21). A bank or financial institution appellant pays no pre-deposit.</li>
          <li>An appeal against the Recovery Officer goes to the DRT within 30 days of the order copy being issued. Under section 30A, a person from whom debt is due must deposit 50% of the debt the Tribunal decided before the appeal is taken up. A bank or financial institution pays no pre-deposit.</li>
          <li>You have 30 days from service of summons to file a written statement before the DRT (section 19(5)).</li>
        </ul>

        <h2 id="sarfaesi">SARFAESI applications and appeals</h2>
        <p>
          A borrower can challenge a bank&apos;s action under section 17 of the SARFAESI Act. The fee is in rule 13(2) of the Security Interest (Enforcement) Rules, 2002, in force from 2 February 2007. An appeal under section 18 pays the same fees.
          A guarantor, and anyone who mortgaged or pledged property for the loan, counts as a borrower (section 2(1)(f)).
          A lessee or tenant who applies under section 17 pays as &quot;anyone else&quot; (rule 13A).
        </p>
        <AnswerTable label="SARFAESI application and appeal fees">
          <thead>
            <tr>
              <th scope="col">Who files</th>
              <th scope="col">Fee</th>
              <th scope="col">Rule 13(2)</th>
            </tr>
          </thead>
          <tbody>
            {SARFAESI_ROWS.map((row) => (
              <tr key={row.who}>
                <th scope="row" className="wrap">{row.who}</th>
                <td className="ask">{row.fee}</td>
                <td>{row.rule}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>
        <ul>
          <li>File the section 17 application within 45 days of the bank&apos;s measure.</li>
          <li>File the section 18 appeal within 30 days of receiving the DRT order. A borrower deposits 50% of the debt due as claimed by the secured creditor or determined by the DRT, whichever is less, reducible to not less than 25% (section 18(1) provisos). A bank or financial institution appellant pays no pre-deposit.</li>
          <li>The SARFAESI Act does not apply where the financial asset does not exceed Rs 1,00,000, or where the amount due is under 20% of the principal and interest (section 31(h) and (j)). That no later change to rule 13 exists is unconfirmed.</li>
        </ul>

        <h2 id="refunds">Refund of DRT court fees on settlement</h2>
        <p>
          Refunds on settlement of DRT cases are governed by the <strong>Debts Recovery Tribunals (Refund of Court Fee) Rules, 2013</strong>, as amended in May 2026 by <strong>G.S.R. 372(E)</strong>. Under the May 2026 amendment, the applicant may file an <strong>individual application</strong> for refund (a joint application with the defendant/borrower is no longer mandatory). There is no refund while recovery proceedings are pending before the Recovery Officer.
        </p>
        <AnswerTable label="DRT court fee refund rules">
          <thead>
            <tr>
              <th scope="col">When the case is settled</th>
              <th scope="col" className="num">Refund</th>
              <th scope="col">Rule</th>
            </tr>
          </thead>
          <tbody>
            {DRT_REFUND_ROWS.map((row) => (
              <tr key={row.stage}>
                <th scope="row" className="wrap">{row.stage}</th>
                <td className="num fee">{row.percentage}%</td>
                <td className="ask">{row.rule}</td>
              </tr>
            ))}
          </tbody>
        </AnswerTable>

        <h2 id="threshold">Rs 20 lakh minimum</h2>
        <p>
          The DRT Act does not apply to a debt below Rs 20 lakh (S.O. 4312(E), 6 September 2018). Before that the limit was Rs 10 lakh. We found no later notice.
          We found no money limit for appeals to the DRAT.
        </p>
      </>
    }>
      <DrtFeeClient />
    </ToolFrame>
  );
}
