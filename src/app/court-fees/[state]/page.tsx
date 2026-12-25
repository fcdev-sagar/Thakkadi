import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StatePage from '@/components/court-fees/StatePage';
import { getPublishedState, getPublishedStates } from '@/lib/court-fees/states';
import { courtFeeSocial } from '../social';

interface PageProps {
  params: Promise<{ state: string }>;
}

// Only published states are built. Anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedStates().map((state) => ({ state: state.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { state: slug } = await params;
  const state = getPublishedState(slug);
  if (!state) return { title: 'Not Found' };
  return {
    title: state.metaTitle,
    description: state.metaDescription,
    alternates: { canonical: `/court-fees/${state.slug}` },
    ...courtFeeSocial(state.metaTitle, state.metaDescription, `/court-fees/${state.slug}`),
  };
}

export default async function StateCourtFeePage({ params }: PageProps) {
  const { state: slug } = await params;
  const state = getPublishedState(slug);
  if (!state) notFound();
  return <StatePage state={state} />;
}
