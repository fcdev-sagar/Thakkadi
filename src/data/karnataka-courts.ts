/**
 * Which Karnataka civil court hears a suit, by its value.
 * Sources: Karnataka Civil Courts Act 1964 s.14, 16, 17 (s.17 as amended by Karnataka Act 33 of 2024, from 19 June 2024);
 * Karnataka Small Cause Courts Act 1964 ss.8(2), 9 (from 4 August 2015);
 * Bangalore City Civil Court Act 1979 s.3(3) (from 17 November 1980);
 * Commercial Courts Act 2015 s.2(1)(i) (from 3 May 2018).
 * The Gazette copy of Karnataka Act 33 of 2024 was not downloaded; the wording was read as quoted in a High Court judgment
 * (Baburao v State of Karnataka, 24 September 2025, modified on appeal on 8 July 2026).
 * Whether Karnataka raised the Rs 3 lakh commercial value, or changed the other limits after those dates, is unconfirmed.
 */

export const LAKH = 1_00_000;

export const SMALL_CAUSES_LIMIT_BENGALURU = 2 * LAKH;
export const SMALL_CAUSES_LIMIT_ELSEWHERE = 1 * LAKH;
export const JUNIOR_JUDGE_LIMIT = 15 * LAKH;
export const COMMERCIAL_MINIMUM = 3 * LAKH;

export const COURTS_SOURCE_LABEL =
  'Karnataka Court Fees and Suits Valuation Act 1958 s.50(1) and (2); Karnataka Civil Courts Act 1964 s.17 (as amended by Karnataka Act 33 of 2024, from 19 June 2024); Karnataka Small Cause Courts Act 1964 ss.8(2), 9; Bangalore City Civil Court Act 1979 s.3(3); Commercial Courts Act 2015 s.2(1)(i).';

export type CourtPlace = 'bengaluru-city' | 'elsewhere';

export interface CourtAnswer {
  /** The court by value, in plain words. */
  readonly court: string;
  readonly reason: string;
}

/**
 * The court for a suit of this value.
 * `smallCausesApplies` is true only when the suit type is one the Small Cause Courts Act does not except (a plain money claim usually is not excepted, but check the Schedule).
 */
export function courtForValue(value: number, place: CourtPlace, options: { commercial: boolean; smallCausesApplies: boolean }): CourtAnswer {
  if (options.commercial && value >= COMMERCIAL_MINIMUM) {
    return {
      court: place === 'bengaluru-city' ? 'Commercial Court, Bengaluru' : 'Commercial Court of your district',
      reason: 'A commercial dispute of Rs 3,00,000 or more goes to a Commercial Court. Unless you need urgent interim relief, section 12A of the Commercial Courts Act requires mediation before you file.',
    };
  }
  const answer = civilCourtForValue(value, place, options.smallCausesApplies);
  if (!options.commercial) return answer;
  return { ...answer, reason: `This claim is below Rs 3,00,000, so it does not go to a Commercial Court. ${answer.reason}` };
}

function civilCourtForValue(value: number, place: CourtPlace, smallCausesApplies: boolean): CourtAnswer {
  if (place === 'bengaluru-city') {
    if (smallCausesApplies && value <= SMALL_CAUSES_LIMIT_BENGALURU) {
      return { court: 'Court of Small Causes, Bengaluru', reason: 'In Bengaluru city it hears suits up to Rs 2,00,000 of the kinds its Act does not except. Check the Schedule to that Act.' };
    }
    return { court: 'City Civil Court, Bengaluru', reason: 'In Bengaluru city the City Civil Court hears civil suits of any value. The exceptions are suits for the Small Causes Court or the High Court.' };
  }
  if (smallCausesApplies && value <= SMALL_CAUSES_LIMIT_ELSEWHERE) {
    return {
      court: 'Court of Small Causes (where established, else Civil Judge)',
      reason: 'Outside Bengaluru city a Small Causes Court, where established, hears non-excepted suits up to Rs 1,00,000; elsewhere the Civil Judge hears them. Check the Schedule to that Act.',
    };
  }
  if (value <= JUNIOR_JUDGE_LIMIT) {
    return {
      court: 'Civil Judge (formerly Junior Division)',
      reason: 'This court hears suits up to Rs 15,00,000, since 19 June 2024.',
    };
  }
  return { court: 'Senior Civil Judge', reason: 'This court hears suits above Rs 15,00,000.' };
}
