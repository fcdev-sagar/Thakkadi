import type { Metadata } from 'next';
import PairPage from '@/components/converter/PairPage';
import { PAIR_COPY } from '@/data/converter/pair-copy';

const COPY = PAIR_COPY['iea-bsa'];

export const metadata: Metadata = {
  title: COPY.title,
  description: COPY.description,
  alternates: { canonical: '/iea-to-bsa' },
};

export default function Page() {
  return <PairPage pair="iea-bsa" />;
}
