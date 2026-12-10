import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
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
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: 'Limitation Period Calculator',
          url: '/limitation-calculator',
          description,
        })}
      />
      {children}
    </>
  );
}
