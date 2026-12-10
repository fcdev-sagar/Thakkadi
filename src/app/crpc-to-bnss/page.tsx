import type { Metadata } from 'next';
import PairPage from '@/components/converter/PairPage';
import { PAIR_COPY } from '@/data/converter/pair-copy';

const COPY = PAIR_COPY['crpc-bnss'];

export const metadata: Metadata = {
  title: COPY.title,
  description: COPY.description,
  alternates: { canonical: '/crpc-to-bnss' },
};

export default function Page() {
  return <PairPage pair="crpc-bnss" />;
}
