import { addDays, addMonths } from 'date-fns';
import type { ArbitrationKind, FilingDeadline, FilingInput, FilingNote, FilingResult } from '@/types/filing';
import { buildDeadline, parse, wrongCourtDays } from './deadline';

type ArbitrationInput = Extract<FilingInput, { path: 'arbitration' }>;

export const ARBITRATION_LABELS: Record<ArbitrationKind, string> = {
  s34: 'Set aside an award (section 34)',
  s37_commercial: 'Appeal under section 37, commercial dispute of Rs 3 lakh or more',
  s37_high_court: 'Appeal under section 37 to the High Court, other disputes',
  s37_other_court: 'Appeal under section 37 to a court below the High Court, other disputes',
  s37_within_high_court: 'Appeal under section 37 inside the High Court, other disputes',
};

const BORSE: FilingNote = {
  text: 'The Act gives no period for a section 37 appeal. The period comes from the Supreme Court judgment in Government of Maharashtra v Borse Brothers Engineers and Contractors (19 March 2021).',
};

/** Arbitration and Conciliation Act, 1996: setting aside an award (s.34) and appeals (s.37). */
export function calculateArbitration(input: ArbitrationInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const start = parse(input.startDate);
  const heading = ARBITRATION_LABELS[input.kind];

  if (input.kind === 's34') {
    const extra = wrongCourtDays(input.wrongCourtFrom, input.wrongCourtTo);
    const three = (s: Date) => addDays(addMonths(s, 3), extra);
    const notes: FilingNote[] = [{ text: 'The period is three calendar months, not 90 days. That reading comes from a court ruling we have not read in full.', evidence: 'secondary' }];
    if (extra > 0) notes.push({ text: `Section 14: ${extra} days spent in a court that could not hear the case are added (the Limitation Act applies to arbitration under section 43).` });
    const deadlines: FilingDeadline[] = [
      buildDeadline({
        id: 'arb-34',
        title: 'Apply to set aside the award',
        what: 'Last day to file the application as of right.',
        period: '3 months',
        startEvent: 'you receive the award, or the tribunal decides a request for correction under section 33',
        start,
        endFrom: three,
        basis: 'Section 34(3), Arbitration and Conciliation Act, 1996',
        covid: true,
        notes,
      }),
      buildDeadline({
        id: 'arb-34-extra',
        title: 'Final day, if the court allows',
        what: 'The court may allow 30 more days if you show sufficient cause. It cannot allow more than that.',
        period: '3 months + 30 days',
        startEvent: 'you receive the award, or the tribunal decides a request for correction under section 33',
        start,
        endFrom: (s) => addDays(three(s), 30),
        basis: 'Proviso to section 34(3), Arbitration and Conciliation Act, 1996',
        covid: true,
        notes: [{ text: 'The Act says "but not thereafter". After this date the application cannot be taken up.' }],
      }),
    ];
    return {
      input,
      heading,
      deadlines,
      facts: [{ title: 'Before you file', notes: [{ text: 'Give the other side prior written notice of the application (section 34(5)). The court must decide it within one year of that notice (section 34(6)).' }] }],
    };
  }

  const spec: Record<Exclude<ArbitrationKind, 's34'>, { days: number; basis: string; notes: FilingNote[] }> = {
    s37_commercial: {
      days: 60,
      basis: 'Section 13(1A), Commercial Courts Act, 2015, as applied in Borse Brothers (Supreme Court, 2021)',
      notes: [BORSE, { text: 'Only a short delay can be forgiven in this appeal.' }],
    },
    s37_high_court: { days: 90, basis: 'Article 116(a), Limitation Act, 1963, as applied in Borse Brothers (Supreme Court, 2021)', notes: [BORSE, { text: 'Only a short delay can be forgiven in this appeal.' }] },
    s37_other_court: { days: 30, basis: 'Article 116(b), Limitation Act, 1963, as applied in Borse Brothers (Supreme Court, 2021)', notes: [BORSE, { text: 'Only a short delay can be forgiven in this appeal.' }] },
    s37_within_high_court: { days: 30, basis: 'Article 117, Limitation Act, 1963, as applied in Borse Brothers (Supreme Court, 2021)', notes: [BORSE, { text: 'Only a short delay can be forgiven in this appeal.' }] },
  };
  const rule = spec[input.kind];
  return {
    input,
    heading,
    deadlines: [
      buildDeadline({
        id: 'arb-37',
        title: 'File the section 37 appeal',
        what: 'Last day to appeal against the order.',
        period: `${rule.days} days`,
        startEvent: 'the order is passed',
        start,
        endFrom: (s) => addDays(s, rule.days),
        basis: rule.basis,
        covid: true,
        notes: rule.notes,
      }),
    ],
    facts: [],
  };
}
