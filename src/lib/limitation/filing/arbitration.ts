import { addDays, addMonths, isBefore } from 'date-fns';
import type { ArbitrationKind, FilingDeadline, FilingInput, FilingNote, FilingResult } from '@/types/filing';
import { applyCovidOrder, COVID_WINDOW_START } from '../covid';
import { buildDeadline, parse, wrongCourtNotes, wrongCourtTime } from './deadline';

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
  const wcFrom = input.wrongCourtFrom ? parse(input.wrongCourtFrom) : undefined;
  const wcTo = input.wrongCourtTo ? parse(input.wrongCourtTo) : undefined;

  if (input.kind === 's34') {
    const wrongCourt = wrongCourtTime(start, (s) => addMonths(s, 3), wcFrom, wcTo, 'section-34');
    const threePreCovid = (s: Date) => addDays(addMonths(s, 3), wrongCourt.days.preCovid);
    const arb34Covid = applyCovidOrder(start, threePreCovid, wrongCourt.days.postCovid, 'section-34');

    const notes: FilingNote[] = [{ text: 'The period is three calendar months, not 90 days (State of West Bengal v. Rajpath Contractors, (2024) 7 SCC 257).' }];
    notes.push(...wrongCourtNotes(wrongCourt, ' (the Limitation Act applies to arbitration under section 43)'));

    // The 3 months ran out before 15 March 2020 but the 30 extra days had not. The earlier date is kept.
    const outerAliveInCovid = !arb34Covid.applied && !isBefore(addDays(arb34Covid.end, 30), COVID_WINDOW_START) && isBefore(arb34Covid.end, COVID_WINDOW_START);

    const deadlines: FilingDeadline[] = [
      buildDeadline({
        id: 'arb-34',
        title: 'Apply to set aside the award',
        what: 'Last day to file the application as of right.',
        period: '3 months',
        startEvent: 'you receive the award, or the tribunal decides a request for correction under section 33',
        start,
        endFrom: threePreCovid,
        postCovidExtraDays: wrongCourt.days.postCovid,
        basis: 'Section 34(3), Arbitration and Conciliation Act, 1996',
        covid: true,
        covidRule: 'section-34',
        notes,
      }),
      buildDeadline({
        id: 'arb-34-extra',
        title: 'Final day, if the court allows',
        what: 'The court may allow 30 more days if you show sufficient cause. It cannot allow more than that.',
        period: '3 months + 30 days',
        startEvent: 'you receive the award, or the tribunal decides a request for correction under section 33',
        start,
        endFrom: () => addDays(arb34Covid.end, 30),
        basis: 'Proviso to section 34(3), Arbitration and Conciliation Act, 1996',
        covid: false,
        covidNote: arb34Covid.applied
          ? `${arb34Covid.note} The discretionary 30-day period under the proviso to section 34(3) runs on top of the extended 3-month prescribed period (My Preferred Transformation, 2025 INSC 56).`
          : undefined,
        sectionFour: false,
        notes: [
          { text: 'The Act says "but not thereafter". After this date the application cannot be taken up.' },
          { text: 'Section 4 of the Limitation Act does not apply to this 30-day grace period. If the 30th day falls on a Sunday, court holiday or vacation, you must file before the court closes, not on the reopening day (Assam Urban, (2012) 2 SCC 624; Bhimashankar, (2023) 8 SCC 453; Rajpath Contractors, (2024) 7 SCC 257; My Preferred Transformation, 2025 INSC 56).' },
          ...(outerAliveInCovid
            ? [{ text: 'These 30 days were still running on 15 March 2020. In a written statement case the Supreme Court later left the COVID-19 window out of such an outer limit too (Aditya Khaitan v. IL&FS, 3 October 2023). The earlier date is shown here.' }]
            : []),
        ],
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
  const wrongCourt = wrongCourtTime(start, (s) => addDays(s, rule.days), wcFrom, wcTo);
  const notes = [...rule.notes, ...wrongCourtNotes(wrongCourt)];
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
        endFrom: (s) => addDays(s, rule.days + wrongCourt.days.preCovid),
        postCovidExtraDays: wrongCourt.days.postCovid,
        basis: rule.basis,
        covid: true,
        notes,
      }),
    ],
    facts: [],
  };
}
