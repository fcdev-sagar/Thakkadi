import type { RefundInput, RefundResult, RefundScenario } from '@/types/court-fee';

interface RefundRule {
  readonly percentage: number;
  readonly description: string;
  readonly legalBasis: string;
}

const REFUND_RULES: Record<RefundScenario, RefundRule> = {
  adr_settlement: {
    percentage: 100,
    description: 'Full refund for settlement through ADR (Lok Adalat, Mediation, Arbitration, Conciliation)',
    legalBasis: 'Sec 66(1), as amended by Karnataka Act 37 of 2020 (from 31 July 2020)',
  },
  appeal_before_hearing: {
    percentage: 100,
    description: 'Full refund when the appeal is disposed of by agreement of the parties before the hearing starts',
    legalBasis: 'Sec 66(2)(c), Karnataka Court Fees Act',
  },
  plaint_rejected: {
    percentage: 100,
    description: 'Full refund of the fee paid when a plaint or appeal memorandum is rejected for delay in re-presentation or unpaid deficiency',
    legalBasis: 'Sec 63(1), Karnataka Court Fees Act',
  },
  remand_order: {
    percentage: 100,
    description: 'Full refund of appeal fee on remand order',
    legalBasis: 'Karnataka Court Fees Act',
  },
  mistaken_payment: {
    percentage: 100,
    description: 'Full refund for mistaken or erroneous payment',
    legalBasis: 'Karnataka Court Fees Act',
  },
};

export const REFUND_SCENARIOS: readonly {
  value: RefundScenario;
  label: string;
}[] = [
  { value: 'adr_settlement', label: 'ADR Settlement (Lok Adalat, Mediation, etc.)' },
  { value: 'appeal_before_hearing', label: 'Appeal Disposed of by Agreement Before Hearing' },
  { value: 'plaint_rejected', label: 'Plaint or Appeal Rejected (Delay in Re-presentation / Unpaid Deficiency)' },
  { value: 'remand_order', label: 'Remand Order (Appeal)' },
  { value: 'mistaken_payment', label: 'Mistaken / Erroneous Payment' },
];

export function calculateRefund(input: RefundInput): RefundResult {
  const rule = REFUND_RULES[input.scenario];
  const refundAmount = Math.round(input.feesPaid * (rule.percentage / 100));

  return {
    refundPercentage: rule.percentage,
    refundAmount,
    description: rule.description,
    legalBasis: rule.legalBasis,
  };
}
