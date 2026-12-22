import type { LegalSection } from '@/types/legal-reference';

const ACT_ID = 'limitation-act-1963';

export const LIMITATION_ACT_SECTIONS: readonly LegalSection[] = [
  {
    id: `${ACT_ID}/article-115`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '115',
    title: 'Appeals under the Code of Criminal Procedure from a sentence of death or any other sentence or order',
    fullText:
      'Description of appeal: Under the Code of Criminal Procedure, 1898 (5 of 1898)—\n' +
      '(a) from a sentence of death passed by a court of session or by a High Court in the exercise of its original criminal jurisdiction.\n' +
      'Period of limitation: Thirty days.\n' +
      'Time from which period begins to run: The date of the sentence.\n\n' +
      '(b) from any other sentence or any order not being an order of acquittal—\n' +
      '(i) to the High Court\n' +
      'Period of limitation: Sixty days.\n' +
      'Time from which period begins to run: The date of the sentence or order.\n\n' +
      '(ii) to any other court\n' +
      'Period of limitation: Thirty days.\n' +
      'Time from which period begins to run: The date of the sentence or order.',
    summary:
      'Prescribes 30 days for an appeal from a sentence of death (clause (a)), 60 days for a criminal appeal from any other sentence or non-acquittal order to the High Court (clause (b)(i)), and 30 days to any other court such as the Court of Session (clause (b)(ii)). References to the Code of Criminal Procedure, 1898 are construed as references to the CrPC, 1973 / BNSS, 2023.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-116`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '116',
    title: 'Appeal under the Code of Civil Procedure, 1908 — to a High Court or any other court',
    fullText:
      'Description of appeal: Under the Code of Civil Procedure, 1908 (5 of 1908)—\n' +
      '(a) to a High Court from any decree or order.\n' +
      'Period of limitation: Ninety days.\n' +
      'Time from which period begins to run: The date of the decree or order.\n\n' +
      '(b) to any other court from any decree or order.\n' +
      'Period of limitation: Thirty days.\n' +
      'Time from which period begins to run: The date of the decree or order.',
    summary:
      'Prescribes 90 days for an appeal under the CPC to a High Court (clause (a)) and 30 days for an appeal to any other court (clause (b)), counted from the date of the decree or order.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-124`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '124',
    title: 'Application for a review of judgment by a court other than the Supreme Court',
    fullText:
      'Description of application: For a review of judgment by a court other than the Supreme Court.\n\n' +
      'Period of limitation: Thirty days.\n\n' +
      'Time from which period begins to run: The date of the decree or order.',
    summary:
      'Prescribes 30 days from the date of the decree or order for an application for review of judgment before any court other than the Supreme Court.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-131`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '131',
    title: 'Application for revision under the Code of Civil Procedure or the Code of Criminal Procedure',
    fullText:
      'Description of application: To any court for the exercise of its powers of revision under the Code of Civil Procedure, 1908 (5 of 1908), or the Code of Criminal Procedure, 1898 (5 of 1898).\n\n' +
      'Period of limitation: Ninety days.\n\n' +
      'Time from which period begins to run: The date of the decree or order or sentence sought to be revised.',
    summary:
      'Directly prescribes 90 days for a revision application to any court under the Code of Civil Procedure, 1908 or the Code of Criminal Procedure (construed as CrPC, 1973 / BNSS, 2023), counted from the date of the decree, order, or sentence sought to be revised.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-133`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '133',
    title: 'Application to the Supreme Court for special leave to appeal',
    fullText:
      'Description of application: To the Supreme Court for special leave to appeal,—\n' +
      '(a) in a case involving death sentence;\n' +
      'Period of limitation: Sixty days.\n' +
      'Time from which period begins to run: The date of the judgment, final order or sentence.\n\n' +
      '(b) in a case where leave to appeal was refused by the High Court;\n' +
      'Period of limitation: Sixty days.\n' +
      'Time from which period begins to run: The date of the order of refusal.\n\n' +
      '(c) in any other case.\n' +
      'Period of limitation: Ninety days.\n' +
      'Time from which period begins to run: The date of the judgment or order.',
    summary:
      'Prescribes limitation for Special Leave Petitions (SLPs) to the Supreme Court: 60 days in death-sentence cases (clause (a)), 60 days from the High Court order refusing leave to appeal (clause (b)), and 90 days in any other case (clause (c)).',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-135`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '135',
    title: 'Application for the enforcement of a decree granting a mandatory injunction',
    fullText:
      'Description of application: For the enforcement of a decree granting a mandatory injunction.\n\n' +
      'Period of limitation: Three years.\n\n' +
      'Time from which period begins to run: The date of the decree or where a date is fixed for performance, such date.',
    summary:
      'Prescribes 3 years for enforcing a decree granting a mandatory injunction, from the date of the decree or the date fixed for performance.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-136`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '136',
    title: 'Application for the execution of any decree (other than a decree granting a mandatory injunction) or order of any civil court',
    fullText:
      'Description of application: For the execution of any decree (other than a decree granting a mandatory injunction) or order of any civil court.\n\n' +
      'Period of limitation: Twelve years.\n\n' +
      'Time from which period begins to run: When the decree or order becomes enforceable or where the decree or any subsequent order directs any payment of money or the delivery of any property to be made at a certain date or at recurring periods, when default in making the payment or delivery in respect of which execution is sought, takes place:\n\n' +
      'Provided that an application for the enforcement or execution of a decree granting a perpetual injunction shall not be subject to any period of limitation.',
    summary:
      'Prescribes 12 years for execution of any civil court decree (other than a mandatory injunction, which falls under Article 135) or order from when it becomes enforceable or from default; decrees granting a perpetual injunction are not subject to any limitation period.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
  {
    id: `${ACT_ID}/article-137`,
    actId: ACT_ID,
    sectionType: 'article',
    number: '137',
    title: 'Any other application for which no period of limitation is provided elsewhere in this Division',
    fullText:
      'Description of application: Any other application for which no period of limitation is provided elsewhere in this Division.\n\n' +
      'Period of limitation: Three years.\n\n' +
      'Time from which period begins to run: When the right to apply accrues.',
    summary:
      'Residuary article in the Third Division (Part II) prescribing 3 years from when the right to apply accrues for any application not specifically covered elsewhere in the Division.',
    externalUrl: 'https://indiankanoon.org/doc/1317393/',
  },
] as const;
