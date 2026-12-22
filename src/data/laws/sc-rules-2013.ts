import type { LegalSection } from '@/types/legal-reference';

const ACT_ID = 'sc-rules-2013';
const SOURCE_URL = 'https://www.sci.gov.in/supreme-court-rules';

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
      'Rule 1. Where a certificate of the nature referred to in article 132(1) or article 133(1) has been given under article 134A of the Constitution, or a certificate has been given under any other provision of law, the party concerned shall file a petition of appeal in the Court.\n\nRule 2. Subject to the provisions of sections 4, 5 and 12 of the Limitation Act, 1963, the petition of appeal shall be presented within sixty days from the date of the grant of the certificate of fitness.\n\nProviso: In computing the said period, the time requisite for obtaining a copy of the certificate and the order granting the said certificate shall also be excluded.',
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
      'Rule 1. Every criminal appeal in which a certificate of the nature referred to in article 132(1) or article 134(1)(c) has been granted under article 134A of the Constitution shall be lodged in the Court within sixty days from the date of the certificate granted by the High Court. Every appeal under article 134(1)(a) and (b) of the Constitution, or under any other provision of law, shall be lodged within sixty days from the date of the judgment, final order or sentence appealed from.\n\nProviso: In computing the period, the time requisite for obtaining a copy of the judgment or order appealed from, and where the appeal is on a certificate, of the certificate and the order granting the certificate, shall be excluded.\n\nFurther proviso: The Court may, for sufficient cause shown, extend the time.',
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
      'Rule 1. Where a certificate of fitness to appeal to the Court was refused in a case by the High Court, a petition for special leave to appeal to the Court shall, subject to the provisions of sections 4, 5, 12 and 14 of the Limitation Act, 1963, be lodged in the Court within sixty days from the date of the order of refusal, and in any other case within ninety days from the date of the judgment or order sought to be appealed from.\n\nProviso: Where an application for leave to appeal to the High Court from the judgment of a single Judge has been made and refused, the period from the making of that application to its rejection shall also be excluded.',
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
      'Rule 1(1). Where leave to appeal to the Court was refused in a case by the High Court, a petition for special leave to appeal shall, subject to the provisions of sections 4, 5, 12 and 14 of the Limitation Act, 1963, be lodged in the Court within sixty days from the date of the order of refusal. In any other case not involving a sentence of death, it shall be lodged within ninety days from the date of the judgment or order sought to be appealed from, and in a case involving a sentence of death within sixty days from the date of the judgment or order sought to be appealed from.\n\nProviso: Where an application for leave to appeal to the High Court from the judgment of a single Judge has been made and refused, the period from the making of that application to its rejection shall also be excluded.',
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
      'Rule 1. The Court may review its judgment or order, but no application for review will be entertained in a civil proceeding except on the ground mentioned in Order XLVII, rule 1 of the Code, and in a criminal proceeding except on the ground of an error apparent on the face of the record. The application for review shall be accompanied by a certificate of the Advocate on Record certifying that it is the first application for review and is based on the grounds admissible under the Rules.\n\nRule 2. An application for review shall be by a petition, and shall be filed within thirty days from the date of the judgment or order sought to be reviewed. It shall set out clearly the grounds for review.\n\nRule 3. Unless otherwise ordered by the Court, an application for review shall be disposed of by circulation without any oral arguments. As far as practicable it shall be circulated to the same Judge or Bench that delivered the judgment or order sought to be reviewed.\n\nRule 5. Where an application for review has been made and disposed of, no further application for review shall be entertained in the same matter.',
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
      'Rule 1. Curative petitions shall be governed by the judgment of the Court dated 10 April 2002 in Rupa Ashok Hurra v. Ashok Hurra, Writ Petition (C) No. 509 of 1997.\n\nRule 2. (1) The petitioner shall aver specifically that the grounds mentioned in the curative petition had been taken in the review petition and that it was dismissed by circulation. (2) The petition shall be accompanied by a certificate of a Senior Advocate that it meets the requirements laid down in that case. (3) It shall be accompanied by a certificate of the Advocate on Record that it is the first curative petition in the impugned matter.\n\nRule 3. The curative petition shall be filed within reasonable time from the date of the judgment or order passed in the review petition.\n\nRule 4. (1) The curative petition shall first be circulated to a Bench of the three senior-most judges and the judges who passed the judgment complained of, if available. (2) Unless otherwise ordered, it shall be disposed of by circulation without oral arguments. (3) If the Bench by majority concludes that the matter needs hearing, it shall be listed before the same Bench, as far as possible. (4) If the Court finds the petition without merit and vexatious, it may impose exemplary costs.',
    summary:
      'A curative petition has no fixed period. It is filed within reasonable time from the order passed in the review petition.',
    externalUrl: SOURCE_URL,
  },
] as const;
