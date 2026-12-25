/**
 * Suits and the Limitation Act, 1963 (First Division of the Schedule).
 * Every period and "time starts" event below was read in the official text (India Code copy, checked 2026-12-10).
 * `startLabel` is the plain question the form asks; it is the date the user enters.
 */

export interface SuitArticle {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  /** Article number as printed in the Schedule, such as "19" or "61(a)". */
  readonly article: string;
  readonly years: number;
  /** Plain question for the date the user enters. */
  readonly startLabel: string;
  /** Plain words for the event that starts the time. */
  readonly startEvent: string;
  /** Extra plain-words help shown under the date field. */
  readonly help?: string;
  /** The help is also shown with the result, because it can shorten the time to act. */
  readonly helpInResult?: true;
}

export const SUIT_GROUPS = [
  'Money owed',
  'Goods, work and rent',
  'Promissory notes',
  'Contracts, declarations and documents',
  'Land and buildings',
  'Mortgages and family property',
  'Defamation and wrongful arrest',
  'Anything else',
] as const;

export const SUIT_ARTICLES: readonly SuitArticle[] = [
  { id: 'money_lent', group: 'Money owed', label: 'Money lent', article: '19', years: 3, startLabel: 'Date the loan was made', startEvent: 'the loan is made' },
  { id: 'money_lent_cheque', group: 'Money owed', label: 'Money lent by cheque', article: '20', years: 3, startLabel: 'Date the cheque was paid', startEvent: 'the cheque is paid' },
  { id: 'money_lent_on_demand', group: 'Money owed', label: 'Money lent, repayable on demand', article: '21', years: 3, startLabel: 'Date the loan was made', startEvent: 'the loan is made', help: 'Time runs from the loan, not from the day you ask for the money back.' },
  { id: 'deposit_on_demand', group: 'Money owed', label: 'Deposit repayable on demand, including a bank balance', article: '22', years: 3, startLabel: 'Date you demanded the money', startEvent: 'the demand is made' },
  { id: 'goods_sold', group: 'Goods, work and rent', label: 'Price of goods sold, no credit period fixed', article: '14', years: 3, startLabel: 'Date the goods were delivered', startEvent: 'the goods are delivered' },
  { id: 'goods_sold_credit', group: 'Goods, work and rent', label: 'Price of goods sold on a fixed credit period', article: '15', years: 3, startLabel: 'Date the credit period ended', startEvent: 'the credit period ends' },
  { id: 'work_done', group: 'Goods, work and rent', label: 'Price of work done, no payment date fixed', article: '18', years: 3, startLabel: 'Date the work was done', startEvent: 'the work is done' },
  { id: 'rent_arrears', group: 'Goods, work and rent', label: 'Arrears of rent', article: '52', years: 3, startLabel: 'Date the rent became due', startEvent: 'the arrears become due', help: 'Each month of unpaid rent has its own due date and its own three years.' },
  { id: 'note_fixed_date', group: 'Promissory notes', label: 'Promissory note payable at a fixed time after its date', article: '31', years: 3, startLabel: 'Date the note fell due', startEvent: 'the note falls due' },
  { id: 'note_after_sight', group: 'Promissory notes', label: 'Promissory note payable a fixed time after sight or demand', article: '34', years: 3, startLabel: 'Date the fixed time ended', startEvent: 'the fixed time expires' },
  { id: 'note_on_demand', group: 'Promissory notes', label: 'Promissory note payable on demand', article: '35', years: 3, startLabel: 'Date written on the note', startEvent: 'the date of the note', help: 'Use this only where no writing postpones or restrains the right to sue.' },
  { id: 'note_instalments', group: 'Promissory notes', label: 'Promissory note or bond payable by instalments', article: '36 and 37', years: 3, startLabel: 'Date of the unpaid instalment, or of the default', startEvent: 'the instalment falls due, or the default is made if the whole sum then became due', help: 'Each instalment has its own date. If the note says the whole sum falls due on one default, count from that default. If the holder waived it, count from the next default that was not waived.' },
  { id: 'specific_performance', group: 'Contracts, declarations and documents', label: 'Specific performance of a contract', article: '54', years: 3, startLabel: 'Date fixed for performance, or the date you learned it was refused', startEvent: 'the date fixed for performance, or, if none is fixed, when you learn that performance is refused' },
  { id: 'breach_of_contract', group: 'Contracts, declarations and documents', label: 'Compensation for breach of contract', article: '55', years: 3, startLabel: 'Date the contract was broken', startEvent: 'the contract is broken', help: 'For repeated breaches, use the date of the breach you are suing on. For a continuing breach, use the date it stopped.' },
  { id: 'declaration', group: 'Contracts, declarations and documents', label: 'Declaration of a right (other kinds)', article: '58', years: 3, startLabel: 'Date the right to sue first arose', startEvent: 'the right to sue first arises' },
  { id: 'cancellation', group: 'Contracts, declarations and documents', label: 'Cancel or set aside a document or decree', article: '59', years: 3, startLabel: 'Date you first learned the facts', startEvent: 'the facts that entitle you to cancel it first become known to you' },
  { id: 'possession_previous', group: 'Land and buildings', label: 'Possession of land based on earlier possession, not title', article: '64', years: 12, startLabel: 'Date you were dispossessed', startEvent: 'you are dispossessed', help: 'A quicker suit under section 6 of the Specific Relief Act, 1963 must be filed within 6 months of being dispossessed.', helpInResult: true },
  { id: 'possession_title', group: 'Land and buildings', label: 'Possession of land based on title', article: '65', years: 12, startLabel: 'Date the other side\'s possession became adverse to you', startEvent: 'the defendant\'s possession becomes adverse to you', help: 'Adverse means against your right and without your permission.' },
  { id: 'landlord_possession', group: 'Land and buildings', label: 'Landlord against tenant for possession', article: '67', years: 12, startLabel: 'Date the tenancy ended', startEvent: 'the tenancy is determined (brought to an end)' },
  { id: 'mortgage_redeem', group: 'Mortgages and family property', label: 'Redeem a mortgage (mortgagor)', article: '61(a)', years: 30, startLabel: 'Date the right to redeem arose', startEvent: 'the right to redeem or to recover possession accrues' },
  { id: 'mortgage_foreclose', group: 'Mortgages and family property', label: 'Foreclosure (mortgagee)', article: '63(a)', years: 30, startLabel: 'Date the mortgage money fell due', startEvent: 'the money secured by the mortgage becomes due' },
  { id: 'money_charged', group: 'Mortgages and family property', label: 'Money charged on immovable property', article: '62', years: 12, startLabel: 'Date the money fell due', startEvent: 'the money sued for becomes due' },
  { id: 'joint_family_share', group: 'Mortgages and family property', label: 'Share in joint family property, by a person shut out', article: '110', years: 12, startLabel: 'Date you learned you were excluded', startEvent: 'the exclusion becomes known to you' },
  { id: 'libel', group: 'Defamation and wrongful arrest', label: 'Libel (written defamation)', article: '75', years: 1, startLabel: 'Date the libel was published', startEvent: 'the libel is published' },
  { id: 'slander', group: 'Defamation and wrongful arrest', label: 'Slander (spoken defamation)', article: '76', years: 1, startLabel: 'Date the words were spoken', startEvent: 'the words are spoken, or, if they are not actionable in themselves, when the special damage results', help: 'If the words are not actionable in themselves, enter the date the special damage resulted.' },
  { id: 'malicious_prosecution', group: 'Defamation and wrongful arrest', label: 'Malicious prosecution', article: '74', years: 1, startLabel: 'Date you were acquitted or the case ended', startEvent: 'you are acquitted or the prosecution is otherwise ended' },
  { id: 'false_imprisonment', group: 'Defamation and wrongful arrest', label: 'False imprisonment', article: '73', years: 1, startLabel: 'Date the imprisonment ended', startEvent: 'the imprisonment ends' },
  { id: 'residuary', group: 'Anything else', label: 'Any suit that no other article covers', article: '113', years: 3, startLabel: 'Date the right to sue arose', startEvent: 'the right to sue accrues', help: 'Use this only if no other article fits. An advocate can tell you whether one does.' },
];

export const SUIT_ARTICLES_BY_ID: ReadonlyMap<string, SuitArticle> = new Map(SUIT_ARTICLES.map((a) => [a.id, a]));

/** Suits that have no article of their own. The tool prints no date for them. */
export interface UnnamedSuit {
  readonly id: 'partition' | 'injunction';
  readonly label: string;
  readonly paragraphs: readonly string[];
}

export const UNNAMED_SUITS: readonly UnnamedSuit[] = [
  {
    id: 'partition',
    label: 'Partition of property',
    paragraphs: [
      'No article of the Limitation Act names a suit for partition, so this tool prints no date for it.',
      'If you were shut out of joint family property, Article 110 may apply. That is 12 years from the day you learned you were excluded.',
      'If no article fits, Article 113 is the fallback. That is 3 years from the day the right to sue arose.',
      'An advocate should decide which article applies to your case before you rely on any date.',
    ],
  },
  {
    id: 'injunction',
    label: 'Injunction (an order to do or not do something)',
    paragraphs: [
      'No article of the Limitation Act names a suit for an injunction, so this tool prints no date for it.',
      'Article 113 is the fallback. That is 3 years from the day the right to sue arose. Article 89 covers a suit to restrain waste, 3 years from when the waste begins.',
      'Which article applies to your injunction suit depends on the facts.',
      'An advocate should decide which article applies to your case before you rely on any date.',
    ],
  },
];
