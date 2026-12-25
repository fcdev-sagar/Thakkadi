import type { MetadataRoute } from 'next';
import { LEGAL_ACTS } from '@/data/laws/acts';
import { SECTION_PAGES } from '@/data/laws/section-pages';
import { getAllPosts } from '@/lib/blog/parser';
import { VERIFICATION } from '@/data/verification';
import { COURT_FEE_ANSWERS } from '@/data/answers/court-fee-answers';
import { LIMITATION_ANSWERS } from '@/data/answers/limitation-answers';
import { STAMP_DUTY_ANSWERS } from '@/data/answers/stamp-duty-answers';
import { getPublishedStates } from '@/lib/court-fees/states';
import { PAIR_CONFIG, PAIR_IDS } from '@/lib/converter/config';
import { SECTION_CONTENT } from '@/data/converter/sections';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://thakkadi.in';
  const stateCheckedOn = (id: string) => VERIFICATION[id as keyof typeof VERIFICATION].checkedOn;
  // The hub changes whenever any page it lists is checked again. ISO dates sort as text.
  const hubCheckedOn = [VERIFICATION['court-fee'].checkedOn, ...getPublishedStates().map((s) => stateCheckedOn(s.verificationId))]
    .sort()
    .at(-1);

  return [
    {
      url: baseUrl,
      changeFrequency: 'monthly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/limitation-calculator`,
      lastModified: VERIFICATION['limitation'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/court-fee-calculator`,
      lastModified: VERIFICATION['court-fee'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/court-fees`,
      lastModified: hubCheckedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...getPublishedStates().map((state) => ({
      url: `${baseUrl}/court-fees/${state.slug}`,
      lastModified: stateCheckedOn(state.verificationId),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/stamp-duty-calculator`,
      lastModified: VERIFICATION['stamp-duty'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...PAIR_IDS.map((id) => ({
      url: `${baseUrl}/${PAIR_CONFIG[id].slug}`,
      lastModified: VERIFICATION[id].checkedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...SECTION_CONTENT.map((c) => ({
      url: `${baseUrl}/${PAIR_CONFIG[c.pair].slug}/${c.slug}`,
      lastModified: VERIFICATION[c.pair].checkedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/consumer-court-fee-calculator`,
      lastModified: VERIFICATION['consumer-fee'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/drt-fee-calculator`,
      lastModified: VERIFICATION['drt-fee'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/money-recovery-calculator`,
      lastModified: VERIFICATION['money-recovery'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/court-fee-calculator/chart`,
      lastModified: VERIFICATION['court-fee'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...COURT_FEE_ANSWERS.map((answer) => ({
      url: `${baseUrl}/court-fee-calculator/${answer.slug}`,
      lastModified: VERIFICATION['court-fee'].checkedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...LIMITATION_ANSWERS.map((answer) => ({
      url: `${baseUrl}/limitation-calculator/${answer.slug}`,
      lastModified: VERIFICATION['limitation'].checkedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...STAMP_DUTY_ANSWERS.map((answer) => ({
      url: `${baseUrl}/stamp-duty-calculator/${answer.slug}`,
      lastModified: VERIFICATION['stamp-duty'].checkedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: `${baseUrl}/limitation-calculator/rules`,
      lastModified: VERIFICATION['limitation'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/court-fee-calculator/rules`,
      lastModified: VERIFICATION['court-fee'].checkedOn,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/laws`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...LEGAL_ACTS.map((act) => ({
      url: `${baseUrl}/laws/${act.id}`,
      lastModified: act.lastVerified,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...SECTION_PAGES.map((page) => ({
      url: `${baseUrl}/laws/${page.actSlug}/${page.slug}`,
      lastModified: page.textCheckedOn,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    {
      url: `${baseUrl}/blog`,
    },
    ...getAllPosts().map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updated ?? post.date,
    })),
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/feedback`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
