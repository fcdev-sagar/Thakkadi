import type { RefundResult, RefundScenario } from '@/types/court-fee';

export type ExtendedRefundScenario =
  | RefundScenario
  | 'suit_settled_before_evidence'
  | 'appeal_time_barred';

interface RefundRule {
  readonly percentage: number;
  readonly description: string;
  readonly legalBasis: string;
}

const REFUND_RULES: Record<ExtendedRefundScenario, RefundRule> = {
  adr_settlement: {
    percentage: 100,
    description: 'Full refund for settlement through ADR under Sec. 89 CPC (Lok Adalat, Mediation, Arbitration, Conciliation)',
    legalBasis: 'Sec 66(1), as amended by Karnataka Act 37 of 2020 (from 31 July 2020)',
  },
  suit_settled_before_evidence: {
    percentage: 100,
    description: 'Full refund when a suit is dismissed as settled out of court or compromised before any evidence is recorded on the merits',
    legalBasis: 'Sec 66(2)(a) and (b), Karnataka Court Fees Act (Karnataka Act 9 of 2015; refund raised to 100% by Karnataka Act 37 of 2020)',
  },
  appeal_before_hearing: {
    percentage: 100,
    description: 'Full refund when the appeal is disposed of by agreement of the parties before the hearing starts',
    legalBasis: 'Sec 66(2)(c), Karnataka Court Fees Act (Karnataka Act 9 of 2015; refund raised to 100% by Karnataka Act 37 of 2020)',
  },
  plaint_rejected: {
    percentage: 100,
    description: 'Full refund of the fee paid when a plaint or appeal memorandum is rejected for delay in re-presentation or unpaid deficiency',
    legalBasis: 'Sec 63(1), Karnataka Court Fees Act',
  },
  appeal_time_barred: {
    percentage: 50,
    description: 'Half refund when a memorandum of appeal is rejected on the ground that it was not presented within the limitation period',
    legalBasis: 'Sec 63(2), Karnataka Court Fees Act',
  },
  remand_order: {
    percentage: 100,
    description: 'Full refund of the appeal fee when the whole decree is reversed and the suit is sent back. In other remands, or when a rejected plaint or appeal is ordered to be received, the court may order a refund, but need not. After a remand on second appeal, the refund can also cover the first appeal fee. On a second appeal (Sec. 64(2)), there is no refund if the remand was caused by the appellant\'s own fault, and a smaller one if only part of the case is sent back',
    legalBasis: 'Sec 64(1) and Sec 64(2) with its provisos, Karnataka Court Fees Act',
  },
  mistaken_payment: {
    percentage: 100,
    description: 'Full refund for court fee paid by mistake or inadvertence',
    legalBasis: 'Sec 67, Karnataka Court Fees Act',
  },
};

export const REFUND_SCENARIOS: readonly {
  value: RefundScenario;
  label: string;
}[] = [
  { value: 'adr_settlement', label: 'ADR Settlement (Lok Adalat, Mediation, etc.)' },
  { value: 'suit_settled_before_evidence' as unknown as RefundScenario, label: 'Suit Settled Out of Court or Compromised Before Evidence' },
  { value: 'appeal_before_hearing', label: 'Appeal Disposed of by Agreement Before Hearing' },
  { value: 'plaint_rejected', label: 'Plaint or Appeal Rejected (Delay in Re-presentation / Unpaid Deficiency)' },
  { value: 'appeal_time_barred' as unknown as RefundScenario, label: 'Appeal Rejected as Time-Barred (Limitation)' },
  { value: 'remand_order', label: 'Remand Order (Appeal)' },
  { value: 'mistaken_payment', label: 'Mistaken / Erroneous Payment' },
];

export function calculateRefund(input: {
  readonly scenario: ExtendedRefundScenario;
  readonly feesPaid: number;
}): RefundResult {
  const rule = REFUND_RULES[input.scenario];
  const refundAmount = Math.round(input.feesPaid * (rule.percentage / 100));

  return {
    refundPercentage: rule.percentage,
    refundAmount,
    description: rule.description,
    legalBasis: rule.legalBasis,
  };
}
