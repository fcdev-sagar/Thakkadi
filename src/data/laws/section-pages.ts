/**
 * Sections of an Act that have a page of their own.
 * The section text itself stays in the Act's data file; only the explanation lives here.
 * Fees are never written here: the page works them out with the fee engine.
 */

export interface SectionClause {
  /** What is explained, such as "24(a)" or "Explanation 1". A label that starts with a number is shown as "Section 24(a)". */
  readonly label: string;
  readonly heading: string;
  readonly plain: string;
}

export interface SectionExample {
  /** The part of the section that sets the fee, such as "24(a)". */
  readonly rule: string;
  /** A few words for the table, which is narrow on a phone. */
  readonly label: string;
  /** Ends just before the first value, which the page adds. */
  readonly situation: string;
  readonly suitTypeId: string;
  readonly values: Readonly<Record<string, number>>;
  /** Extra sentence shown after the value. */
  readonly detail?: string;
}

export interface SectionPageSpec {
  readonly actSlug: string;
  /** Matches the anchor of the section on the Act page, such as "section-24". */
  readonly slug: string;
  readonly h1: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  /** ISO date the section text was last compared with the official copy. */
  readonly textCheckedOn: string;
  readonly intro: string;
  readonly clauses: readonly SectionClause[];
  readonly examples: readonly SectionExample[];
  readonly costPage: { readonly href: string; readonly label: string };
}

const ACT = 'karnataka-court-fees-act-1958';

export const SECTION_PAGES: readonly SectionPageSpec[] = [
  {
    actSlug: ACT,
    slug: 'section-7',
    h1: 'Section 7 of the Karnataka Court Fee and Suit Valuation Act: market value of land',
    metaTitle: 'Section 7, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 7, market value: the exact text, clauses 7(2)(a) to 7(2)(d) in plain words, and worked court fees for farm land and a house site.',
    textCheckedOn: '2026-12-25',
    intro:
      'Many court fees depend on the market value of a property. Section 7 says which date to use for that value. It also gives special rules for land, so the value used for the fee can be far below the price the land would sell for.',
    clauses: [
      {
        label: '7(1)',
        heading: 'the value on the day you file',
        plain:
          'Take the market value on the date the plaint is presented. An older or later price does not count, unless the Act says otherwise.',
      },
      {
        label: '7(2)',
        heading: 'special rules for land in listed suits',
        plain:
          'These rules apply to land in suits under sections 24(a), 24(b), 26(a), 27, 28, 29, 31, 35(1), 35(2), 35(3), 36, 38, 39 and 45. Clauses (a) to (d) say how to value it.',
      },
      {
        label: '7(2)(a)',
        heading: 'land revenue settled permanently',
        plain:
          'The land pays yearly revenue to the Government and that revenue is permanently settled. The value is 25 times the yearly revenue.',
      },
      {
        label: '7(2)(b)',
        heading: 'land revenue settled, but not permanently',
        plain:
          'The land pays yearly revenue that is settled for now, but not for good. The value is 12.5 times the yearly revenue.',
      },
      {
        label: '7(2)(c)',
        heading: 'no land revenue, or only part of it',
        plain:
          'The land pays no revenue, is partly exempt, or pays a fixed sum instead. Work out 15 times last year\'s net profit from the land. Then work out 30 times the revenue on similar land nearby of the same size. The value is the lower of the two.',
      },
      {
        label: '7(2)(d)',
        heading: 'house sites, gardens and all other land',
        plain:
          'House sites and gardens are valued at their actual market value. So is any land that does not fit clauses (a) to (c).',
      },
    ],
    examples: [
      {
        rule: '7(2)(b)',
        label: 'Land with revenue',
        situation: 'Suit for possession of land under section 29. The yearly revenue is Rs. 400, and 12.5 times that is',
        suitTypeId: 'possession_other',
        values: { marketValue: 5_000 },
      },
      {
        rule: '7(2)(c)',
        label: 'No land revenue',
        situation: 'Suit for possession of land under section 29. 15 times the net profit is Rs. 3,00,000. 30 times the revenue on similar land is lower, at',
        suitTypeId: 'possession_other',
        values: { marketValue: 15_000 },
      },
      {
        rule: '7(2)(d)',
        label: 'House site',
        situation: 'Suit for possession of a house site under section 29. Market value',
        suitTypeId: 'possession_other',
        values: { marketValue: 20_00_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/possession-suit', label: 'What a suit for possession costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-21',
    h1: 'Section 21 of the Karnataka Court Fee and Suit Valuation Act: suits for money',
    metaTitle: 'Section 21, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 21, suits for money: the exact text, what counts as a money suit in plain words, and worked court fee examples for a loan and for damages.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 21 applies when you sue for a sum of money. The court fee is worked out on the amount you claim, using the table in Schedule I.',
    clauses: [
      {
        label: '21',
        heading: 'the fee is on the amount you claim',
        plain:
          'This covers unpaid loans, damages, compensation, and arrears of maintenance or other regular payments. Add up what you claim in the plaint and work out the fee on that total. A suit for maintenance itself falls under section 22, where the fee is on one year\'s amount.',
      },
    ],
    examples: [
      {
        rule: '21',
        label: 'Unpaid loan',
        situation: 'Suit to recover an unpaid loan. Amount claimed',
        suitTypeId: 'money_suit',
        values: { amount: 5_00_000 },
      },
      {
        rule: '21',
        label: 'Damages',
        situation: 'Suit for damages. Amount claimed',
        suitTypeId: 'money_suit',
        values: { amount: 2_50_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/money-recovery-suit', label: 'What a money recovery suit costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-24',
    h1: 'Section 24 of the Karnataka Court Fee and Suit Valuation Act: suits for declaration',
    metaTitle: 'Section 24, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 24, suits for declaration: the exact text, clauses 24(a), 24(b) and 24(d) in plain words, the omitted 24(c) and worked court fee examples.',
    textCheckedOn: '2026-12-23',
    intro:
      'Section 24 sets how the court fee is worked out in a suit that asks the court to declare a right. Which clause applies depends on what else you ask for with the declaration. Suits about adoption are not covered here. They fall under section 25.',
    clauses: [
      {
        label: '24(a)',
        heading: 'declaration and possession',
        plain:
          'You ask for a declaration and also for possession of the property the declaration is about. The fee is worked out on the full market value of the property, or on Rs. 1,000 if that is higher.',
      },
      {
        label: '24(b)',
        heading: 'declaration and injunction about land or a building',
        plain:
          'You ask for a declaration and also for an injunction that follows from it, about immovable property such as land or a building. The fee is worked out on half the market value of the property, or on Rs. 1,000 if that is higher.',
      },
      {
        label: '24(c)',
        heading: 'omitted',
        plain:
          'There is no clause (c) now. Omitted by Act 13 of 1982 with effect from 1 April 1982.',
      },
      {
        label: '24(d)',
        heading: 'all other declaration suits',
        plain:
          'This covers the other cases, even where what you ask for cannot be valued in money. The fee is worked out on the amount at which you value the relief in your plaint, or on Rs. 1,000 if that is higher.',
      },
    ],
    examples: [
      {
        rule: '24(a)',
        label: 'With possession',
        situation: 'Declaration of title and possession of a property. Market value',
        suitTypeId: 'declaration_with_possession',
        values: { marketValue: 8_00_000 },
      },
      {
        rule: '24(b)',
        label: 'With injunction',
        situation: 'Declaration of title and an injunction about the same property. Market value',
        suitTypeId: 'declaration_with_injunction_immovable',
        values: { marketValue: 8_00_000 },
      },
      {
        rule: '24(d)',
        label: 'Other cases',
        situation: 'Declaration with no possession and no injunction about property. Value in the plaint',
        suitTypeId: 'declaration_other',
        values: { plaintValue: 60_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/declaration-suit', label: 'What a declaration suit costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-29',
    h1: 'Section 29 of the Karnataka Court Fee and Suit Valuation Act: suits for possession',
    metaTitle: 'Section 29, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 29, suits for possession: the exact text, when it applies in plain words, and worked court fee examples on the market value of the property.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 29 is the general rule for a suit to get possession of land or a building. It applies only when no other section covers your suit.',
    clauses: [
      {
        label: '29',
        heading: 'the fee is on the full market value',
        plain:
          'The fee is worked out on the full market value of the property, or on Rs. 1,000 if that is higher. For land, section 7 says how to find the market value.',
      },
      {
        label: 'When section 29 does not apply',
        heading: 'other sections come first',
        plain:
          'If you also ask for a declaration of title, use section 24(a). A suit under section 6 of the Specific Relief Act, 1963 falls under section 28, on half the market value. A suit to recover property from a tenant falls under section 41.',
      },
    ],
    examples: [
      {
        rule: '29',
        label: 'House',
        situation: 'Suit for possession of a house. Market value',
        suitTypeId: 'possession_other',
        values: { marketValue: 20_00_000 },
      },
      {
        rule: '29',
        label: 'Minimum value',
        situation: 'Suit for possession of a small strip of land. Market value',
        suitTypeId: 'possession_other',
        values: { marketValue: 800 },
      },
    ],
    costPage: { href: '/court-fee-calculator/possession-suit', label: 'What a suit for possession costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-35',
    h1: 'Section 35 of the Karnataka Court Fee and Suit Valuation Act: partition suits',
    metaTitle: 'Section 35, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 35, partition suits: the exact text, sub-sections 35(1) to 35(4) in plain words, and worked court fees for joint possession and exclusion.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 35 sets the court fee when a co-owner sues to divide property and take a separate share. The main question is whether you are in joint possession. If you are, the fee is small and fixed. If you are not, it depends on the value of your share.',
    clauses: [
      {
        label: '35(1)',
        heading: 'you are kept out, or your title is denied',
        plain:
          'The fee is worked out on the market value of your share. It is not worked out on the whole property.',
      },
      {
        label: '35(2)',
        heading: 'you are in joint possession',
        plain:
          'The fee is fixed. It is Rs. 15 for a share up to Rs. 3,000, and Rs. 30 above that up to Rs. 5,000. It is Rs. 100 above Rs. 5,000 and below Rs. 10,000. It is Rs. 200 for a share of Rs. 10,000 or more.',
      },
      {
        label: '35(3)',
        heading: 'a defendant also asks for their share',
        plain:
          'The defendant pays a fee on the written statement. If kept out of possession, the fee is worked out on half the market value of their share. If in joint possession, it is half the fixed fee in 35(2).',
      },
      {
        label: '35(4)',
        heading: 'you also want a decree or document cancelled',
        plain:
          'A separate fee is due for the cancellation. It is worked out under section 38.',
      },
    ],
    examples: [
      {
        rule: '35(1)',
        label: 'Kept out',
        situation: 'Partition suit by a co-owner who is kept out of possession. Value of the share',
        suitTypeId: 'partition_title_denied',
        values: { shareValue: 10_00_000 },
      },
      {
        rule: '35(2)',
        label: 'Joint possession',
        situation: 'Partition suit by a co-owner in joint possession. Value of the share',
        suitTypeId: 'partition_joint_possession',
        values: { shareValue: 10_00_000 },
        detail: 'The fixed fee for a share of Rs. 10,000 or more applies.',
      },
      {
        rule: '35(3)',
        label: 'Defendant\'s share',
        situation: 'A defendant kept out of possession claims a share worth Rs. 10,00,000. The fee is on half of that,',
        suitTypeId: 'partition_title_denied',
        values: { shareValue: 5_00_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/partition-suit', label: 'What a partition suit costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-38',
    h1: 'Section 38 of the Karnataka Court Fee and Suit Valuation Act: suits for cancellation of decrees and documents',
    metaTitle: 'Section 38, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 38, cancellation of a decree, sale deed or other document: the exact text, each part in plain words, and worked court fee examples.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 38 sets the court fee when you ask the court to cancel a decree or a document such as a sale deed. A person who was not a party to the deed usually asks for a declaration instead, and that falls under section 24.',
    clauses: [
      {
        label: '38(1)',
        heading: 'the whole document, or a part of it',
        plain:
          'To cancel the whole decree or document, the fee is on the amount or property value it was made for. To cancel a part, the fee is on that part only. For a sale deed, use the value stated in the deed. The Supreme Court held this in Satheedevi v. Prasanna (2010), under the matching Kerala section.',
      },
      {
        label: '38(2)',
        heading: 'only your property or share is affected',
        plain:
          'Sometimes the liability under the decree cannot be split, and you ask for relief only for your own property or share. The fee is then on the value of that property or share, or on the amount of the decree, whichever is less.',
      },
      {
        label: 'Explanation 1',
        heading: 'setting aside an award',
        plain:
          'A suit to set aside an award is treated as a suit to set aside a decree.',
      },
      {
        label: 'Explanation 2',
        heading: 'cancellation of a decree with possession',
        plain:
          'If you ask to cancel a decree and also ask for possession of property, the fee is the same as in a suit for possession of that property.',
      },
    ],
    examples: [
      {
        rule: '38(1)',
        label: 'Whole sale deed',
        situation: 'A party to a sale deed asks to cancel all of it. Value stated in the deed',
        suitTypeId: 'cancellation',
        values: { amount: 6_00_000 },
      },
      {
        rule: '38(2)',
        label: 'Your share only',
        situation: 'A decree for Rs. 6,00,000 cannot be split. The plaintiff asks for relief only for their share, worth',
        suitTypeId: 'cancellation',
        values: { amount: 2_00_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/cancellation-of-sale-deed', label: 'What cancelling a sale deed costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-41',
    h1: 'Section 41 of the Karnataka Court Fee and Suit Valuation Act: suits between landlord and tenant',
    metaTitle: 'Section 41, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 41, landlord and tenant suits: the exact text, sub-sections 41(1) and 41(2) in plain words, and worked court fees for an eviction suit.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 41 sets the court fee in civil court suits between a landlord and a tenant. The fee depends on one year\'s rent, not on the value of the property.',
    clauses: [
      {
        label: '41(1)',
        heading: 'rent, lease and occupancy suits',
        plain:
          'This covers suits to increase the rent, to get a lease document handed over, or to settle a right of occupancy. It also covers a tenant who was illegally put out by the landlord and wants the property back. The fee is on the rent payable for the year before the plaint is presented.',
      },
      {
        label: '41(2)',
        heading: 'suits to get the property back from a tenant',
        plain:
          'This is the usual eviction suit. It also covers a tenant who stays on after the tenancy ends. The fee is on the rent payable for the year before the plaint is presented, plus any premium paid for the lease.',
      },
      {
        label: 'Explanation',
        heading: 'rent includes damages for staying on',
        plain:
          'Damages for use and occupation, payable by a tenant who stays on, count as rent.',
      },
    ],
    examples: [
      {
        rule: '41(1)',
        label: 'Rent increase',
        situation: 'Suit by a landlord to increase the rent. Rent for the year before filing',
        suitTypeId: 'landlord_tenant',
        values: { amount: 1_80_000 },
      },
      {
        rule: '41(2)',
        label: 'Eviction',
        situation: 'Suit to recover a shop from a tenant who also paid a premium for the lease. Rent for the year before filing',
        suitTypeId: 'landlord_tenant',
        values: { amount: 1_80_000, premium: 1_00_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/eviction-suit', label: 'What an eviction suit costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-49',
    h1: 'Section 49 of the Karnataka Court Fee and Suit Valuation Act: court fee on appeals',
    metaTitle: 'Section 49, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 49, appeals: the exact text, the proviso and explanations in plain words, and worked court fees for an appeal on a money decree.',
    textCheckedOn: '2026-12-25',
    intro:
      'Section 49 sets the court fee on an appeal. You pay the same fee that would be due in the first court, but only on the part you are appealing about.',
    clauses: [
      {
        label: '49',
        heading: 'same fee as in the first court',
        plain:
          'Work out what is still in dispute in the appeal. The fee is what the first court would charge on that. Appeals about compensation for acquired land follow section 48 instead.',
      },
      {
        label: 'Proviso',
        heading: 'credit for a fee already paid',
        plain:
          'You may have a pending appeal against the preliminary decree. If you then appeal against the final decree, the fee you paid in the first appeal is credited to you.',
      },
      {
        label: 'Explanation (1)',
        heading: 'it does not matter who appeals',
        plain:
          'The fee is the same whether the first court refused the relief or granted it.',
      },
      {
        label: 'Explanation (2)',
        heading: 'costs are usually left out',
        plain:
          'Costs do not count towards the value of the appeal. They count only if the appeal is about the costs themselves, or you challenge them on separate grounds.',
      },
      {
        label: 'Explanation (3)',
        heading: 'interest during the suit is added',
        plain:
          'If the claim includes interest after filing, add the interest that ran up to the date of the decree. Leave it out only if that interest is given up.',
      },
      {
        label: 'Explanation (4)',
        heading: 'you ask for something different in the appeal',
        plain:
          'The fee is what the first court would charge for the relief you now ask for.',
      },
      {
        label: 'Explanation (5)',
        heading: 'which market value to use',
        plain:
          'Use the market value on the date the plaint was presented, not on the date of the appeal.',
      },
    ],
    examples: [
      {
        rule: '49',
        label: 'Whole decree',
        situation: 'Appeal against the whole of a money decree. Amount in the appeal',
        suitTypeId: 'appeal_general',
        values: { amount: 5_00_000 },
      },
      {
        rule: '49',
        label: 'Part of a decree',
        situation: 'Appeal against only part of the same decree. Amount in the appeal',
        suitTypeId: 'appeal_general',
        values: { amount: 2_50_000 },
      },
      {
        rule: '49',
        label: 'Fixed fee suit',
        situation: 'Appeal in a partition suit by a co-owner in joint possession. Fixed fee in the first court',
        suitTypeId: 'appeal_general',
        values: { plaintFee: 200 },
      },
    ],
    costPage: { href: '/court-fee-calculator/appeal', label: 'What an appeal costs in court fee' },
  },
  {
    actSlug: ACT,
    slug: 'section-50',
    h1: 'Section 50 of the Karnataka Court Fee and Suit Valuation Act: value that decides the court',
    metaTitle: 'Section 50, Karnataka Court Fee and Suit Valuation Act',
    metaDescription:
      'Section 50, valuation of suits: the exact text, which value decides the court that hears your suit, and worked examples for land and fixed fee suits.',
    textCheckedOn: '2026-12-25',
    intro:
      'The value of a suit decides which court can hear it. Section 50 says how to find that value when no other rule does. Usually it is the same value you used for the court fee, but there are two exceptions.',
    clauses: [
      {
        label: '50(1)',
        heading: 'usually the same value as for the court fee',
        plain:
          'The value used to work out the fee also decides the court. This applies unless this Act or another law sets a different value.',
      },
      {
        label: 'Proviso to 50(1)',
        heading: 'land valued from its revenue or profits',
        plain:
          'Clauses (a), (b) and (c) of section 7(2) value some land from its revenue or profits. That value is only for the fee. The court is decided by the market value of the land.',
      },
      {
        label: '50(2)',
        heading: 'suits with a fixed fee',
        plain:
          'Some suits pay a fixed fee. There, the market value decides the court. If the suit cannot be valued in money, use the amount you state in the plaint.',
      },
    ],
    examples: [
      {
        rule: '50(1)',
        label: 'Same value',
        situation: 'Suit to recover money. Amount claimed',
        suitTypeId: 'money_suit',
        values: { amount: 5_00_000 },
        detail: 'The court is decided by the same amount.',
      },
      {
        rule: 'Proviso to 50(1)',
        label: 'Land with revenue',
        situation: 'Suit for possession of land valued under section 7(2)(b), at 12.5 times its yearly revenue of Rs. 400. Value for the fee',
        suitTypeId: 'possession_other',
        values: { marketValue: 5_000 },
        detail: 'The court is decided by the market value of the land, not by this amount.',
      },
      {
        rule: '50(2)',
        label: 'Fixed fee',
        situation: 'Partition suit by a co-owner in joint possession. Value of the share',
        suitTypeId: 'partition_joint_possession',
        values: { shareValue: 10_00_000 },
        detail: 'The fee is fixed. The court is decided by the market value.',
      },
    ],
    costPage: { href: '/court-fee-calculator/chart', label: 'Karnataka court fees chart' },
  },
];

export function getSectionPage(actSlug: string, slug: string): SectionPageSpec | undefined {
  return SECTION_PAGES.find((page) => page.actSlug === actSlug && page.slug === slug);
}

/** The page for a section id such as "karnataka-court-fees-act-1958/section-24", if it has one. */
export function sectionPageHref(sectionId: string): string | undefined {
  const [actSlug, slug] = sectionId.split('/');
  return getSectionPage(actSlug, slug) ? `/laws/${actSlug}/${slug}` : undefined;
}
