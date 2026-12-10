import { REGISTRATION_FEE_RUPEES_PER_THOUSAND } from '../constants/rates';

/** Rs 20 for every Rs 1,000 or part thereof (2%), notification RD/46/MNMU/2025. */
export function computeRegistrationFee(value: number): number {
  return Math.ceil(value / 1000) * REGISTRATION_FEE_RUPEES_PER_THOUSAND;
}
