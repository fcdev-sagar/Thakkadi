import { INSTRUMENTS } from '@/lib/stamp-duty/constants/instruments';
import { SUIT_TYPES } from '@/lib/court-fee/constants/suit-categories';

/**
 * Titles and descriptions for the calculator and Act pages.
 * Counts come from the engine data, so a title never promises more than the tool does.
 * Titles get " | Thakkadi" added by the root layout, so the page part stays short.
 */

export const TITLE_SUFFIX = ' | Thakkadi';
export const MAX_TITLE_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 155;

export const PAGE_META = {
  'court-fee': {
    title: `Court Fee Calculator Karnataka - ${SUIT_TYPES.length} Suit Types`,
    description:
      'Free Karnataka court fees calculator. Pick the suit type, enter the value, get the fee under the 1958 Act with its section. Includes a refund estimate.',
  },
  limitation: {
    title: 'Limitation Period Calculator India - Deadlines',
    description:
      'Free India limitation calculator for filing deadlines. Last date for suits, appeals, cheque bounce & consumer cases, with certified-copy exclusion.',
  },
  'stamp-duty': {
    title: 'Stamp Duty Calculator Karnataka - Registration',
    description: `Karnataka stamp duty & 2% registration fee calculator for ${INSTRUMENTS.length} kinds of deed. Includes Bengaluru/BBMP cess & surcharge for sale, gift & lease deeds.`,
  },
  'consumer-fee': {
    title: 'Consumer Court Fee Calculator - Fees by Value',
    description:
      'Consumer court fees under the 2023 table, which commission hears your complaint, time limits and how to file on e-Jagriti. Enter the value you paid.',
  },
  'drt-fee': {
    title: 'DRT Fee Calculator - DRT, DRAT and SARFAESI',
    description:
      'DRT court fees for a recovery application, appeal to the DRAT and SARFAESI section 17 and 18, with deposits and time limits. Enter the debt.',
  },
  'money-recovery': {
    title: 'Money Recovery Suit Court Fee Karnataka',
    description:
      'Add up your claim with interest, then see the Karnataka court fee, which court to file in and the 3 year time limit for a money recovery suit.',
  },
  'court-fee-act': {
    // People search for "court fee and suit valuation"; the page heading keeps the official name.
    title: 'Karnataka Court Fee and Suit Valuation Act, 1958: PDF',
    description:
      'Karnataka Court Fee and Suit Valuation Act, 1958: the Schedule I fee table, key sections such as 24, 35 and 49, and the Act as a PDF download.',
  },
} as const;
