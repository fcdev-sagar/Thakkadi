import type { CourtByValue } from '@/data/answers/types';
import { rupees } from './format';

/** Plain sentences for the "Which court to file in" section, outside Bengaluru city. */
export function courtByValueSentences(cbv: CourtByValue): string[] {
  let previous: number | null = null;
  return cbv.rows.map((row) => {
    const range =
      previous === null
        ? row.valueUpTo === null ? 'any value' : `up to ${rupees(row.valueUpTo)}`
        : row.valueUpTo === null ? `above ${rupees(previous)}` : `above ${rupees(previous)} and up to ${rupees(row.valueUpTo)}`;
    previous = row.valueUpTo;
    return `A suit valued ${range} goes to the ${row.court}.`;
  });
}
