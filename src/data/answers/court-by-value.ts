import type { CourtByValue } from './types';
import { COURTS_SOURCE_LABEL, JUNIOR_JUDGE_LIMIT, SMALL_CAUSES_LIMIT_BENGALURU, SMALL_CAUSES_LIMIT_ELSEWHERE } from '@/data/karnataka-courts';

/**
 * Court-by-value guidance for Karnataka answer pages. Every figure comes from data/karnataka-courts.ts.
 * Used only for suits valued by their money or property value. Left off pages where the court depends on something else
 * (probate, succession certificates, appeals, review applications, eviction).
 */

const SOURCE = { label: COURTS_SOURCE_LABEL };

const COMMERCIAL_NOTE =
  'A commercial dispute of Rs. 3,00,000 or more goes to a Commercial Court instead. Karnataka has not raised that value, as far as we found.';

/** A plain money claim. The Small Causes Court takes it only if its Act does not except this kind of suit. */
export const MONEY_COURT_BY_VALUE: CourtByValue = {
  rows: [
    { valueUpTo: SMALL_CAUSES_LIMIT_ELSEWHERE, court: 'Court of Small Causes' },
    { valueUpTo: JUNIOR_JUDGE_LIMIT, court: 'Civil Judge (Junior Division)' },
    { valueUpTo: null, court: 'Senior Civil Judge' },
  ],
  bengaluruCity: `In Bengaluru city the Court of Small Causes hears suits up to Rs. ${SMALL_CAUSES_LIMIT_BENGALURU.toLocaleString('en-IN')}. Above that, the City Civil Court hears the suit, whatever its value.`,
  notes: ['The Small Causes Court hears only the kinds of suit its Act does not except. Check the Schedule to that Act.', COMMERCIAL_NOTE],
  source: SOURCE,
};

/** Other suits valued by property or plaint value. Small Causes is not listed, because its Act excepts many of these suits. */
export const SUIT_COURT_BY_VALUE: CourtByValue = {
  rows: [
    { valueUpTo: JUNIOR_JUDGE_LIMIT, court: 'Civil Judge (Junior Division)' },
    { valueUpTo: null, court: 'Senior Civil Judge' },
  ],
  bengaluruCity: 'In Bengaluru city the City Civil Court hears civil suits of any value. The exceptions are suits for the Small Causes Court or the High Court.',
  notes: ['Some small suits of certain kinds go to the Court of Small Causes. Check the Schedule to its Act.', COMMERCIAL_NOTE],
  source: SOURCE,
};
