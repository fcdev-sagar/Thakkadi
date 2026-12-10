import type { MetadataRoute } from 'next';
import { getAllActSlugs } from '@/data/laws';
import { getAllPosts } from '@/lib/blog/parser';
import { VERIFICATION } from '@/data/verification';
import { PAIR_CONFIG, PAIR_IDS } from '@/lib/converter/config';
import { SECTION_CONTENT } from '@/data/converter/sections';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://thakkadi.in';

  const actSlugs = getAllActSlugs();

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
      url: `${baseUrl}/limitation-calculator/rules`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/court-fee-calculator/rules`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/laws`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...actSlugs.map((slug) => ({
      url: `${baseUrl}/laws/${slug}`,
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
