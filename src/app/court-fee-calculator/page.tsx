import CalculatorFrame from '@/components/shared/CalculatorFrame';
import CourtFeeCalculatorClient from '@/components/court-fee/CourtFeeCalculatorClient';

export default function CourtFeeCalculatorPage() {
  return (
    <CalculatorFrame kind="court-fee">
      <CourtFeeCalculatorClient />
    </CalculatorFrame>
  );
}
