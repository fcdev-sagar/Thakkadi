import type { Metadata } from 'next';
import CalculatorFrame from '@/components/shared/CalculatorFrame';
import StampDutyCalculatorClient from '@/components/stamp-duty/StampDutyCalculatorClient';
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

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: 'Karnataka Stamp Duty Calculator',
          url: '/stamp-duty-calculator',
          description,
        })}
      />
      <CalculatorFrame kind="stamp-duty">
        <StampDutyCalculatorClient />
      </CalculatorFrame>
    </>
  );
}
