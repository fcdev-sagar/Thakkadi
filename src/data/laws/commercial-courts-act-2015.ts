import type { LegalSection } from '@/types/legal-reference';

const ACT_ID = 'commercial-courts-act-2015';

export const COMMERCIAL_COURTS_SECTIONS: readonly LegalSection[] = [
  {
    id: `${ACT_ID}/section-13`,
    actId: ACT_ID,
    sectionType: 'section',
    number: '13',
    title: 'Appeals from decrees of Commercial Courts and Commercial Divisions',
    fullText:
      '(1) Any person aggrieved by the judgment or order of a Commercial Court below the level of a District Judge may appeal to the Commercial Appellate Court within a period of sixty days from the date of judgment or order.\n\n(1A) Any person aggrieved by the judgment or order of a Commercial Court at the level of District Judge exercising original civil jurisdiction or, as the case may be, Commercial Division of a High Court may appeal to the Commercial Appellate Division of that High Court within a period of sixty days from the date of the judgment or order:\n\nProvided that an appeal shall lie from such orders passed by a Commercial Division or a Commercial Court that are specifically enumerated under Order XLIII of the Code of Civil Procedure, 1908 (5 of 1908) as amended by this Act and section 37 of the Arbitration and Conciliation Act, 1996 (26 of 1996).\n\n(2) Notwithstanding anything contained in any other law for the time being in force or Letters Patent of a High Court, no appeal shall lie from any order or decree of a Commercial Division or Commercial Court otherwise than in accordance with the provisions of this Act.\n\n[Sub-sections (1) and (1A) substituted by Act 28 of 2018, s. 12 (w.e.f. 3-5-2018).]',
    summary:
      'An appeal is filed within 60 days. From a Commercial Court below the level of a District Judge it goes to the Commercial Appellate Court. From a Commercial Court at District Judge level, or a Commercial Division, it goes to the Commercial Appellate Division of the High Court. The proviso covers appeals from orders: those listed in Order XLIII CPC and section 37 of the Arbitration Act.',
    externalUrl: 'https://indiankanoon.org/doc/44411053/',
  },
] as const;
