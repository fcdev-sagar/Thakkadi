import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CourtFeeAnswerPage from '@/components/answers/CourtFeeAnswerPage';
import { COURT_FEE_ANSWERS } from '@/data/answers/court-fee-answers';
import { getCourtFeeAnswerModel } from '@/lib/answers/court-fee-model';
import '@/styles/answers.css';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return COURT_FEE_ANSWERS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const spec = COURT_FEE_ANSWERS.find((a) => a.slug === slug);
  if (!spec) return {};
  const path = `/court-fee-calculator/${slug}`;
  return {
    title: spec.metaTitle,
    description: spec.metaDescription,
    alternates: { canonical: path },
    openGraph: { type: 'article', title: spec.metaTitle, description: spec.metaDescription, url: path },
  };
}

export default async function CourtFeeAnswerRoute({ params }: PageProps) {
  const { slug } = await params;
  const model = getCourtFeeAnswerModel(slug);
  if (!model) notFound();
  return <CourtFeeAnswerPage model={model} />;
}
