import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
import { PAGE_META } from '@/lib/seo/page-meta';

const { title, description } = PAGE_META['stamp-duty'];

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/stamp-duty-calculator',
  },
};

export default function StampDutyCalculatorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: 'Karnataka Stamp Duty Calculator',
          url: '/stamp-duty-calculator',
          description,
        })}
      />
      {children}
    </>
  );
}
