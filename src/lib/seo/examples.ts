import { calculateCourtFee } from '@/lib/court-fee/fee-engine/calculator';
import { calculateStampDuty } from '@/lib/stamp-duty/engine/calculator';
import { calculateLimitation } from '@/lib/limitation/limitation-engine';
import type { StampDutyResult } from '@/types/stamp-duty';
import type { CaseInput, LegalOption } from '@/types/limitation';
import { calculateConsumerFee } from '@/lib/consumer/consumer-fee';
import { calculateDrtFee } from '@/lib/drt/drt-fee';
import { calculateMoneyRecovery } from '@/lib/money-recovery/money-recovery';

/**
 * Worked answers shown as plain text on each calculator page.
 * Every number and date comes from the same engine the calculator uses, so they cannot drift.
 */

export interface WorkedExamples {
  readonly lead: string;
  readonly items: readonly string[];
}

/** Keeps "Rs 5,00,000" and "Art. 20(1)" from splitting across two lines. */
const tidy = (text: string) => text.replace(/\b(Rs|Art\.|Sec|Section|Article) (?=[\dA-Z(])/g, '$1\u00a0');

const finish = (examples: WorkedExamples): WorkedExamples => ({ ...examples, items: examples.items.map(tidy) });

const rs = (amount: number) => `Rs ${Math.round(amount).toLocaleString('en-IN')}`;

function courtFeeSentence(opening: string, suitTypeId: string, values: Record<string, number>): string {
  const result = calculateCourtFee({ suitTypeId, values });
  return `${opening} needs a court fee of ${rs(result.fee)} (${result.section}).`;
}

export function courtFeeExamples(): WorkedExamples {
  return finish({
    lead: 'These fees come from the same engine as the calculator, for suits filed in Karnataka.',
    items: [
      courtFeeSentence('A money suit for Rs 5,00,000 in Karnataka', 'money_suit', { amount: 5_00_000 }),
      courtFeeSentence(
        'A suit for specific performance of a Rs 20,00,000 sale agreement',
        'specific_perf_sale',
        { amount: 20_00_000 },
      ),
      courtFeeSentence(
        'A partition suit by a joint possessor with a Rs 10,00,000 share',
        'partition_joint_possession',
        { shareValue: 10_00_000 },
      ),
    ],
  });
}

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function findOption(input: CaseInput, action: LegalOption['action']): LegalOption {
  const option = calculateLimitation(input).options.find((o) => o.action === action && o.lastDate);
  if (!option?.lastDate) throw new Error(`No dated ${action} option for ${input.courtLevel}`);
  return option;
}

function limitationSentence(subject: string, input: CaseInput, action: LegalOption['action']): string {
  const option = findOption(input, action);
  return `${subject} until ${longDate(option.lastDate as string)}. The limit is ${option.limitationPeriod} under ${option.lawReference}.`;
}

export function limitationExamples(): WorkedExamples {
  return finish({
    lead: 'These dates count from the judgment. They do not add time spent getting a certified copy. Add the copy dates in the calculator to include it.',
    items: [
      limitationSentence(
        'A final civil judgment of a District Court dated 4 March 2025 can be appealed to the High Court',
        { caseType: 'civil', courtLevel: 'district_court', judgmentType: 'final', judgmentDate: '2025-03-04' },
        'appeal',
      ),
      limitationSentence(
        'A final criminal judgment of a Sessions Court dated 10 March 2025 can be appealed to the High Court',
        { caseType: 'criminal', courtLevel: 'sessions_court', judgmentType: 'final', judgmentDate: '2025-03-10' },
        'appeal',
      ),
      limitationSentence(
        'A final civil judgment of a High Court dated 14 February 2025 can go to the Supreme Court by special leave petition',
        { caseType: 'civil', courtLevel: 'high_court', judgmentType: 'final', judgmentDate: '2025-02-14' },
        'slp',
      ),
    ],
  });
}

function stampTotal(result: StampDutyResult): string {
  if (!result.totalExcludesRegistrationFee) {
    return `With additional duty, surcharge and registration fee the total is ${rs(result.totalPayable)}.`;
  }
  const addOns = result.cess > 0 || result.surcharge > 0 ? 'With additional duty and surcharge the' : 'The';
  return `${addOns} total is ${rs(result.totalPayable)}. The registration fee is not included.`;
}

export function stampDutyExamples(): WorkedExamples {
  const sale = calculateStampDuty({ instrumentId: 'sale_deed', propertyValue: 50_00_000, place: 'city' });
  const gift = calculateStampDuty({
    instrumentId: 'gift_deed', propertyValue: 50_00_000, place: 'city', isFamilyRelation: true,
  });
  const lease = calculateStampDuty({
    instrumentId: 'lease_short_term', place: 'city', leaseTermYears: 1, leaseUse: 'residential', annualRent: 2_40_000, premium: 0,
  });
  return finish({
    lead: 'These amounts come from the same engine as the calculator.',
    items: [
      `A sale deed for a Rs 50,00,000 property in Greater Bengaluru pays stamp duty of ${rs(sale.stampDuty)} (${sale.section}). ${stampTotal(sale)}`,
      `A gift deed to a close family member for a Rs 50,00,000 property in Greater Bengaluru pays a fixed stamp duty of ${rs(gift.stampDuty)} (${gift.section}). ${stampTotal(gift)}`,
      `A residential lease for one year, at Rs 2,40,000 average annual rent, pays stamp duty of ${rs(lease.stampDuty)} (${lease.section}). ${stampTotal(lease)}`,
    ],
  });
}

export function consumerFeeExamples(): WorkedExamples {
  const sentence = (value: number) => {
    const r = calculateConsumerFee(value);
    const fee = r.fee === 0 ? 'no fee' : `a fee of ${rs(r.fee)}`;
    return `A complaint where you paid ${rs(value)} for the goods or service needs ${fee} and goes to the ${r.forum} Commission.`;
  };
  return finish({
    lead: 'These consumer court fees come from the 2023 fee table. The fee depends on what you paid, not on the compensation you ask for.',
    items: [sentence(8_00_000), sentence(75_00_000), sentence(3_00_00_000)],
  });
}

export function drtFeeExamples(): WorkedExamples {
  const recovery = (debt: number) => calculateDrtFee('recovery', debt).fee as number;
  const sarfaesi = (id: 'sarfaesi-17-borrower' | 'sarfaesi-17-other') => calculateDrtFee(id, 50_00_000).fee as number;
  return finish({
    lead: 'These DRT court fees come from rule 7(2) of the DRT Procedure Rules, 1993, and rule 13(2) of the SARFAESI rules.',
    items: [
      `A bank recovery application for a debt of Rs 20,00,000 needs a DRT fee of ${rs(recovery(20_00_000))}.`,
      `A bank recovery application for a debt of Rs 50,00,000 needs a DRT fee of ${rs(recovery(50_00_000))}.`,
      `A bank recovery application for a debt of Rs 2,00,00,000 pays the highest fee, ${rs(recovery(2_00_00_000))}.`,
      `A SARFAESI section 17 application for a debt of Rs 50,00,000 needs ${rs(sarfaesi('sarfaesi-17-borrower'))} from the borrower and ${rs(sarfaesi('sarfaesi-17-other'))} from anyone else.`,
    ],
  });
}

export function moneyRecoveryExamples(): WorkedExamples {
  const sentence = (principal: number, ratePercent: number, years: number, place: 'bengaluru-city' | 'elsewhere', where: string) => {
    const r = calculateMoneyRecovery({ principal, ratePercent, years, months: 0, place, commercial: false });
    return `A claim of ${rs(principal)} with interest at ${ratePercent}% a year for ${years} ${years === 1 ? 'year' : 'years'} comes to ${rs(r.totalClaim)}. The Karnataka court fee is ${rs(r.courtFee)}. ${where} it goes to the ${r.court.court}.`;
  };
  return finish({
    lead: 'These money recovery suit court fee figures use simple interest on the claim and the Karnataka money suit fee.',
    items: [
      sentence(1_00_000, 12, 2, 'elsewhere', 'Outside Bengaluru city'),
      sentence(10_00_000, 9, 3, 'elsewhere', 'Outside Bengaluru city'),
      sentence(10_00_000, 9, 3, 'bengaluru-city', 'In Bengaluru city'),
    ],
  });
}

export const EXAMPLES = {
  'court-fee': courtFeeExamples,
  limitation: limitationExamples,
  'stamp-duty': stampDutyExamples,
  'consumer-fee': consumerFeeExamples,
  'drt-fee': drtFeeExamples,
  'money-recovery': moneyRecoveryExamples,
} as const;
