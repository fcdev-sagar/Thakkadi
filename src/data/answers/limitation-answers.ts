import type { AnswerSource } from './types';
import type { FilingInput, FilingPath } from '@/types/filing';

/**
 * One entry per limitation answer page. Every date shown on a page comes from the limitation engine
 * through the example inputs below. The prose names periods in words and is checked against the engine in tests.
 */

export interface LimitationExampleSpec {
  /** Plain words for the case. */
  readonly label: string;
  readonly input: FilingInput;
}

export interface LimitationAnswerSpec {
  readonly slug: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  /** Short label for the breadcrumb, so it stays on one line on a phone. */
  readonly breadcrumb: string;
  /** First two lines of the page: the answer, then its section and source. Plain words. */
  readonly answer: readonly [string, string];
  /** Words for the section, checked against the engine's basis text. */
  readonly sectionRef: string;
  readonly examples: readonly LimitationExampleSpec[];
  readonly rule: readonly string[];
  readonly sources: readonly AnswerSource[];
  readonly trap: { readonly text: string; readonly sources: readonly AnswerSource[] };
  readonly calculatorPath: FilingPath;
  readonly calculatorKind?: string;
  readonly related: readonly string[];
  /** Links to other pages of the site, shown with the neighbours. */
  readonly otherLinks: readonly { readonly href: string; readonly label: string }[];
}

const LIMITATION_LIBRARY = { label: 'Limitation Act, 1963 (law library)', url: '/laws/limitation-act-1963' } as const;

export const LIMITATION_ANSWERS: readonly LimitationAnswerSpec[] = [
  {
    slug: 'cheque-bounce',
    metaTitle: 'Cheque Bounce Time Limit - Section 138 Dates',
    metaDescription: 'Cheque bounce time limits under section 138: notice in 30 days, 15 days to pay, complaint in one month. Worked date examples.',
    h1: 'Cheque bounce time limit: notice, 15 days and complaint',
    breadcrumb: 'Cheque bounce',
    answer: [
      'After a cheque bounces you have 30 days to send a written notice, the other side has 15 days to pay, and you then have one month to file the complaint.',
      'This is section 138 and section 142 of the Negotiable Instruments Act, 1881.',
    ],
    sectionRef: 'sections 138 and 142 of the Negotiable Instruments Act, 1881',
    examples: [
      { label: 'Cheque dated 10 January 2025, returned on 3 February 2025, notice received on 20 February 2025', input: { path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03', noticeReceivedDate: '2025-02-20' } },
      { label: 'Same cheque, notice not sent yet (dates assume the notice is received on the last allowed day)', input: { path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03' } },
      { label: 'Cheque dated 15 June 2025, returned on 20 June 2025, notice received on 30 June 2025', input: { path: 'cheque', chequeDate: '2025-06-15', returnMemoDate: '2025-06-20', noticeReceivedDate: '2025-06-30' } },
    ],
    rule: [
      'First, the cheque must reach the bank within three months of its date (the date written on the cheque is not counted). This is for cheques dated on or after 1 April 2012.',
      'Second, you must send a written notice asking for the money. You have 30 days from the day you get the bank\'s information that the cheque came back.',
      'Third, the drawer has 15 days from receiving the notice to pay.',
      'Fourth, if the drawer does not pay, the cause of action arises on the 16th day after notice is received, and you have one calendar month after that day to file the complaint. A court may take a late complaint if you show sufficient cause.',
      'The case is tried by a Metropolitan Magistrate or a Judicial Magistrate of the first class. Where you file depends on where your bank branch is (section 142(2)).',
    ],
    sources: [
      { label: 'Negotiable Instruments Act, 1881 (India Code)', url: 'https://indiacode.gov.in' },
      { label: 'RBI circular on three-month cheque validity, 4 November 2011', url: 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=6805&Mode=0' },
    ],
    trap: {
      text: 'Do not file the complaint before the 15 days end. A complaint filed early is not maintainable, and the one month starts only after the 15 days. The Supreme Court held this in Yogendra Pratap Singh v. Savitri Pandey, (2014) 10 SCC 713.',
      sources: [
        { label: 'Section 138 proviso (c), Negotiable Instruments Act, 1881', url: 'https://indiacode.gov.in' },
        { label: 'Yogendra Pratap Singh v. Savitri Pandey, Supreme Court, 2014', url: 'https://indiankanoon.org/doc/176582397/' },
      ],
    },
    calculatorPath: 'cheque',
    related: ['money-recovery-suit', 'consumer-complaint', 'written-statement-karnataka'],
    otherLinks: [{ href: '/court-fee-calculator', label: 'Karnataka court fee calculator' }],
  },
  {
    slug: 'money-recovery-suit',
    metaTitle: 'Time Limit to File a Money Recovery Suit',
    metaDescription: 'You have 3 years to file a suit to recover money lent or the price of goods. See when time starts and the last day, with examples.',
    h1: 'Time limit to file a money recovery suit',
    breadcrumb: 'Money recovery suit',
    answer: [
      'You have 3 years to file a suit for money lent or the price of goods sold. Time starts on the day the loan is made or the goods are delivered.',
      'This is Articles 14 to 22 of the Schedule to the Limitation Act, 1963.',
    ],
    sectionRef: 'Articles 14 to 22 of the Schedule to the Limitation Act, 1963',
    examples: [
      { label: 'Money lent on 10 January 2023', input: { path: 'suit', articleId: 'money_lent', startDate: '2023-01-10' } },
      { label: 'Goods delivered on 1 August 2023, no credit period fixed', input: { path: 'suit', articleId: 'goods_sold', startDate: '2023-08-01' } },
      { label: 'Loan made on 1 April 2022, with a signed acknowledgment of the debt on 15 December 2024', input: { path: 'suit', articleId: 'money_lent', startDate: '2022-04-01', acknowledgmentDate: '2024-12-15' } },
    ],
    rule: [
      'Money lent: 3 years from the day the loan is made (Article 19).',
      'Money lent by cheque: 3 years from the day the cheque is paid (Article 20).',
      'Goods sold with no credit period: 3 years from delivery (Article 14). With a fixed credit period, from the day the credit ends (Article 15).',
      'The day time starts is not counted. The last day is the same date three years later.',
      'A signed written acknowledgment of the debt, or a part payment acknowledged in writing, made before time runs out starts a fresh period (sections 18 and 19).',
      'A suit filed late is dismissed even if the other side does not raise it. The court cannot forgive delay in a suit.',
    ],
    sources: [LIMITATION_LIBRARY, { label: 'Limitation Act, 1963 (India Code)', url: 'https://indiacode.gov.in' }],
    trap: {
      text: 'For a loan repayable on demand, time runs from the day the loan was made, not from the day you ask for the money back (Article 21). Waiting to demand does not give you more time.',
      sources: [LIMITATION_LIBRARY],
    },
    calculatorPath: 'suit',
    calculatorKind: 'money_lent',
    related: ['cheque-bounce', 'consumer-complaint', 'written-statement-karnataka'],
    otherLinks: [{ href: '/court-fee-calculator/money-recovery-suit', label: 'Court fee for a money recovery suit in Karnataka' }],
  },
  {
    slug: 'consumer-complaint',
    metaTitle: 'Consumer Complaint Time Limit - 2 Years',
    metaDescription: 'A consumer complaint must be filed within 2 years of the cause of action (section 69). See appeal and review periods too.',
    h1: 'Time limit for a consumer complaint',
    breadcrumb: 'Consumer complaint',
    answer: [
      'You have 2 years from the day the cause of action arose to file a consumer complaint.',
      'This is section 69 of the Consumer Protection Act, 2019. The Commission may take a late complaint if you give reasons it records.',
    ],
    sectionRef: 'section 69 of the Consumer Protection Act, 2019',
    examples: [
      { label: 'Defective product, cause of action on 15 April 2024, and a District Commission order on 1 June 2025', input: { path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'district' } },
      { label: 'Cause of action on 5 March 2025, no order yet', input: { path: 'consumer', causeDate: '2025-03-05' } },
      { label: 'Cause of action on 1 December 2024, and a State Commission order on 1 September 2025', input: { path: 'consumer', causeDate: '2024-12-01', orderDate: '2025-09-01', orderKind: 'state' } },
    ],
    rule: [
      'File the complaint within 2 years from the day the cause of action arises (section 69(1)).',
      'After a District Commission order, appeal to the State Commission within 45 days, with 50% of the amount ordered deposited (section 41). The Act counts these days from the date of the order.',
      'After a State Commission order, appeal to the National Commission within 30 days (section 51(1) for original orders, or section 51(2) for a second appeal on a substantial question of law). After an order passed by the National Commission in its original jurisdiction, appeal to the Supreme Court within 30 days (section 67).',
      'A review for an error apparent on the record must be asked for within 30 days (sections 40, 50 and 60). A revision petition has 90 days. Only the National Commission can set aside its own ex parte order, within 30 days (section 61).',
    ],
    sources: [
      { label: 'Consumer Protection Act, 2019 (law library)', url: '/laws/consumer-protection-act-2019' },
      { label: 'Consumer Protection Act, 2019 (India Code)', url: 'https://indiacode.gov.in' },
    ],
    trap: {
      text: 'The appeal periods are not the same. An appeal from the District Commission has 45 days, but an appeal from the State or National Commission has only 30 days.',
      sources: [{ label: 'Sections 41, 51 and 67, Consumer Protection Act, 2019', url: '/laws/consumer-protection-act-2019' }],
    },
    calculatorPath: 'consumer',
    related: ['cheque-bounce', 'money-recovery-suit', 'written-statement-karnataka'],
    otherLinks: [],
  },
  {
    slug: 'written-statement-karnataka',
    metaTitle: 'Written Statement Time Limit in Karnataka',
    metaDescription: 'In a Karnataka civil suit filed from 5 June 2025 you have 120 days from service of summons to file a written statement.',
    h1: 'Time limit for a written statement in Karnataka',
    breadcrumb: 'Written statement',
    answer: [
      'In a Karnataka civil suit filed on or after 5 June 2025 you must file your written statement within 120 days of the summons being served. After that you lose the right, except in exceptionally rare cases.',
      'This is Karnataka Act 40 of 2025. Suits filed before 5 June 2025 follow the older rule of 30 days, extendable to 90.',
    ],
    sectionRef: 'Order VIII rules 1 and 10 of the Code of Civil Procedure, as amended by Karnataka Act 40 of 2025',
    examples: [
      { label: 'Karnataka suit filed on 10 July 2025, summons served on 1 August 2025', input: { path: 'written', kind: 'karnataka', suitFiledDate: '2025-07-10', serviceDate: '2025-08-01' } },
      { label: 'Karnataka suit filed on 2 May 2025, summons served on 5 January 2026', input: { path: 'written', kind: 'karnataka', suitFiledDate: '2025-05-02', serviceDate: '2026-01-05' } },
      { label: 'For contrast, an ordinary civil suit outside Karnataka, summons served on 5 January 2026', input: { path: 'written', kind: 'ordinary', serviceDate: '2026-01-05' } },
    ],
    rule: [
      'The normal time is 30 days from the day the summons is served (Order VIII rule 1).',
      'In Karnataka the court may allow a later day for reasons recorded in writing and on payment of costs. That day cannot be later than 120 days from service.',
      'After 120 days the defendant loses the right to file the written statement, and the court must not take it on record.',
      'The new proviso to rule 10 says no court shall make an order to extend this time. The Karnataka High Court has read this down: a court may still accept a late written statement in exceptionally rare cases, with written reasons, where refusing would cause grave injustice.',
      'The Karnataka rule covers any civil suit filed on or after 5 June 2025, whatever its value. A suit filed earlier follows the older rule, even if the summons is served later.',
      'Outside Karnataka an ordinary suit has 30 days, which the court may extend to 90 days. A commercial suit has 120 days.',
    ],
    sources: [
      { label: 'Code of Civil Procedure (Karnataka Amendment) Act, 2024 (Karnataka Act 40 of 2025)', url: 'https://dpal.karnataka.gov.in/uploads/media_to_upload1749208664.pdf' },
      { label: 'Code of Civil Procedure, 1908 (law library)', url: '/laws/cpc-1908' },
      { label: 'Basavaraj S. v. State of Karnataka, W.P. No. 8032 of 2026, Karnataka High Court, 28 July 2026 (report)', url: 'https://www.dakshalegal.com/news/actionView/0857fcc1e5bdc8483a839f86' },
    ],
    trap: {
      text: 'Do not wait for the court to extend the time. Past 120 days a late written statement is accepted only in exceptionally rare cases. The amended rule also still carries the older 90-day proviso, so plan to file within 90 days.',
      sources: [
        { label: 'Karnataka Act 40 of 2025', url: 'https://dpal.karnataka.gov.in/uploads/media_to_upload1749208664.pdf' },
        { label: 'Basavaraj S. v. State of Karnataka (report)', url: 'https://www.dakshalegal.com/news/actionView/0857fcc1e5bdc8483a839f86' },
      ],
    },
    calculatorPath: 'written',
    calculatorKind: 'karnataka',
    related: ['cheque-bounce', 'money-recovery-suit', 'consumer-complaint'],
    otherLinks: [],
  },
];

export const LIMITATION_ANSWER_SLUGS: readonly string[] = LIMITATION_ANSWERS.map((a) => a.slug);

export function getLimitationAnswer(slug: string): LimitationAnswerSpec | undefined {
  return LIMITATION_ANSWERS.find((a) => a.slug === slug);
}
