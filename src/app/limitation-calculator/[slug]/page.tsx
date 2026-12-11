import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LimitationAnswerPage from '@/components/answers/LimitationAnswerPage';
import { LIMITATION_ANSWERS, getLimitationAnswer } from '@/data/answers/limitation-answers';
import { getLimitationAnswerModel } from '@/lib/answers/limitation-model';
import '@/styles/answers.css';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LIMITATION_ANSWERS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const spec = getLimitationAnswer(slug);
  if (!spec) return {};
  const path = `/limitation-calculator/${slug}`;
  return {
    title: spec.metaTitle,
    description: spec.metaDescription,
    alternates: { canonical: path },
    openGraph: { type: 'article', title: spec.metaTitle, description: spec.metaDescription, url: path },
  };
}

export default async function LimitationAnswerRoute({ params }: PageProps) {
  const { slug } = await params;
  const model = getLimitationAnswerModel(slug);
  if (!model) notFound();
  return <LimitationAnswerPage model={model} />;
}
