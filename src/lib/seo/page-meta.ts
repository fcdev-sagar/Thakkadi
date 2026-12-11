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

export const COURT_FEE_ACT_TITLE = 'Karnataka Court Fees and Suits Valuation Act, 1958';

export const PAGE_META = {
  'court-fee': {
    title: `Court Fee Calculator Karnataka - ${SUIT_TYPES.length} Suit Types`,
    description:
      'Free Karnataka court fees calculator. Pick the suit type, enter the value, get the fee under the 1958 Act with its section. Includes a refund estimate.',
  },
  limitation: {
    title: 'Limitation Period Calculator - Suits and Appeals',
    description:
      'Free limitation calculator for India. Find the last date to file a suit, cheque bounce complaint, consumer complaint or appeal, with the section.',
  },
  'stamp-duty': {
    title: 'Stamp Duty Calculator Karnataka - Sale and Gift',
    description: `Free Karnataka stamp duty calculator for ${INSTRUMENTS.length} kinds of deed. Works out stamp duty, additional duty, surcharge and, where confirmed, the registration fee.`,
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
    title: COURT_FEE_ACT_TITLE,
    description:
      'Read the Karnataka Court Fees and Suits Valuation Act, 1958 section by section, or download the Act as a PDF. Work out your fee with the calculator.',
  },
} as const;
