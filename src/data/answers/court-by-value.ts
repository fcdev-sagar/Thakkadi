import type { CourtByValue } from './types';
import { COURTS_SOURCE_LABEL, JUNIOR_JUDGE_LIMIT, SMALL_CAUSES_LIMIT_BENGALURU, SMALL_CAUSES_LIMIT_ELSEWHERE } from '@/data/karnataka-courts';

/**
 * Court-by-value guidance for Karnataka answer pages. Every figure comes from data/karnataka-courts.ts.
 * Used only for suits valued by their money or property value. Left off pages where the court depends on something else
 * (probate, succession certificates, appeals, review applications, eviction).
 */

const SOURCE = { label: COURTS_SOURCE_LABEL };

const COMMERCIAL_NOTE =
  'A commercial dispute of Rs. 3,00,000 or more goes to a Commercial Court instead. We found no higher value set by Karnataka, but have not confirmed this.';

const SEC_50_NOTE =
  'Under section 50(1), pecuniary jurisdiction follows the court-fee valuation, unless another rule fixes a separate jurisdictional value. For urban property suits under sections 24(b), 26(a) and 28, jurisdiction follows that half market value. Section 50(1) has an exception for land valued under section 7(2)(a) to (c). There, jurisdiction follows its market value. Where the court fee is a fixed amount, section 50(2) uses the market value instead.';

const COMMERCIAL_LAND_NOTE =
  'A commercial dispute about land or a building is valued differently for the Commercial Court. It uses the full market value (section 12(1)(c)).';

/** A plain money claim. The Small Causes Court takes it only if its Act does not except this kind of suit. */
export const MONEY_COURT_BY_VALUE: CourtByValue = {
  rows: [
    { valueUpTo: SMALL_CAUSES_LIMIT_ELSEWHERE, court: 'Court of Small Causes (where established, else Civil Judge)' },
    { valueUpTo: JUNIOR_JUDGE_LIMIT, court: 'Civil Judge (formerly Junior Division)' },
    { valueUpTo: null, court: 'Senior Civil Judge' },
  ],
  bengaluruCity: `In Bengaluru city the Court of Small Causes hears suits up to Rs. ${SMALL_CAUSES_LIMIT_BENGALURU.toLocaleString('en-IN')}. Above that, the City Civil Court hears the suit, whatever its value.`,
  notes: [
    'Outside Bengaluru city, Small Causes Courts sit only where established; elsewhere the Civil Judge hears those claims.',
    'The Small Causes Court hears only the kinds of suit its Act does not except. Check the Schedule to that Act.',
    COMMERCIAL_NOTE,
  ],
  source: SOURCE,
};

/** Other suits valued by property or plaint value. Small Causes is not listed, because its Act excepts many of these suits. */
export const SUIT_COURT_BY_VALUE: CourtByValue = {
  rows: [
    { valueUpTo: JUNIOR_JUDGE_LIMIT, court: 'Civil Judge (formerly Junior Division)' },
    { valueUpTo: null, court: 'Senior Civil Judge' },
  ],
  bengaluruCity: 'In Bengaluru city the City Civil Court hears civil suits of any value. The exceptions are suits for the Small Causes Court or the High Court.',
  notes: [
    SEC_50_NOTE,
    'Some small suits of certain kinds go to a Court of Small Causes where established. Check the Schedule to its Act.',
    COMMERCIAL_NOTE,
    COMMERCIAL_LAND_NOTE,
  ],
  source: SOURCE,
};
