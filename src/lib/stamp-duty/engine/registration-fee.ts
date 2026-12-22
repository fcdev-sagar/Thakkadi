import type { RegistrationFeeRule } from '@/types/stamp-duty';
import { REGISTRATION_FEE_RUPEES_PER_THOUSAND } from '../constants/rates';

/**
 * Art. I ad valorem: Rs 20 for every Rs 1,000 or part thereof (2%).
 * Art. III(a)(i) JDA: Rs 2 for every Rs 100 or part thereof (2%).
 * Notification RD/46/MNMU/2025.
 */
export function computeRegistrationFee(
  value: number,
  rule: RegistrationFeeRule = 'two_percent',
): number {
  if (rule === 'two_percent_per_hundred') {
    return Math.ceil(value / 100) * 2;
  }
  return Math.ceil(value / 1000) * REGISTRATION_FEE_RUPEES_PER_THOUSAND;
}
