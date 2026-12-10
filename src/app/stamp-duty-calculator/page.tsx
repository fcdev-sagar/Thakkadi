import CalculatorFrame from '@/components/shared/CalculatorFrame';
import StampDutyCalculatorClient from '@/components/stamp-duty/StampDutyCalculatorClient';

export default function StampDutyCalculatorPage() {
  return (
    <CalculatorFrame kind="stamp-duty">
      <StampDutyCalculatorClient />
    </CalculatorFrame>
  );
}
