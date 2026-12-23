import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SectionExplainer from '@/components/laws/SectionExplainer';
import { SECTION_PAGES, getSectionPage } from '@/data/laws/section-pages';
import '@/styles/answers.css';

/** Only the sections listed in SECTION_PAGES have a page. Every other address is a 404. */
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ actSlug: string; sectionSlug: string }>;
}

export function generateStaticParams() {
  return SECTION_PAGES.map((page) => ({ actSlug: page.actSlug, sectionSlug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { actSlug, sectionSlug } = await params;
  const page = getSectionPage(actSlug, sectionSlug);
  if (!page) return {};
  const path = `/laws/${actSlug}/${sectionSlug}`;
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    alternates: { canonical: path },
    openGraph: { type: 'article', title: page.metaTitle, description: page.metaDescription, url: path },
  };
}

export default async function Page({ params }: PageProps) {
  const { actSlug, sectionSlug } = await params;
  const page = getSectionPage(actSlug, sectionSlug);
  if (!page) notFound();
  return <SectionExplainer page={page} />;
}
