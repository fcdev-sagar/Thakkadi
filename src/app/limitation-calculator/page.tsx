import JsonLd from '@/components/seo/JsonLd';
import CalculatorFrame from '@/components/shared/CalculatorFrame';
import LimitationCalculatorClient from '@/components/limitation/LimitationCalculatorClient';
import { buildWebApplicationSchema } from '@/lib/seo/json-ld';
import { PAGE_META } from '@/lib/seo/page-meta';

export default function LimitationCalculatorPage() {
  return (
    <>
      <JsonLd
        data={buildWebApplicationSchema({
          name: 'Limitation Period Calculator',
          url: '/limitation-calculator',
          description: PAGE_META.limitation.description,
        })}
      />
      <CalculatorFrame kind="limitation">
        <LimitationCalculatorClient />
      </CalculatorFrame>
    </>
  );
}
