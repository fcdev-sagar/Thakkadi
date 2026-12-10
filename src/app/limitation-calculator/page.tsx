import CalculatorFrame from '@/components/shared/CalculatorFrame';
import LimitationCalculatorClient from '@/components/limitation/LimitationCalculatorClient';

export default function LimitationCalculatorPage() {
  return (
    <CalculatorFrame kind="limitation">
      <LimitationCalculatorClient />
    </CalculatorFrame>
  );
}
