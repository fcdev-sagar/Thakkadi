import { VERIFICATION, type ToolId } from '@/data/verification';

/** Article structured data for answer pages and blog posts. No FAQ, HowTo or rating markup. */

const SITE_URL = 'https://thakkadi.in';

/** The site's maintainer, as the About page states it: Sagar, an independent developer at filtercoffee.dev. */
const MAINTAINER = {
  '@type': 'Person',
  name: 'Sagar',
  url: `${SITE_URL}/about`,
  jobTitle: 'Independent developer',
  worksFor: { '@type': 'Organization', name: 'filtercoffee.dev', url: 'https://filtercoffee.dev' },
} as const;

export interface ArticleJsonLdOptions {
  readonly headline: string;
  readonly description: string;
  /** Path on the site, such as "/court-fee-calculator/partition-suit". */
  readonly path: string;
  /** ISO date. For answer pages this is the checkedOn date of the tool the page belongs to. */
  readonly dateModified: string;
  /** ISO date the page was first published, when known. */
  readonly datePublished?: string;
}

export function buildArticleSchema({ headline, description, path, dateModified, datePublished }: ArticleJsonLdOptions) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    ...(datePublished && { datePublished }),
    dateModified,
    author: MAINTAINER,
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Thakkadi' },
    mainEntityOfPage: `${SITE_URL}${path}`,
    image: `${SITE_URL}/opengraph-image`,
    inLanguage: 'en-IN',
  };
}

const TOOL_BY_TAG: Readonly<Record<string, ToolId>> = {
  'court-fees': 'court-fee',
  limitation: 'limitation',
  'stamp-duty': 'stamp-duty',
};

/** A post about a tool is as fresh as that tool's last check; any other post uses its own dates. */
export function blogDateModified(post: { tags: readonly string[]; date: string; updated?: string }): string {
  const tool = post.tags.map((tag) => TOOL_BY_TAG[tag]).find((id): id is ToolId => id !== undefined);
  return tool ? VERIFICATION[tool].checkedOn : post.updated ?? post.date;
}
