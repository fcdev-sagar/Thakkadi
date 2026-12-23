/**
 * Sections of an Act that have a page of their own.
 * The section text itself stays in the Act's data file; only the explanation lives here.
 * Fees are never written here: the page works them out with the fee engine.
 */

export interface SectionClause {
  /** Clause letter, such as "a". */
  readonly clause: string;
  readonly heading: string;
  readonly plain: string;
}

export interface SectionExample {
  readonly clause: string;
  /** A few words for the table, which is narrow on a phone. */
  readonly label: string;
  readonly situation: string;
  readonly suitTypeId: string;
  readonly values: Readonly<Record<string, number>>;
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

export const SECTION_PAGES: readonly SectionPageSpec[] = [
  {
    actSlug: 'karnataka-court-fees-act-1958',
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
        clause: 'a',
        heading: 'declaration and possession',
        plain:
          'You ask for a declaration and also for possession of the property the declaration is about. The fee is worked out on the full market value of the property, or on Rs. 1,000 if that is higher.',
      },
      {
        clause: 'b',
        heading: 'declaration and injunction about land or a building',
        plain:
          'You ask for a declaration and also for an injunction that follows from it, about immovable property such as land or a building. The fee is worked out on half the market value of the property, or on Rs. 1,000 if that is higher.',
      },
      {
        clause: 'c',
        heading: 'omitted',
        plain:
          'There is no clause (c) now. Omitted by Act 13 of 1982 with effect from 1 April 1982.',
      },
      {
        clause: 'd',
        heading: 'all other declaration suits',
        plain:
          'This covers the other cases, even where what you ask for cannot be valued in money. The fee is worked out on the amount at which you value the relief in your plaint, or on Rs. 1,000 if that is higher.',
      },
    ],
    examples: [
      {
        clause: 'a',
        label: 'With possession',
        situation: 'Declaration of title and possession of a property. Market value',
        suitTypeId: 'declaration_with_possession',
        values: { marketValue: 8_00_000 },
      },
      {
        clause: 'b',
        label: 'With injunction',
        situation: 'Declaration of title and an injunction about the same property. Market value',
        suitTypeId: 'declaration_with_injunction_immovable',
        values: { marketValue: 8_00_000 },
      },
      {
        clause: 'd',
        label: 'Other cases',
        situation: 'Declaration with no possession and no injunction about property. Value in the plaint',
        suitTypeId: 'declaration_other',
        values: { plaintValue: 60_000 },
      },
    ],
    costPage: { href: '/court-fee-calculator/declaration-suit', label: 'What a declaration suit costs in court fee' },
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
