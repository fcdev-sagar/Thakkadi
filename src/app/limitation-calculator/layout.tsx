import type { Metadata } from 'next';
import { PAGE_META } from '@/lib/seo/page-meta';

const { title, description } = PAGE_META['limitation'];

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/limitation-calculator',
  },
};

export default function LimitationCalculatorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
