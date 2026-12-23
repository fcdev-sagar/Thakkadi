import { getDocumentsForAct } from '@/data/laws';
import { VERIFICATION } from '@/data/verification';

/** What the Act is, in the words people search, with the PDF near the top. */
export default function CourtFeesActIntro() {
  const pdf = getDocumentsForAct('karnataka-court-fees-act-1958')[0];
  const [official] = VERIFICATION['court-fee'].sources;

  return (
    <div className="act-intro">
      <p>
        The Karnataka Court Fee and Suit Valuation Act is the state law on how much court fee is paid on a suit,
        appeal or petition in Karnataka, and how a suit is valued for that fee. It is Karnataka Act 16 of 1958.
        Schedule I has the fee table, and sections 21 to 47 set how each kind of suit is valued.
      </p>
      <p>
        <a href={pdf.provenance.filePath} download className="rules-link act-pdf-link">Download the Act (PDF)</a>
      </p>
      <p className="act-intro-note">
        This PDF is the 2015 print, from before the 2020 change to refunds on settlement. For the text with that change,
        read the{' '}
        <a href={official.url} target="_blank" rel="noopener noreferrer">Karnataka Law Department copy</a>.
      </p>
      <p className="act-intro-jump">
        <a href="#fee-table">Fee table</a>
        <a href="#contents">Sections on this page</a>
      </p>
    </div>
  );
}
