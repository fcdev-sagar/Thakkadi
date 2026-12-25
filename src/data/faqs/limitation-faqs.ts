export const LIMITATION_FAQS = [
  {
    question: 'What limitation periods does this calculator cover?',
    answer:
      'It covers the last day to file a suit (the common articles of the Limitation Act, 1963), a cheque bounce complaint (sections 138 and 142 of the Negotiable Instruments Act), a consumer complaint, a written statement, and an arbitration application or appeal. It also covers what comes after a judgment: first appeals, revision, review, Special Leave Petitions, curative petitions and execution of decrees. Each date comes with its section.',
  },
  {
    question: 'How does the certified copy exclusion work?',
    answer:
      'Under Section 12 of the Limitation Act, 1963, the time spent obtaining a certified copy of the judgment or order is excluded from the limitation period. If you provide the dates you applied for and received the certified copy, the calculator will add those excluded days to your deadline, giving you a more accurate last date to file.',
  },
  {
    question: 'What happens if the last date falls on a holiday?',
    answer:
      'Under Section 4 of the Limitation Act, 1963, if the period ends on a day the court is closed, filing on the day it reopens is in time. For a suit, cheque bounce complaint, consumer or arbitration date the calculator shows the day the period ends, and beside it the next working day when that day is a Sunday or one of the three national holidays. Saturdays and festival holidays are not moved, because some courts are open on them. The result warns you about these days, so check your court calendar.',
  },
  {
    question: 'What is a Special Leave Petition (SLP)?',
    answer:
      'An SLP under Article 136 of the Constitution of India seeks permission from the Supreme Court to appeal against a judgment or order of any court or tribunal. Under Article 133 of the Limitation Act, 1963, the limitation period is 90 days in general (Article 133(c)), but 60 days in two cases: (a) where the case involves a sentence of death, or (b) where the High Court refused leave or a certificate to appeal (counted from the order of refusal). Time spent obtaining a certified copy is excluded under Section 12.',
  },
  {
    question: 'What is a curative petition?',
    answer:
      'A curative petition is the last judicial remedy available in India. It can be filed after a review petition is dismissed by the Supreme Court. There is no fixed limitation period: the Supreme Court Rules, 2013 (Order XLVIII Rule 3) require it to be filed within a reasonable time from the review order. The calculator shows no deadline date for it.',
  },
  {
    question: 'Which courts and tribunals does this tool cover?',
    answer:
      'The after-judgment path covers 12 court levels: Civil Judge (Junior and Senior Division), the City Civil Court in Bengaluru, District Court, JMFC, CJM, Sessions Court, Family Court, Commercial Court, the District Consumer Commission, High Court, and Supreme Court.',
  },
] as const;
