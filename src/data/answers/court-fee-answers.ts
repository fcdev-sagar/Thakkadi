import type { AnswerTrap, CourtByValue, LimitationLink } from './types';
import { MONEY_COURT_BY_VALUE, SUIT_COURT_BY_VALUE } from './court-by-value';
import { filingPresetHref } from '@/lib/url-params/filing';

/**
 * One entry per Karnataka court fee answer page.
 * No rupee figure is typed here. Every figure on a page comes from the court fee engine
 * through the example values below. Words about the rule describe it without numbers.
 *
 * Writ petitions are left out because the fee is one fixed amount, so there is nothing to work out.
 */

export interface CourtFeeExampleSpec {
  /** Plain words for the row. No figures. */
  readonly label: string;
  readonly suitTypeId: string;
  readonly values: Readonly<Record<string, number>>;
}

export interface CourtFeeAnswerSpec {
  readonly slug: string;
  /** Page title, without the site name. */
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  /** Words people type into search for this page. The first one is used in the first line. */
  readonly searchWording: readonly string[];
  /** Plain name of the case, used in the answer line. */
  readonly caseName: string;
  /** Position in `examples` of the typical case shown in the answer line and used for the calculator link. */
  readonly headlineIndex: number;
  readonly examples: readonly CourtFeeExampleSpec[];
  /** Plain-word rule. One idea per sentence. */
  readonly rule: readonly string[];
  /** Words for the section, for example "section 35 and Schedule I, Article 1". Must contain the engine's section number. */
  readonly sectionRef: string;
  /** Anchors on the Karnataka Court Fees Act page in the library, for example "section-35". */
  readonly lawAnchors: readonly string[];
  /** One plain sentence shown under the answer line when the figure needs a caution. */
  readonly answerNote?: string;
  readonly trap?: AnswerTrap;
  readonly limitation: LimitationLink;
  /** Slugs of 3 to 4 neighbouring answer pages. */
  readonly related: readonly string[];
  /** Which court hears the suit, by value. Set only where the rule is clear. */
  readonly courtByValue?: CourtByValue;
}

const ACT_SOURCE = {
  label: 'Karnataka Court Fees and Suits Valuation Act, 1958 (consolidated copy, Karnataka Law Department)',
  url: 'https://dpal.karnataka.gov.in/storage/pdf-files/16%20of%201958%20(E).pdf',
} as const;

const SUIT_TIME = 'The time limit to file this suit comes from the Limitation Act, 1963.';

/** A link to the limitation calculator for one kind of suit, or for suits in general. */
function suitLimitation(label: string, kind?: string): LimitationLink {
  return {
    text: `${SUIT_TIME} It depends on what you ask the court for. Pick your kind of suit in the limitation calculator.`,
    links: [{ href: filingPresetHref('suit', kind), label }],
  };
}

/** Suits that no article of the Limitation Act names. */
function unnamedSuitLimitation(kind: 'partition' | 'injunction', label: string): LimitationLink {
  return {
    text: `${SUIT_TIME} No article names this kind of suit, so our calculator gives no date. It explains which articles may apply.`,
    links: [{ href: filingPresetHref('suit', kind), label }],
  };
}

export const COURT_FEE_ANSWERS: readonly CourtFeeAnswerSpec[] = [
  {
    slug: 'partition-suit',
    metaTitle: 'Court Fee for Partition Suit in Karnataka',
    metaDescription: 'Court fee for a partition suit in Karnataka: a fixed fee if you are in joint possession, ad valorem on your share if you are out of possession. Worked examples.',
    h1: 'Court fee for a partition suit in Karnataka',
    searchWording: ['court fee for partition suit in karnataka', 'partition suit court fees calculator', 'how to calculate court fee in partition suit'],
    caseName: 'partition suit by a co-owner in joint possession',
    headlineIndex: 1,
    examples: [
      { label: 'In joint possession, small share', suitTypeId: 'partition_joint_possession', values: { shareValue: 3_000 } },
      { label: 'In joint possession, typical family share', suitTypeId: 'partition_joint_possession', values: { shareValue: 5_00_000 } },
      { label: 'Out of possession or title denied', suitTypeId: 'partition_title_denied', values: { shareValue: 5_00_000 } },
      { label: 'Out of possession or title denied', suitTypeId: 'partition_title_denied', values: { shareValue: 25_00_000 } },
      { label: 'Out of possession or title denied', suitTypeId: 'partition_title_denied', values: { shareValue: 50_00_000 } },
    ],
    rule: [
      'The fee in a partition suit depends on whether you are in joint possession of the property.',
      'If you are in joint possession, section 35(2) gives a fixed fee. It depends only on the value of your share.',
      'If your title is denied, or you are kept out of possession, section 35(1) applies. The fee is ad valorem on the market value of your share.',
      'Ad valorem means a fee worked out on the value, using the slab table in Schedule I, Article 1.',
    ],
    sectionRef: 'section 35 (sub-sections 1 and 2)',
    lawAnchors: ['section-35'],
    trap: {
      text: 'The fee depends on whether you are in joint possession, not only on how much the share is worth. Many online answers on partition fees name no section. Check which sub-section fits your facts before you pay.',
      sources: [
        { label: 'Karnataka Court Fees Act, section 35', url: ACT_SOURCE.url },
      ],
    },
    limitation: unnamedSuitLimitation('partition', 'Time limit for a partition suit'),
    related: ['declaration-suit', 'possession-suit', 'money-recovery-suit', 'appeal'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'declaration-suit',
    metaTitle: 'Court Fee for Declaration Suit in Karnataka',
    metaDescription: 'Court fee for a declaration suit in Karnataka, with and without possession or injunction, under section 24. Worked examples from the Act.',
    h1: 'Court fee for a declaration suit in Karnataka',
    searchWording: ['declaration suit court fees in karnataka', 'court fee for declaration suit in karnataka', 'suit for declaration and permanent injunction court fees'],
    caseName: 'declaration suit with possession of property',
    headlineIndex: 0,
    examples: [
      { label: 'Declaration with possession', suitTypeId: 'declaration_with_possession', values: { marketValue: 20_00_000 } },
      { label: 'Declaration with injunction on land or a house', suitTypeId: 'declaration_with_injunction_immovable', values: { marketValue: 20_00_000 } },
      { label: 'Declaration only, value stated in the plaint', suitTypeId: 'declaration_other', values: { plaintValue: 1_00_000 } },
      { label: 'Declaration only, very low plaint value', suitTypeId: 'declaration_other', values: { plaintValue: 500 } },
    ],
    rule: [
      'Section 24 sets the fee by the extra relief you ask for with the declaration.',
      'With possession of property, the fee is on the full market value of the property.',
      'With an injunction about land or a house, the fee is on half the market value.',
      'In other declaration suits, the fee is on the value you state in the plaint.',
      'A minimum value applies in every case. The last row shows it.',
    ],
    sectionRef: 'section 24',
    lawAnchors: ['section-24'],
    trap: {
      text: 'The clause that applies depends on the extra relief in your plaint. Asking for possession costs more than asking for an injunction. Choose the relief first, then read the matching clause.',
      sources: [{ label: 'Karnataka Court Fees Act, section 24', url: ACT_SOURCE.url }],
    },
    limitation: suitLimitation('Time limit for a declaration suit', 'declaration'),
    related: ['injunction-suit', 'cancellation-of-sale-deed', 'possession-suit', 'partition-suit'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'injunction-suit',
    metaTitle: 'Court Fee for Injunction Suit in Karnataka',
    metaDescription: 'Court fee for an injunction suit in Karnataka under section 26: half the market value when title is denied, the plaint value otherwise. Worked examples.',
    h1: 'Court fee for an injunction suit in Karnataka',
    searchWording: ['injunction suit court fee', 'court fee for mandatory injunction', 'court fee for permanent injunction suit in karnataka'],
    caseName: 'injunction suit where the defendant denies your title',
    headlineIndex: 0,
    examples: [
      { label: 'Title denied, land or house', suitTypeId: 'injunction_title_denied', values: { marketValue: 20_00_000 } },
      { label: 'Title denied, land or house', suitTypeId: 'injunction_title_denied', values: { marketValue: 1_00_00_000 } },
      { label: 'Other injunction, value stated in the plaint', suitTypeId: 'injunction_other', values: { plaintValue: 1_00_000 } },
      { label: 'Other injunction, value stated in the plaint', suitTypeId: 'injunction_other', values: { plaintValue: 10_00_000 } },
    ],
    rule: [
      'Section 26 splits injunction suits into two groups.',
      'If the defendant denies your title to land or a house, clause (a) applies. The fee is on half the market value.',
      'In other injunction suits, clause (c) puts the fee on the value you state in the plaint.',
      'A minimum value applies in both groups.',
    ],
    sectionRef: 'section 26 (clauses a and c)',
    lawAnchors: ['section-26'],
    trap: {
      text: 'Half the market value applies only when your title is denied. In other cases the fee is on the value you state in the plaint.',
      sources: [{ label: 'Karnataka Court Fees Act, section 26', url: ACT_SOURCE.url }],
    },
    limitation: unnamedSuitLimitation('injunction', 'Time limit for an injunction suit'),
    related: ['declaration-suit', 'possession-suit', 'cancellation-of-sale-deed', 'specific-performance'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'specific-performance',
    metaTitle: 'Court Fee for Specific Performance Suit in Karnataka',
    metaDescription: 'Court fee for a specific performance suit in Karnataka under section 40: sale, lease and other contracts. Worked examples from the Act.',
    h1: 'Court fee for a specific performance suit in Karnataka',
    searchWording: ['how to calculate court fees in suit for specific performance', 'court fees for specific performance of contract', 'court fee for specific performance suit in karnataka'],
    caseName: 'suit to enforce an agreement to buy property',
    headlineIndex: 1,
    examples: [
      { label: 'Agreement to sell, price in the agreement', suitTypeId: 'specific_perf_sale', values: { amount: 10_00_000 } },
      { label: 'Agreement to sell, price in the agreement', suitTypeId: 'specific_perf_sale', values: { amount: 50_00_000 } },
      { label: 'Agreement to lease, premium plus average yearly rent', suitTypeId: 'specific_perf_lease', values: { finePremium: 5_00_000, avgAnnualRent: 1_20_000 } },
      { label: 'Other contract with no money value', suitTypeId: 'specific_perf_other', values: { subjectValue: 5_00_000 } },
    ],
    rule: [
      'Section 40 sets the fee by the kind of contract.',
      'For a contract to sell, the fee is on the amount of the consideration, which is the price.',
      'For a contract to lease, it is on the premium plus the average yearly rent.',
      'For other contracts, it is on the market value of the consideration.',
      'If the consideration has no market value, a fixed fee applies under the section 47 rates.',
    ],
    sectionRef: 'section 40',
    lawAnchors: ['section-40'],
    trap: {
      text: 'For a contract to sell, the fee is on the price in the contract. It is not on the market value today.',
      sources: [{ label: 'Karnataka Court Fees Act, section 40(a)', url: ACT_SOURCE.url }],
    },
    limitation: suitLimitation('Time limit for specific performance', 'specific_performance'),
    related: ['money-recovery-suit', 'declaration-suit', 'injunction-suit', 'mortgage-suit'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'money-recovery-suit',
    metaTitle: 'Court Fee for Money Recovery Suit in Karnataka',
    metaDescription: 'Court fee for a money recovery suit in Karnataka, worked out from the Schedule I slab table. Examples at common claim values.',
    h1: 'Court fee for a money recovery suit in Karnataka',
    searchWording: ['court fees for money recovery suit karnataka', 'court fee for money recovery suit', 'recovery suit court fees'],
    caseName: 'money recovery suit',
    headlineIndex: 1,
    examples: [
      { label: 'Money claim', suitTypeId: 'money_suit', values: { amount: 50_000 } },
      { label: 'Money claim', suitTypeId: 'money_suit', values: { amount: 1_00_000 } },
      { label: 'Money claim', suitTypeId: 'money_suit', values: { amount: 10_00_000 } },
      { label: 'Money claim', suitTypeId: 'money_suit', values: { amount: 50_00_000 } },
      { label: 'Money claim', suitTypeId: 'money_suit', values: { amount: 1_00_00_000 } },
    ],
    rule: [
      'Section 21 and Schedule I, Article 1 put the fee on the amount you claim.',
      'Find the row of the slab table that holds your amount.',
      'The fee is the base fee of that row. Add the row rate on the amount above the row threshold.',
      'The full table is on the court fees chart page.',
    ],
    sectionRef: 'section 21 and Schedule I, Article 1',
    lawAnchors: ['schedule-i-article-1'],
    trap: {
      text: 'Some guides say Karnataka caps the fee, or charges one flat rate. The Schedule I table has no cap. The last row keeps charging a rate on every rupee above its threshold.',
      sources: [
        { label: 'Karnataka Court Fees Act, Schedule I, Article 1', url: ACT_SOURCE.url },
      ],
    },
    limitation: {
      text: `${SUIT_TIME} The day it starts depends on the kind of money claim.`,
      links: [{ href: '/limitation-calculator/money-recovery-suit', label: 'Time limit for a money recovery suit' }],
    },
    related: ['specific-performance', 'mortgage-suit', 'appeal', 'partition-suit'],
    courtByValue: MONEY_COURT_BY_VALUE,
  },
  {
    slug: 'succession-certificate',
    metaTitle: 'Court Fee for Succession Certificate in Karnataka',
    metaDescription: 'Court fee for a succession certificate in Karnataka under Schedule I, Article 7, on the debts and securities in the certificate. Worked examples.',
    h1: 'Court fee for a succession certificate in Karnataka',
    searchWording: ['succession certificate court fee calculator', 'court fees for succession certificate', 'succession court fees chart'],
    caseName: 'succession certificate',
    headlineIndex: 0,
    examples: [
      { label: 'Debts and securities in the certificate', suitTypeId: 'probate_extended_cert', values: { debtsInCertificate: 2_00_000 } },
      { label: 'Debts and securities in the certificate', suitTypeId: 'probate_extended_cert', values: { debtsInCertificate: 5_00_000 } },
      { label: 'Debts and securities in the certificate', suitTypeId: 'probate_extended_cert', values: { debtsInCertificate: 20_00_000 } },
      { label: 'Certificate plus debts added later by extension', suitTypeId: 'probate_extended_cert', values: { debtsInCertificate: 5_00_000, debtsAddedByExtension: 2_00_000 } },
    ],
    rule: [
      'Schedule I, Article 7 sets the fee for a succession certificate.',
      'The fee is the Article 6 probate fee, worked out on the debts and securities named in the certificate.',
      'Debts added later by extension pay one and a half times that fee. That is section 376 of the Indian Succession Act.',
      'Article 6 charges nothing on a small value. It charges a lower rate on the first band. It charges a higher rate on the part above, with a limit.',
      'The notes under the table give the exact rates and limits for the larger examples.',
    ],
    sectionRef: 'Schedule I, Article 7 with Article 6',
    lawAnchors: ['schedule-i-article-6'],
    trap: {
      text: 'Read literally, the limit applies only to the upper part. So the total fee can pass that limit. Some read it as a cap on the whole fee. The calculator follows the literal reading and says so.',
      sources: [{ label: 'Karnataka Court Fees Act, Schedule I, Article 6', url: ACT_SOURCE.url }],
    },
    limitation: { text: 'Our limitation calculator does not cover an application for a succession certificate.' },
    related: ['probate', 'appeal', 'partition-suit', 'declaration-suit'],
  },
  {
    slug: 'probate',
    metaTitle: 'Court Fee for Probate in Karnataka',
    metaDescription: 'Court fee for probate or letters of administration in Karnataka under Schedule I, Article 6. Worked examples on the value of the estate.',
    h1: 'Court fee for probate in Karnataka',
    searchWording: ['probate court fee calculator', 'probate court fee in karnataka', 'letters of administration court fee karnataka'],
    caseName: 'probate or letters of administration',
    headlineIndex: 1,
    examples: [
      { label: 'Estate within the first band', suitTypeId: 'probate_standard', values: { amount: 2_00_000 } },
      { label: 'Estate just above the first band', suitTypeId: 'probate_standard', values: { amount: 5_00_000 } },
      { label: 'Larger estate', suitTypeId: 'probate_standard', values: { amount: 10_00_000 } },
      { label: 'Large estate', suitTypeId: 'probate_standard', values: { amount: 50_00_000 } },
    ],
    rule: [
      'Schedule I, Article 6 sets the fee on the value of the estate.',
      'A small value pays nothing.',
      'The first band pays a lower rate.',
      'On the part above that band, the fee is a higher rate or a fixed limit, whichever is less.',
      'The notes under the table give the exact rates and limits.',
    ],
    sectionRef: 'Schedule I, Article 6',
    lawAnchors: ['schedule-i-article-6'],
    trap: {
      text: 'The limit sits in the clause for the upper part. Read literally, it caps only that part. The Karnataka High Court did not decide whether it caps the whole fee. The calculator follows the literal reading and says so.',
      sources: [
        { label: 'Karnataka Court Fees Act, Schedule I, Article 6', url: ACT_SOURCE.url },
        { label: 'Gajalakshmi v Nagaraja Reddy, Karnataka High Court, 2 September 2014', url: 'https://indiankanoon.org/doc/158978691/' },
      ],
    },
    limitation: { text: 'Our limitation calculator does not cover an application for probate or letters of administration.' },
    related: ['succession-certificate', 'appeal', 'declaration-suit', 'partition-suit'],
  },
  {
    slug: 'appeal',
    metaTitle: 'Court Fee for Appeal in Karnataka',
    metaDescription: 'Court fee on a memorandum of appeal in Karnataka under section 49, and for compensation appeals under section 48. Worked examples.',
    h1: 'Court fee for an appeal in Karnataka',
    searchWording: ['high court appeal fees', 'court fee on memorandum of appeal karnataka', 'regular first appeal court fee karnataka'],
    caseName: 'regular appeal on a money decree',
    headlineIndex: 1,
    examples: [
      { label: 'Appeal on a money decree', suitTypeId: 'appeal_general', values: { amount: 1_00_000 } },
      { label: 'Appeal on a money decree', suitTypeId: 'appeal_general', values: { amount: 5_00_000 } },
      { label: 'Appeal on a money decree', suitTypeId: 'appeal_general', values: { amount: 25_00_000 } },
      { label: 'Compensation appeal, award against claim', suitTypeId: 'appeal_compensation', values: { awardedAmount: 20_00_000, claimedAmount: 50_00_000 } },
    ],
    rule: [
      'Section 49 charges the same fee as would apply in the court of first instance.',
      'It is worked out on the subject matter challenged in the appeal.',
      'If the suit below paid a fixed or fractional fee, the appeal follows that same rule.',
      'Miscellaneous appeals against orders pay fixed fees under Schedule II, Article 3 instead.',
      'In a compensation appeal, such as land acquisition, section 48 charges on the gap between claim and award.',
    ],
    sectionRef: 'section 49 and Schedule I, Article 1',
    lawAnchors: ['section-49', 'section-48'],
    trap: {
      text: 'The fee is on what you challenge in appeal, not always on the whole original claim. Include statutory solatium in compensation appeals under section 48. Civil miscellaneous appeals against orders pay fixed fees under Schedule II, Article 3.',
      sources: [{ label: 'Karnataka Court Fees Act, sections 48 and 49 and Schedule II, Article 3', url: ACT_SOURCE.url }],
    },
    limitation: { text: 'Appeals have fixed time limits that depend on the court. Use the limitation calculator to find yours.' },
    related: ['review-application', 'money-recovery-suit', 'probate', 'succession-certificate'],
  },
  {
    slug: 'eviction-suit',
    metaTitle: 'Court Fee for Eviction Suit in Karnataka',
    metaDescription: 'Court fee for a landlord and tenant eviction suit in Karnataka under section 41: one year of rent, plus any premium. Worked examples.',
    h1: 'Court fee for an eviction suit in Karnataka',
    searchWording: ['court fee for eviction suit in karnataka', 'eviction suit court fee', 'landlord tenant suit court fee karnataka'],
    caseName: 'suit by a landlord to evict a tenant',
    headlineIndex: 0,
    examples: [
      { label: 'Eviction, no premium paid', suitTypeId: 'landlord_tenant', values: { amount: 1_20_000 } },
      { label: 'Eviction, no premium paid', suitTypeId: 'landlord_tenant', values: { amount: 3_00_000 } },
      { label: 'Eviction, premium also paid', suitTypeId: 'landlord_tenant', values: { amount: 1_20_000, premium: 5_00_000 } },
    ],
    rule: [
      'Section 41 sets the fee in suits between landlord and tenant.',
      'In most of them the fee is on one year of rent.',
      'In a suit to recover the property from a tenant, add any premium paid to one year of rent.',
      'The rent is the amount payable for the year before the plaint is presented.',
    ],
    sectionRef: 'section 41',
    lawAnchors: ['section-41'],
    trap: {
      text: 'In an eviction suit, count the premium too. A fee worked out on the rent alone falls short when a premium was paid.',
      sources: [{ label: 'Karnataka Court Fees Act, section 41(1) and (2)', url: ACT_SOURCE.url }],
    },
    limitation: suitLimitation('Time limit for a landlord to sue for possession', 'landlord_possession'),
    related: ['possession-suit', 'injunction-suit', 'money-recovery-suit', 'declaration-suit'],
  },
  {
    slug: 'cancellation-of-sale-deed',
    metaTitle: 'Court Fee for Cancellation of Sale Deed in Karnataka',
    metaDescription: 'Court fee for a suit to cancel a sale deed in Karnataka under section 38, on the value stated in the deed. Worked examples and the non-party rule.',
    h1: 'Court fee for cancelling a sale deed in Karnataka',
    searchWording: ['court fee for cancellation of sale deed in karnataka', 'suit for cancellation of sale deed court fee', 'cancellation of sale deed court fees'],
    caseName: 'suit by a party to cancel a sale deed',
    headlineIndex: 1,
    examples: [
      { label: 'Party to the deed, value stated in the sale deed', suitTypeId: 'cancellation', values: { amount: 5_00_000 } },
      { label: 'Party to the deed, value stated in the sale deed', suitTypeId: 'cancellation', values: { amount: 20_00_000 } },
      { label: 'Party to the deed, value stated in the sale deed', suitTypeId: 'cancellation', values: { amount: 1_00_00_000 } },
      { label: 'Non-party in possession: declaration only, minimum plaint value', suitTypeId: 'declaration_other', values: { plaintValue: 1_000 } },
    ],
    rule: [
      'Section 38 covers a suit by a party to cancel a decree or another document.',
      'The fee is on the value of the subject matter for which the document was executed.',
      'For a sale deed, the value stated in the deed applies. The Supreme Court held this in 2010 under the matching Kerala section.',
      'It is not worked out on the market value of the property today.',
      'The slab table in Schedule I, Article 1 is used.',
    ],
    sectionRef: 'section 38',
    lawAnchors: ['section-38', 'section-24'],
    trap: {
      text: 'In Suhrid Singh v. Randhir Singh (2010), a Punjab case, the Supreme Court held that a non-party sues for a declaration, not cancellation. The Karnataka High Court applied this to section 24(d) in 2025. The fee is then on the plaint value. If that non-party is out of possession and seeks possession, section 24(a) charges on market value.',
      sources: [
        { label: 'Satheedevi v. Prasanna, Supreme Court, 2010 (Kerala section 40, same wording as Karnataka section 38)', url: 'https://indiankanoon.org/doc/338895/' },
        { label: 'Suhrid Singh v. Randhir Singh, Supreme Court, 2010 (non-party sues for a declaration)', url: 'https://indiankanoon.org/doc/1188410/' },
        { label: 'Rakesh Rai v. Shivarama, Karnataka High Court, 1 July 2025 (applies it to section 24(d))', url: 'https://indiankanoon.org/doc/61810433/' },
      ],
    },
    limitation: suitLimitation('Time limit to cancel a document', 'cancellation'),
    related: ['declaration-suit', 'injunction-suit', 'possession-suit', 'partition-suit'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'possession-suit',
    metaTitle: 'Court Fee for Suit for Possession in Karnataka',
    metaDescription: 'Court fee for a suit for possession of property in Karnataka under sections 28 and 29. Half the market value or the full value. Worked examples.',
    h1: 'Court fee for a suit for possession in Karnataka',
    searchWording: ['suit for possession court fees', 'possession suit court fees', 'court fee for recovery of possession'],
    caseName: 'possession suit under the Specific Relief Act',
    headlineIndex: 0,
    examples: [
      { label: 'Possession under the Specific Relief Act', suitTypeId: 'possession_specific_relief', values: { marketValue: 20_00_000 } },
      { label: 'Possession under the Specific Relief Act', suitTypeId: 'possession_specific_relief', values: { marketValue: 50_00_000 } },
      { label: 'Other suit for possession', suitTypeId: 'possession_other', values: { marketValue: 20_00_000 } },
      { label: 'Other suit for possession', suitTypeId: 'possession_other', values: { marketValue: 50_00_000 } },
    ],
    rule: [
      'Sections 28 and 29 set the fee in a suit for possession of land or a house.',
      'A suit for possession under the Specific Relief Act pays on half the market value, under section 28.',
      'Any other suit for possession pays on the full market value, under section 29.',
      'A minimum value applies in both.',
    ],
    sectionRef: 'sections 28 and 29',
    lawAnchors: ['section-28', 'section-29'],
    trap: {
      text: 'Half the market value applies only to a suit under the Specific Relief Act. The Act still names section 9 of the old 1877 Act. That is now section 6 of the 1963 Act. A section 6 suit must be filed within six months of losing possession. It cannot be filed against the Government. A suit on your title stays open, on the full market value.',
      sources: [{ label: 'Karnataka Court Fees Act, section 28', url: ACT_SOURCE.url }],
    },
    limitation: {
      text: `${SUIT_TIME} A suit under section 6 of the Specific Relief Act has its own short limit, shown above. For a suit on your title, use the calculator.`,
      links: [{ href: filingPresetHref('suit', 'possession_title'), label: 'Time limit for possession based on title' }],
    },
    related: ['eviction-suit', 'declaration-suit', 'partition-suit', 'injunction-suit'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'mortgage-suit',
    metaTitle: 'Court Fee for Mortgage Suit in Karnataka',
    metaDescription: 'Court fee for a mortgage suit in Karnataka under section 32: recovery, foreclosure and redemption. Worked examples from the Act.',
    h1: 'Court fee for a mortgage suit in Karnataka',
    searchWording: ['court fee for mortgage suit in karnataka', 'mortgage redemption suit court fee', 'foreclosure suit court fee karnataka'],
    caseName: 'suit to recover money on a mortgage',
    headlineIndex: 0,
    examples: [
      { label: 'Recovery of money on a mortgage', suitTypeId: 'mortgage_money_recovery', values: { amount: 10_00_000 } },
      { label: 'Foreclosure, principal plus interest', suitTypeId: 'mortgage_foreclosure', values: { principal: 10_00_000, interest: 2_00_000 } },
      { label: 'Redemption, amount due above a quarter of principal', suitTypeId: 'mortgage_redemption', values: { amountDue: 8_00_000, principal: 20_00_000 } },
      { label: 'Redemption, a quarter of principal above amount due', suitTypeId: 'mortgage_redemption', values: { amountDue: 2_00_000, principal: 20_00_000 } },
    ],
    rule: [
      'Section 32 sets the fee in suits about a mortgage.',
      'For recovery of money, the fee is on the amount claimed.',
      'For foreclosure, it is on the principal plus the interest.',
      'For redemption, it is on the amount due or one quarter of the principal, whichever is higher.',
    ],
    sectionRef: 'section 32',
    lawAnchors: ['section-32'],
    trap: {
      text: 'In a redemption suit the fee can be on a quarter of the principal. This holds even when less is due. The last two rows show both cases.',
      sources: [{ label: 'Karnataka Court Fees Act, section 32(8)', url: ACT_SOURCE.url }],
    },
    limitation: suitLimitation('Time limit for a mortgage suit'),
    related: ['money-recovery-suit', 'specific-performance', 'appeal', 'possession-suit'],
    courtByValue: SUIT_COURT_BY_VALUE,
  },
  {
    slug: 'review-application',
    metaTitle: 'Court Fee for Review Application in Karnataka',
    metaDescription: 'Court fee for a review application in Karnataka: half the plaint fee before the 90th day, full fee on or after. Worked examples.',
    h1: 'Court fee for a review application in Karnataka',
    searchWording: ['review petition court fees', 'court fee for review application karnataka'],
    caseName: 'review application filed before the 90th day',
    headlineIndex: 1,
    examples: [
      { label: 'Filed before the 90th day', suitTypeId: 'review_within_90d', values: { amount: 1_00_000 } },
      { label: 'Filed before the 90th day', suitTypeId: 'review_within_90d', values: { amount: 5_00_000 } },
      { label: 'Filed on or after the 90th day', suitTypeId: 'review_after_90d', values: { amount: 1_00_000 } },
      { label: 'Filed on or after the 90th day', suitTypeId: 'review_after_90d', values: { amount: 5_00_000 } },
    ],
    rule: [
      'Schedule I, Article 5 sets the fee when a review application is filed before the 90th day.',
      'The fee is half the fee leviable on the plaint or memorandum of appeal.',
      'Article 5A applies when the application is filed on or after the 90th day.',
      'The fee is then the full fee leviable on the plaint or appeal.',
      'If the suit paid a fixed or fractional fee, apply half or full to that plaint fee.',
    ],
    sectionRef: 'Schedule I, Articles 5 and 5A',
    lawAnchors: ['schedule-i-article-5', 'schedule-i-article-5a'],
    trap: {
      text: 'The 90th day itself falls under Article 5A, so the full fee applies from that day. File within 89 days of the decree to pay half the fee under Article 5.',
      sources: [{ label: 'Karnataka Court Fees Act, Schedule I, Articles 5 and 5A', url: ACT_SOURCE.url }],
    },
    limitation: { text: 'A review application has its own time limit. Use the limitation calculator to find it for your court.' },
    related: ['appeal', 'money-recovery-suit', 'probate', 'succession-certificate'],
  },
  {
    slug: 'divorce-petition',
    metaTitle: 'Court Fee for Divorce Petition in Karnataka',
    metaDescription: 'Court fee for a divorce petition in Karnataka under Schedule II, Article 1: one fixed fee, and a separate fee if you claim damages.',
    h1: 'Court fee for a divorce petition in Karnataka',
    searchWording: ['court fee for divorce petition in karnataka', 'divorce petition court fee', 'matrimonial petition court fee karnataka'],
    caseName: 'Divorce petition under the Hindu Marriage Act with no claim for damages',
    headlineIndex: 0,
    examples: [
      { label: 'Petition with no claim for damages', suitTypeId: 'matrimonial_petition', values: {} },
      { label: 'Petition with a specific claim for damages', suitTypeId: 'matrimonial_petition', values: { damages: 2_00_000 } },
      { label: 'Petition with a specific claim for damages', suitTypeId: 'matrimonial_petition', values: { damages: 10_00_000 } },
    ],
    rule: [
      'Schedule II, Article 1 sets one fixed fee for a divorce petition.',
      'It covers petitions under sections 9 to 13 of the Hindu Marriage Act, 1955, and appeals under section 28.',
      'Petitions under sections 22 to 25 and 27 of the Special Marriage Act, 1954 pay the same. So do appeals under its section 39.',
      'The Indian Divorce Act, 1869, now called the Divorce Act, is covered, with appeals under its section 55. A petition under section 44 is not.',
      'So are the Parsi Marriage and Divorce Act and the Dissolution of Muslim Marriages Act.',
      'A counter claim under section 37 of the Parsi Act is included.',
      'The Converts\' Marriage Dissolution Act is covered too.',
      'If the petition has a specific claim for damages, a separate fee is added.',
      'That fee is charged on the damages claimed, at the Schedule I, Article 1 rates.',
    ],
    sectionRef: 'Schedule II, Article 1',
    lawAnchors: [],
    trap: {
      text: 'Article 1 does not name section 13B, which is divorce by mutual consent. Ask the court office which fee it charges for a joint petition. We have also not confirmed whether Family Court rules add anything.',
      sources: [{ label: 'Karnataka Court Fees Act, Schedule II, Article 1', url: ACT_SOURCE.url }],
    },
    limitation: { text: 'Our limitation calculator does not cover the filing of a divorce petition.' },
    related: ['caveat', 'cheque-bounce-complaint', 'appeal', 'commercial-suit'],
  },
  {
    slug: 'caveat',
    metaTitle: 'Caveat Court Fee in Karnataka',
    metaDescription: 'Caveat court fee in Karnataka under Schedule II, Article 18: two rates for an Indian Succession Act caveat, and fixed fees for other caveats.',
    h1: 'Court fee for a caveat in Karnataka',
    searchWording: ['caveat court fee in karnataka', 'court fee for caveat petition', 'caveat petition fee karnataka high court'],
    caseName: 'Caveat in a civil court other than the High Court',
    headlineIndex: 0,
    examples: [
      { label: 'Caveat in a civil court other than the High Court', suitTypeId: 'caveat_other_court', values: {} },
      { label: 'Caveat in the High Court', suitTypeId: 'caveat_high_court', values: {} },
      { label: 'Caveat in the Karnataka Administrative Tribunal', suitTypeId: 'caveat_high_court', values: {} },
      { label: 'Indian Succession Act caveat, property at the lower limit', suitTypeId: 'caveat_succession', values: { propertyValue: 2_000 } },
      { label: 'Indian Succession Act caveat, property above the lower limit', suitTypeId: 'caveat_succession', values: { propertyValue: 5_00_000 } },
    ],
    rule: [
      'Schedule II, Article 18 sets the fee for a caveat.',
      'A caveat under the Indian Succession Act pays by the value of the property. There are two rates.',
      'Any other caveat pays a fixed fee that depends on the court.',
      'The fee is the same in the High Court and the Karnataka Administrative Tribunal.',
      'A caveat in any other court pays a lower fixed fee.',
    ],
    sectionRef: 'Schedule II, Article 18',
    lawAnchors: [],
    trap: {
      text: 'The property-value rates apply only to a caveat under the Indian Succession Act. A caveat in an ordinary civil case pays the fixed fee for other caveats.',
      sources: [{ label: 'Karnataka Court Fees Act, Schedule II, Article 18', url: ACT_SOURCE.url }],
    },
    limitation: { text: 'Our limitation calculator does not cover caveats.' },
    related: ['divorce-petition', 'cheque-bounce-complaint', 'probate', 'succession-certificate'],
  },
  {
    slug: 'cheque-bounce-complaint',
    metaTitle: 'Court Fee for Cheque Bounce Case in Karnataka',
    metaDescription: 'Court fee for a cheque bounce complaint in Karnataka: the Act names no fee, so we read Schedule II, Article 11(d). Confirm with the court.',
    h1: 'Court fee for a cheque bounce case in Karnataka',
    searchWording: ['court fee for cheque bounce case in karnataka', 'cheque bounce case court fee', 'section 138 complaint court fee'],
    caseName: 'Cheque bounce complaint under section 138 of the Negotiable Instruments Act',
    headlineIndex: 0,
    examples: [
      { label: 'Criminal complaint under section 138 (our reading)', suitTypeId: 'criminal_complaint', values: {} },
      { label: 'For comparison: civil money suit for the cheque amount', suitTypeId: 'money_suit', values: { amount: 5_00_000 } },
      { label: 'For comparison: civil money suit for the cheque amount', suitTypeId: 'money_suit', values: { amount: 25_00_000 } },
    ],
    rule: [
      'A cheque bounce case is a criminal complaint under section 138 of the Negotiable Instruments Act.',
      'The Karnataka Court Fees Act names no fee for a section 138 complaint.',
      'The nearest rule is Schedule II, Article 11(d). It covers a complaint about an offence police cannot arrest for without a warrant.',
      'A section 138 offence is one that police cannot arrest for without a warrant.',
      'So we read Article 11(d) as the fee for the complaint. It is the first row.',
      'A civil suit for the same money is a different route. It pays the Schedule I, Article 1 fee on the claim.',
    ],
    sectionRef: 'Schedule II, Article 11(d)',
    lawAnchors: [],
    answerNote: 'This is our reading of the Act, not a ruling. Confirm with the magistrate court office before you pay.',
    trap: {
      text: 'The Act has no article for a section 138 complaint, so this fee is our reading. We found no Karnataka amendment that adds a fee. It is for the complaint alone: papers filed with it, such as the vakalatnama, carry their own fees. Confirm with the magistrate court office.',
      sources: [
        { label: 'Karnataka Court Fees Act, Schedule II, Article 11(d)', url: ACT_SOURCE.url },
      ],
    },
    limitation: {
      text: 'A cheque bounce complaint has strict dates for the notice, the payment period and the filing. Work out yours with the limitation calculator.',
      links: [{ href: '/limitation-calculator/cheque-bounce', label: 'Time limit for a cheque bounce complaint' }],
    },
    related: ['money-recovery-suit', 'commercial-suit', 'divorce-petition', 'caveat'],
  },
  {
    slug: 'commercial-suit',
    metaTitle: 'Court Fee for Commercial Suit in Karnataka',
    metaDescription: 'Court fee for a commercial suit in Karnataka: no separate rule, so the plaint pays the Schedule I, Article 1 fee on the claim. Worked examples.',
    h1: 'Court fee for a commercial suit in Karnataka',
    searchWording: ['court fee for commercial suit in karnataka', 'commercial court fee karnataka', 'commercial suit court fee calculator'],
    caseName: 'commercial suit for money',
    headlineIndex: 1,
    examples: [
      { label: 'Commercial suit for money', suitTypeId: 'money_suit', values: { amount: 5_00_000 } },
      { label: 'Commercial suit for money', suitTypeId: 'money_suit', values: { amount: 25_00_000 } },
      { label: 'Commercial suit for money', suitTypeId: 'money_suit', values: { amount: 1_00_00_000 } },
    ],
    rule: [
      'The Karnataka Court Fees Act has no separate rule for a commercial suit.',
      'A commercial suit for money pays the same fee as any other money suit.',
      'Section 21 and Schedule I, Article 1 put that fee on the amount you claim.',
      'A commercial suit for something else, such as an injunction or specific performance, follows the section for that relief.',
      'Unless you need urgent interim relief, section 12A of the Commercial Courts Act requires mediation before you file.',
      'The Commercial Courts Act, 2015 decides which court hears the suit.',
      'A commercial dispute of a specified value of 3 lakh or more goes to the commercial court.',
    ],
    sectionRef: 'section 21 and Schedule I, Article 1',
    lawAnchors: ['schedule-i-article-1'],
    trap: {
      text: 'We have not confirmed whether Karnataka notified a different specified value. Check the notification for your court before you choose where to file.',
      sources: [{ label: 'Karnataka Court Fees Act, section 21 and Schedule I, Article 1', url: ACT_SOURCE.url }],
    },
    limitation: {
      text: 'A commercial suit has its own written statement rule under the Commercial Courts Act. The normal time is 30 days, and the outer limit is 120 days from service.',
      links: [{ href: filingPresetHref('written', 'commercial'), label: 'Written statement time limit for a commercial suit' }],
    },
    related: ['money-recovery-suit', 'cheque-bounce-complaint', 'specific-performance', 'appeal'],
  },
];

export function getCourtFeeAnswer(slug: string): CourtFeeAnswerSpec | undefined {
  return COURT_FEE_ANSWERS.find((a) => a.slug === slug);
}
