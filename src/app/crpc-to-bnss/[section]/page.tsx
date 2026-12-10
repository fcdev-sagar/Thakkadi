import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SectionPage from '@/components/converter/SectionPage';
import { sectionContentFor, sectionSlugs } from '@/data/converter/sections';

const PAIR = 'crpc-bnss';

export const dynamicParams = false;

export function generateStaticParams() {
  return sectionSlugs(PAIR).map((section) => ({ section }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const content = sectionContentFor(PAIR, (await params).section);
  if (!content) return {};
  return {
    title: content.title,
    description: content.description,
    alternates: { canonical: `/crpc-to-bnss/${content.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const content = sectionContentFor(PAIR, (await params).section);
  if (!content) notFound();
  return <SectionPage content={content} />;
}
