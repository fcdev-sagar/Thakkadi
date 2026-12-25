import type { LegalSection } from '@/types/legal-reference';

const ACT_ID = 'sc-rules-2013';
const SOURCE_URL = 'https://www.sci.gov.in/supreme-court-rules-2013/';

// Time limits are quoted from the Supreme Court Rules, 2013 (Gazette copy in public/laws/documents),
// checked 2026-12-10 (research/thakkadi-seo/verify/report-verify-2.md).
export const SC_RULES_SECTIONS: readonly LegalSection[] = [
  {
    id: `${ACT_ID}/order-xix`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XIX',
    title: 'Appeals on Certificate by High Court',
    fullText:
      'Rule 1. Where a certificate of the nature referred to in clause (1) of article 132 or clause (1) of article 133 has been given under article 134A of the Constitution or a certificate has been given under article 135 of the Constitution or under any other provision of law the party concerned shall file a petition of appeal in the Court.\n\nRule 2. Subject to the provisions of sections 4, 5 and 12 of the Limitation Act, 1963 (36 of 1963), the petition of appeal shall be presented within sixty days from the date of the grant of the certificate of fitness:\n\nProvided that in computing the said period, the time requisite for obtaining a copy of the certificate and the order granting the said certificate, shall also be excluded.',
    summary:
      'A civil appeal on a High Court certificate is filed within 60 days from the grant of the certificate. Copy time for the certificate is excluded.',
    externalUrl: SOURCE_URL,
  },
  {
    id: `${ACT_ID}/order-xx`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XX',
    title: 'Criminal Appeals',
    fullText:
      'Rule 1. Every criminal appeal in which a certificate of the nature referred to in clause (1) of article 132 or sub-clause (c) of clause (1) of article 134 has been granted under article 134A of the Constitution shall be lodged in the Court within sixty days from the date of the certificate granted by the High Court, and every appeal under article 134(1)(a) and (b) of the Constitution or under any other provision of law within sixty days from the date of the Judgment, final order or sentence appealed from:\n\nProvided that in computing the period, the time requisite for obtaining a copy of the Judgment or order appealed from, and where the appeal is on a certificate, of the certificate, and the order granting the certificate shall be excluded:\n\nProvided further that the Court may, for sufficient cause shown extend the time.',
    summary:
      'A criminal appeal to the Supreme Court is filed within 60 days from the certificate, or from the judgment, final order or sentence in appeals under article 134(1)(a) and (b).',
    externalUrl: SOURCE_URL,
  },
  {
    id: `${ACT_ID}/order-xxi`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XXI',
    title: 'Special Leave Petitions (Civil)',
    fullText:
      'Rule 1. Where certificate of fitness to appeal to the Court was refused in a case by the High Court, a petition for special leave to appeal to the Court shall, subject to the provisions of sections 4, 5, 12 and 14 of the Limitation Act, 1963 (36 of 1963), be lodged in the Court within sixty days from the date of the order of refusal and in any other case within ninety days from the date of the Judgment or Order sought to be appealed from:\n\nProvided that where an application for leave to appeal to the High Court from the Judgment of a single Judge of that Court has been made and refused, in computing the period of limitation in that case under this rule, the period from the making of that application and the rejection thereof shall also be excluded.\n\nExplanation.- For purposes of this rule, the expression \'order of refusal\' means the order refusing to grant the certificate under article 134A of the Constitution being a certificate of the nature referred to in article 132 or article 133 of the Constitution on merits and shall not include an order rejecting the application on the ground of limitation or on the ground that such an application is not maintainable.',
    summary:
      'A civil SLP is filed within 90 days from the judgment or order, or within 60 days from the refusal of a certificate of fitness.',
    externalUrl: SOURCE_URL,
  },
  {
    id: `${ACT_ID}/order-xxii`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XXII',
    title: 'Special Leave Petitions in Criminal Proceedings',
    fullText:
      'Rule 1(1). Where leave to appeal to the Court was refused in a case by the High Court, a petition for special leave to appeal shall, subject to the provisions of sections 4, 5, 12 and 14 of the Limitation Act, 1963 (36 of 1963), be lodged in the Court within sixty days from the date of order of refusal and in any other case not involving sentence of death, within ninety days from the date of Judgment or order sought to be appealed from and in a case involving sentence of death within sixty days from the date of Judgment or order sought to be appealed from:\n\nProvided that where an application for leave to appeal to the High Court from the Judgment of a Single Judge of that Court has been made and refused, in computing the period of limitation in that case under this rule, the period from the making of that application and the rejection thereof shall also be excluded.\n\nExplanation.- For purposes of this rule, the expression \'order of refusal\' means an order refusing to grant the certificate under article 134A of the Constitution, being a certificate of the nature referred to in article 132 or article 134, as the case may be, of the Constitution on merits and shall not include an order rejecting the application on the ground of limitation or on the ground that such an application is not maintainable.',
    summary:
      'A criminal SLP is filed within 90 days from the judgment or order. The period is 60 days in a death-sentence case or after refusal of a certificate.',
    externalUrl: SOURCE_URL,
  },
  {
    id: `${ACT_ID}/order-xlvii`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XLVII',
    title: 'Review',
    fullText:
      'Rule 1. The Court may review its judgment or order, but no application for review will be entertained in a civil proceeding except on the ground mentioned in Order XLVII, rule 1 of the Code, and in a criminal proceeding except on the ground of an error apparent on the face of the record.\n\nThe application for review shall be accompanied by a certificate of the Advocate on Record certifying that it is the first application for review and is based on the grounds admissible under the Rules.\n\nRule 2. An application for review shall be by a petition, and shall be filed within thirty days from the date of the judgment or order sought to be reviewed. It shall set out clearly the grounds for review.\n\nRule 3. Unless otherwise ordered by the Court an application for review shall be disposed of by circulation without any oral arguments, but the petitioner may supplement his petition by additional written arguments. The Court may either dismiss the petition or direct notice to the opposite party. An application for review shall as far as practicable be circulated to the same Judge or Bench of Judges that delivered the judgment or order sought to be reviewed.\n\nRule 4. Where on an application for review the Court reverses or modifies its former decision in the case on the ground of mistake of law or fact, the Court, may, if it thinks fit in the interests of justice to do so, direct the refund to the petitioner of the court-fee paid on the application in whole or in part, as it may think fit.\n\nRule 5. Where an application for review of any judgment and order has been made and disposed of, no further application for review shall be entertained in the same matter.',
    summary:
      'A review petition is filed within 30 days from the judgment or order, and is ordinarily disposed of by circulation.',
    externalUrl: SOURCE_URL,
  },
  {
    id: `${ACT_ID}/order-xlviii`,
    actId: ACT_ID,
    sectionType: 'order',
    number: 'XLVIII',
    title: 'Curative Petition',
    fullText:
      'Rule 1. Curative Petitions shall be governed by Judgment of the Court dated 10th April, 2002 delivered in the case of \'Rupa Ashok Hurrah v. Ashok Hurrah and Ors.\' in Writ Petition (C) No. 509 of 1997.\n\nRule 2. (1) The petitioner, in the curative petition, shall aver specifically that the grounds mentioned therein had been taken in the Review Petition and that it was dismissed by circulation.\n\n(2) A Curative Petition shall be accompanied by a certificate of the Senior Advocate that the petition meets the requirements delineated in the above case.\n\n(3) A curative petition shall be accompanied by a certificate of the Advocate on Record to the effect that it is the first curative petition in the impugned matter.\n\nRule 3. The Curative Petition shall be filed within reasonable time from the date of Judgment or Order passed in the Review Petition.\n\nRule 4. (1) The curative petition shall be first circulated to a Bench of the three senior-most judges and the judges who passed the judgment complained of, if available.\n\n(2) Unless otherwise ordered by the Court, a curative petition shall be disposed of by circulation without any oral arguments but the petitioner may supplement his petition by additional written arguments.\n\n(3) If the Bench before which a curative petition was circulated concludes by a majority that the matter needs hearing then it shall be listed before the same Bench, as far as possible.\n\n(4) If the Court, at any stage, comes to the conclusion that the petition is without any merit and vexatious, it may impose exemplary costs on the petitioner.',
    summary:
      'A curative petition has no fixed period. It is filed within reasonable time from the order passed in the review petition.',
    externalUrl: SOURCE_URL,
  },
] as const;
