import type { StampDutyInput } from '@/types/stamp-duty';
import { FAMILY_MEMBERS } from '@/lib/stamp-duty/constants/families';
import type { AnswerTrap } from './types';

/**
 * One entry per Karnataka stamp duty answer page.
 * No rupee figure is typed here. Every figure on a page comes from the stamp duty engine
 * through the example inputs below.
 */

export interface StampExampleSpec {
  /** Plain words for the row. No figures. */
  readonly label: string;
  readonly input: StampDutyInput;
}

export interface StampAnswerSpec {
  readonly slug: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly searchWording: readonly string[];
  /** Plain name of the document and case, used in the answer line. */
  readonly caseName: string;
  /** Position in `examples` of the typical case shown in the answer line and used for the calculator link. */
  readonly headlineIndex: number;
  readonly examples: readonly StampExampleSpec[];
  readonly rule: readonly string[];
  /** Words for the article, for example "Article 28". Must contain the engine's article number. */
  readonly sectionRef: string;
  readonly trap?: AnswerTrap;
  readonly related: readonly string[];
}

const ACT_SOURCE = {
  label: 'Karnataka Stamp Act, 1957 (DPAL consolidated up to Act 30 of 2025)',
  url: 'https://dpal.karnataka.gov.in/uploads/media_to_upload1795258890.pdf',
} as const;

const PROPERTY = 50_00_000;

export const STAMP_DUTY_ANSWERS: readonly StampAnswerSpec[] = [
  {
    slug: 'gift-deed',
    metaTitle: 'Stamp Duty on Gift Deed in Karnataka',
    metaDescription: 'Stamp duty on a gift deed in Karnataka: a fixed duty for family members by place, and the full rate for others, with cess and surcharge. Worked examples.',
    h1: 'Stamp duty on a gift deed in Karnataka',
    searchWording: ['stamp duty on gift deed', 'gift deed stamp duty karnataka', 'stamp duty and registration charges on gift deed in karnataka'],
    caseName: 'gift deed of property to a family member in Greater Bengaluru or a city corporation',
    headlineIndex: 0,
    examples: [
      { label: 'Family member, Greater Bengaluru or a city corporation', input: { instrumentId: 'gift_deed', propertyValue: PROPERTY, place: 'city', isFamilyRelation: true, inBmrda: false } },
      { label: 'Family member, municipal council or town panchayat outside the Bengaluru region (BMRDA)', input: { instrumentId: 'gift_deed', propertyValue: PROPERTY, place: 'town', isFamilyRelation: true, inBmrda: false } },
      { label: 'Family member, village outside the Bengaluru region', input: { instrumentId: 'gift_deed', propertyValue: PROPERTY, place: 'village', isFamilyRelation: true, inBmrda: false } },
      { label: 'Not a family member, Greater Bengaluru or a city corporation', input: { instrumentId: 'gift_deed', propertyValue: PROPERTY, place: 'city', isFamilyRelation: false } },
    ],
    rule: [
      'A gift deed of property between family members pays a fixed duty under Article 28(b).',
      'The fixed duty depends on where the property is, not on its value.',
      'A gift to anyone else pays the full rate on the market value, under Article 28(a).',
      'Cess and surcharge are added to the duty. They apply to the fixed duty too.',
    ],
    sectionRef: 'Article 28',
    trap: {
      text: `Family has a fixed meaning in the Act: ${FAMILY_MEMBERS.gift} Some websites disagree about brothers and sisters. The Act lists them.`,
      sources: [
        { ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 28, Explanation to clause (b)' },
        { label: 'Thakkadi competitor audit, 10 December 2026: sources disagree on siblings' },
      ],
    },
    related: ['partition-deed', 'sale-agreement', 'power-of-attorney', 'mortgage'],
  },
  {
    slug: 'rent-agreement',
    metaTitle: 'Stamp Duty on Rent Agreement in Karnataka',
    metaDescription: 'Stamp duty on a rent or lease agreement in Karnataka by lease term, on rent plus premium. Residential and commercial examples from the Act.',
    h1: 'Stamp duty on a rent agreement in Karnataka',
    searchWording: ['stamp duty on rent agreement', 'rent agreement stamp duty karnataka', 'lease agreement stamp duty in karnataka'],
    caseName: 'rent agreement for a home for one year or less',
    headlineIndex: 0,
    examples: [
      { label: 'Home, one year or less', input: { instrumentId: 'lease_short_term', leaseTermYears: 1, leaseUse: 'residential', annualRent: 2_40_000, premium: 1_00_000 } },
      { label: 'Shop or office, one year or less', input: { instrumentId: 'lease_short_term', leaseTermYears: 1, leaseUse: 'commercial', annualRent: 2_40_000, premium: 0 } },
      { label: 'Over one year, up to the next band', input: { instrumentId: 'lease_short_term', leaseTermYears: 5, annualRent: 3_00_000, premium: 0 } },
      { label: 'Long lease with a premium', input: { instrumentId: 'lease_short_term', leaseTermYears: 15, annualRent: 6_00_000, premium: 5_00_000 } },
      { label: 'Longer lease', input: { instrumentId: 'lease_short_term', leaseTermYears: 25, annualRent: 6_00_000, premium: 0 } },
    ],
    rule: [
      'Article 30(1) sets the duty on a lease. The rate goes up with the lease term.',
      'The duty is charged on average yearly rent plus any premium, fine, advance or refundable security deposit.',
      'A lease for one year or less on a home has a maximum duty. A shop or office does not.',
      'A lease above 30 years, or in perpetuity, pays like a sale deed.',
      'Use the long-term lease option in the calculator for a lease above 30 years or in perpetuity.',
    ],
    sectionRef: 'Article 30(1)',
    trap: {
      text: 'The base includes average yearly rent, premium, fine, advance and refundable security deposit. Counting rent alone gives a lower duty than the Act requires.',
      sources: [{ ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 30(1)' }],
    },
    related: ['sale-agreement', 'mortgage', 'gift-deed', 'power-of-attorney'],
  },
  {
    slug: 'sale-agreement',
    metaTitle: 'Stamp Duty on Sale Agreement in Karnataka',
    metaDescription: 'Stamp duty on an agreement to sell in Karnataka, with and without possession of the property. Worked examples from Article 5(e).',
    h1: 'Stamp duty on a sale agreement in Karnataka',
    searchWording: ['stamp duty on agreement to sell karnataka', 'sale agreement stamp duty karnataka', 'stamp duty on sale agreement'],
    caseName: 'agreement to sell where the buyer does not get possession',
    headlineIndex: 1,
    examples: [
      { label: 'Buyer gets possession', input: { instrumentId: 'agreement_to_sell_with_possession', propertyValue: PROPERTY, place: 'city' } },
      { label: 'Buyer does not get possession', input: { instrumentId: 'agreement_to_sell_without_possession', propertyValue: PROPERTY, place: 'city' } },
      { label: 'Buyer does not get possession, low price', input: { instrumentId: 'agreement_to_sell_without_possession', propertyValue: 50_000, place: 'city' } },
    ],
    rule: [
      'Article 5(e) sets the duty on an agreement to sell. It depends on whether the buyer gets possession.',
      'If the buyer gets possession, the duty is the same as on a sale deed, on market value.',
      'Without possession, the duty is a small rate on the sale price, with a minimum.',
      'Explanation II to Article 5(e) allows set-off on the later sale deed.',
      'Duty paid on the agreement is adjusted against the sale deed duty.',
      'This applies only if the sale deed is between the same parties.',
    ],
    sectionRef: 'Article 5(e)',
    trap: {
      text: 'Giving possession in the agreement changes the duty from a small rate to the full sale deed rate. A separate power of attorney from the seller to the buyer for the property matters too. If the agreement refers to it, possession counts as given (Explanation I to Article 5(e)). Check both before you buy the stamp paper.',
      sources: [{ ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 5(e)(i), (ii) and Explanations I and II' }],
    },
    related: ['rent-agreement', 'mortgage', 'power-of-attorney', 'gift-deed'],
  },
  {
    slug: 'partition-deed',
    metaTitle: 'Stamp Duty on Partition Deed in Karnataka',
    metaDescription: 'Stamp duty on a partition deed in Karnataka: a fixed amount per share, by place. Worked examples for non-agricultural and agricultural land.',
    h1: 'Stamp duty on a partition deed in Karnataka',
    searchWording: ['stamp duty on partition deed', 'partition deed stamp duty karnataka', 'stamp duty for partition of property in karnataka'],
    caseName: 'partition deed of non-agricultural property between two shareholders in a city',
    headlineIndex: 0,
    examples: [
      { label: 'Non-agricultural, city', input: { instrumentId: 'partition_non_agriculture', shareCount: 2, place: 'city' } },
      { label: 'Non-agricultural, town', input: { instrumentId: 'partition_non_agriculture', shareCount: 3, place: 'town' } },
      { label: 'Non-agricultural, village', input: { instrumentId: 'partition_non_agriculture', shareCount: 3, place: 'village', inUda: false } },
      { label: 'Non-agricultural, village inside an Urban Development Authority', input: { instrumentId: 'partition_non_agriculture', shareCount: 3, place: 'village', inUda: true } },
      { label: 'Agricultural land', input: { instrumentId: 'partition_agriculture', shareCount: 3, place: 'village' } },
    ],
    rule: [
      'Article 39 sets a fixed duty for each share in a partition deed.',
      'The duty does not depend on the value of the property.',
      'For non-agricultural property, the amount per share is higher in towns and cities. That covers corporations, Urban Development Authority areas, municipal councils and town panchayats.',
      'Agricultural land pays one amount per share everywhere.',
    ],
    sectionRef: 'Article 39',
    trap: {
      text: 'The amounts per share were raised by Act 04 of 2024. Older pages still show the lower figures.',
      sources: [
        { ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 39 (as amended by Act 04 of 2024)' },
        { label: 'Thakkadi competitor audit, 10 December 2026: older figures still rank' },
      ],
    },
    related: ['gift-deed', 'power-of-attorney', 'sale-agreement', 'mortgage'],
  },
  {
    slug: 'power-of-attorney',
    metaTitle: 'Stamp Duty on Power of Attorney in Karnataka',
    metaDescription: 'Stamp duty on a power of attorney in Karnataka: a general power and a power to sell property. Worked examples from Article 41.',
    h1: 'Stamp duty on a power of attorney in Karnataka',
    searchWording: ['stamp duty on power of attorney', 'power of attorney stamp duty karnataka', 'gpa stamp duty karnataka'],
    caseName: 'general power of attorney to up to five people',
    headlineIndex: 0,
    examples: [
      { label: 'General power, up to 5 attorneys', input: { instrumentId: 'poa_standard', attorneys: 'up_to_5' } },
      { label: 'General power, 6 to 10 attorneys', input: { instrumentId: 'poa_standard', attorneys: 'six_to_ten' } },
      { label: 'Power to sell property, close family member without consideration', input: { instrumentId: 'poa_property_sale', isFamilyRelation: true } },
      { label: 'Power to sell property, for consideration or outside the close family', input: { instrumentId: 'poa_property_sale', isFamilyRelation: false, propertyValue: PROPERTY, place: 'city' } },
    ],
    rule: [
      'Article 41 sets the duty on a power of attorney. It depends on what the power allows.',
      'A general power without authority to sell property pays a fixed duty.',
      'That fixed duty is higher when six to ten attorneys are named.',
      'A family power to sell without consideration pays the same fixed duty as a general power. Article 41(eb) charges the sale deed rate only outside that family list.',
      'A power to sell for money, or outside that family list, pays the sale deed rate.',
      'A power given to a developer for joint development is different. Article 41(ea) sets a lower duty for it.',
      'A power that allows transfer of immovable property must be registered, with or without consideration.',
      'This is Registration Act, section 17(1)(f), added by Karnataka Act 42 of 2025.',
      'Confirm the start date with the sub-registrar.',
    ],
    sectionRef: 'Article 41',
    trap: {
      text: 'Article 41(eb) lists only father, mother, wife, husband, son, daughter, brother and sister. Grandchildren and a daughter-in-law are not on this list. Giving the power for money, coupled with an interest, or outside this list, triggers the full sale deed rate.',
      sources: [{ ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 41(e) and (eb)' }],
    },
    related: ['sale-agreement', 'gift-deed', 'mortgage', 'partition-deed'],
  },
  {
    slug: 'mortgage',
    metaTitle: 'Stamp Duty on Mortgage Deed in Karnataka',
    metaDescription: 'Stamp duty on a mortgage deed in Karnataka, with and without possession, and on a deposit of title deeds. Worked examples with surcharge.',
    h1: 'Stamp duty on a mortgage deed in Karnataka',
    searchWording: ['mortgage deed stamp duty in karnataka', 'karnataka mortgage stamp duty', 'simple mortgage stamp duty in karnataka'],
    caseName: 'mortgage deed where the borrower keeps possession',
    headlineIndex: 1,
    examples: [
      { label: 'Lender gets possession', input: { instrumentId: 'mortgage_with_possession', propertyValue: 20_00_000, place: 'city' } },
      { label: 'Borrower keeps possession', input: { instrumentId: 'mortgage_without_possession', propertyValue: 20_00_000, place: 'city' } },
      { label: 'Deposit of title deeds, small loan', input: { instrumentId: 'deposit_title_deeds', propertyValue: 50_000 } },
      { label: 'Deposit of title deeds, larger loan', input: { instrumentId: 'deposit_title_deeds', propertyValue: 20_00_000 } },
    ],
    rule: [
      'The duty on a mortgage is charged on the amount secured, which is the loan.',
      'If the lender gets possession, Article 34(a) charges the same duty as a sale deed.',
      'If the borrower keeps possession, Article 34(b) charges a small rate.',
      'A loan secured only by depositing the title deeds pays under Article 6(1), with a minimum on smaller loans.',
    ],
    sectionRef: 'Articles 34 and 6(1)',
    trap: {
      text: 'Possession decides the rate. A mortgage with possession pays like a sale deed on the loan. A mortgage without possession pays far less. Surcharge applies to both kinds of mortgage, but cess does not.',
      sources: [{ ...ACT_SOURCE, label: 'Karnataka Stamp Act, Article 34(a) and (b)' }],
    },
    related: ['sale-agreement', 'rent-agreement', 'gift-deed', 'power-of-attorney'],
  },
];

export function getStampDutyAnswer(slug: string): StampAnswerSpec | undefined {
  return STAMP_DUTY_ANSWERS.find((a) => a.slug === slug);
}
