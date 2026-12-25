import { getPublishedStates } from '@/lib/court-fees/states';

export interface FeedbackOption {
  readonly value: string;
  readonly label: string;
}

/** Read on the server and passed to the form, so the state fee data stays out of the browser. */
export const FEEDBACK_CALCULATORS: readonly FeedbackOption[] = [
  { value: '', label: 'General / other' },
  { value: 'limitation', label: 'Limitation Calculator' },
  { value: 'court-fee', label: 'Court Fee Calculator' },
  { value: 'stamp-duty', label: 'Stamp Duty Calculator' },
  ...getPublishedStates().map((state) => ({ value: state.verificationId, label: `Court Fee Calculator: ${state.name}` })),
  { value: 'consumer-fee', label: 'Consumer Court Fee Calculator' },
  { value: 'drt-fee', label: 'DRT Fee Calculator' },
  { value: 'money-recovery', label: 'Money Recovery Calculator' },
  { value: 'ipc-bns', label: 'IPC to BNS converter' },
  { value: 'crpc-bnss', label: 'CrPC to BNSS converter' },
  { value: 'iea-bsa', label: 'Evidence Act to BSA converter' },
];
