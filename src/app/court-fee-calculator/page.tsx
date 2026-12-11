import type { Metadata } from 'next';
import CalculatorFrame from '@/components/shared/CalculatorFrame';
import CourtFeeCalculatorClient from '@/components/court-fee/CourtFeeCalculatorClient';
import JsonLd from '@/components/seo/JsonLd';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
import { PAGE_META } from '@/lib/seo/page-meta';

const { title, description } = PAGE_META['court-fee'];

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/court-fee-calculator',
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: 'Karnataka Court Fee Calculator',
          url: '/court-fee-calculator',
          description,
        })}
      />
      <CalculatorFrame kind="court-fee">
        <CourtFeeCalculatorClient />
      </CalculatorFrame>
    </>
  );
}
