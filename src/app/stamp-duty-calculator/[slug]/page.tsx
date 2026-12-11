import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StampDutyAnswerPage from '@/components/answers/StampDutyAnswerPage';
import { STAMP_DUTY_ANSWERS } from '@/data/answers/stamp-duty-answers';
import { getStampAnswerModel } from '@/lib/answers/stamp-duty-model';
import '@/styles/answers.css';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return STAMP_DUTY_ANSWERS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const spec = STAMP_DUTY_ANSWERS.find((a) => a.slug === slug);
  if (!spec) return {};
  const path = `/stamp-duty-calculator/${slug}`;
  return {
    title: spec.metaTitle,
    description: spec.metaDescription,
    alternates: { canonical: path },
    openGraph: { type: 'article', title: spec.metaTitle, description: spec.metaDescription, url: path },
  };
}

export default async function StampDutyAnswerRoute({ params }: PageProps) {
  const { slug } = await params;
  const model = getStampAnswerModel(slug);
  if (!model) notFound();
  return <StampDutyAnswerPage model={model} />;
}
