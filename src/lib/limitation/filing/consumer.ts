import { addDays, addYears } from 'date-fns';
import type { ConsumerOrderKind, FilingDeadline, FilingInput, FilingNote, FilingResult } from '@/types/filing';
import { buildDeadline, parse, periodWords, wrongCourtNotes, wrongCourtTime } from './deadline';

type ConsumerInput = Extract<FilingInput, { path: 'consumer' }>;

export const CONSUMER_ORDER_LABELS: Record<ConsumerOrderKind, string> = {
  district: 'District Commission',
  state: 'State Commission',
  national: 'National Commission',
};

const DEPOSIT_NOTE: FilingNote = { text: 'An appeal against an order directing payment needs a deposit of 50% of the amount ordered.' };

interface StepSpec {
  readonly id: string;
  readonly title: string;
  readonly what: string;
  readonly days: number;
  readonly basis: string;
  readonly notes?: readonly FilingNote[];
}

const APPEAL_COPY_NOTE: FilingNote = {
  text: 'The Act counts this appeal from the date of the order, so the date shown does too. If the free copy of the order reached you late, the Supreme Court held under the 1986 Act that time runs from the day you got it (Housing Board, Haryana, 1995). Still file by this date if you can. If you cannot, say when you got the copy and ask for any delay to be excused.',
};

const REVIEW_ORDER_DATE_NOTE: FilingNote = {
  text: 'Review under sections 40, 50 and 60 is limited to an error apparent on the face of the record and runs 30 days from the date of the order.',
};

function stepsFor(kind: ConsumerOrderKind): StepSpec[] {
  const steps: StepSpec[] = [];
  if (kind === 'district') {
    steps.push({
      id: 'consumer-appeal',
      title: 'Appeal to the State Commission',
      what: 'Last day to appeal against the District Commission order.',
      days: 45,
      basis: 'Section 41, Consumer Protection Act, 2019',
      notes: [DEPOSIT_NOTE, APPEAL_COPY_NOTE],
    });
  } else if (kind === 'state') {
    steps.push({
      id: 'consumer-appeal',
      title: 'Appeal to the National Commission',
      what: 'Last day to appeal against the State Commission order.',
      days: 30,
      basis: 'Section 51(1) and section 51(2), Consumer Protection Act, 2019',
      notes: [
        { text: 'Section 51(1) covers a first appeal against an order passed by the State Commission in its original jurisdiction (50% pre-deposit required). Section 51(2) covers a second appeal against an appellate order of the State Commission and lies only if the case involves a substantial question of law.' },
        APPEAL_COPY_NOTE,
      ],
    });
  } else {
    steps.push({
      id: 'consumer-appeal',
      title: 'Appeal to the Supreme Court (original orders only)',
      what: 'Last day to appeal to the Supreme Court against an order passed in the National Commission\'s original jurisdiction.',
      days: 30,
      basis: 'Section 67, Consumer Protection Act, 2019',
      notes: [
        { text: 'An appeal under section 67 lies only against orders passed by the National Commission in its original jurisdiction under section 58(1)(a)(i) or (ii), not against appellate or revisional orders of the National Commission (Ibrat Faizan v. Omaxe Buildhome Pvt. Ltd., (2023) 11 SCC 594).' },
        DEPOSIT_NOTE,
        APPEAL_COPY_NOTE,
      ],
    });
  }

  const reviewSection = kind === 'district' ? '40' : kind === 'state' ? '50' : '60';
  steps.push({
    id: 'consumer-review',
    title: 'Ask the same Commission to review',
    what: 'Last day to ask the Commission that passed the order to review an error apparent on the face of the record.',
    days: 30,
    basis: `Section ${reviewSection}, Consumer Protection Act, 2019; Regulation 14(1)(iii), Consumer Commission Procedure Regulations, 2020`,
    notes: [REVIEW_ORDER_DATE_NOTE],
  });

  if (kind !== 'national') {
    steps.push({
      id: 'consumer-revision',
      title: 'Revision petition',
      what: 'Last day for a revision petition, counted here from the order date.',
      days: 90,
      basis: 'Regulation 14(1)(i), Consumer Commission Procedure Regulations, 2020',
      notes: [{ text: 'Regulation 14(1)(i) counts 90 days from receipt of the certified copy of the order. Counting from the order date, as here, gives the earliest, safest date.' }],
    });
  } else {
    // Only the National Commission has statutory power to set aside an ex parte order (Section 61 CPA 2019; Rajeev Hitendra Pathak, (2011) 9 SCC 541).
    steps.push({
      id: 'consumer-setaside',
      title: 'Set aside an ex parte order or a dismissal in default (National Commission)',
      what: 'Last day to apply to the National Commission to set aside its ex parte order, or a dismissal of the complaint in default.',
      days: 30,
      basis: 'Section 61, Consumer Protection Act, 2019; Regulation 14(1)(ii), Consumer Commission Procedure Regulations, 2020',
      notes: [{ text: 'Only the National Commission has statutory power under section 61 to set aside its own ex parte orders.' }],
    });
  }
  return steps;
}

/** Section 69: two years to file a complaint, then the periods after an order (Consumer Protection Act, 2019). */
export function calculateConsumer(input: ConsumerInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const cause = parse(input.causeDate);
  const twoYears = (s: Date) => addYears(s, 2);
  const wrongCourt = wrongCourtTime(
    cause,
    twoYears,
    input.wrongCourtFrom ? parse(input.wrongCourtFrom) : undefined,
    input.wrongCourtTo ? parse(input.wrongCourtTo) : undefined,
  );
  const complaintNotes: FilingNote[] = [
    { text: 'The Commission may take a complaint after two years if you give reasons for the delay and it records them (section 69(2)).' },
  ];
  complaintNotes.push(...wrongCourtNotes(wrongCourt, ', if you acted in good faith'));

  const deadlines: FilingDeadline[] = [
    buildDeadline({
      id: 'consumer-complaint',
      title: 'File the consumer complaint',
      what: 'Last day to file the complaint with the Commission.',
      period: periodWords(2),
      startEvent: 'the cause of action arises',
      start: cause,
      endFrom: (s) => addDays(twoYears(s), wrongCourt.days.preCovid),
      postCovidExtraDays: wrongCourt.days.postCovid,
      basis: 'Section 69, Consumer Protection Act, 2019',
      covid: true,
      notes: complaintNotes,
    }),
  ];

  const facts: { title: string; notes: FilingNote[] }[] = [];
  if (input.orderDate && input.orderKind) {
    const orderDate = parse(input.orderDate);
    for (const step of stepsFor(input.orderKind)) {
      deadlines.push(
        buildDeadline({
          id: step.id,
          title: step.title,
          what: step.what,
          period: `${step.days} days`,
          startEvent: `the ${CONSUMER_ORDER_LABELS[input.orderKind]} passes the order`,
          start: orderDate,
          endFrom: (s) => addDays(s, step.days),
          basis: step.basis,
          covid: true,
          notes: [...(step.notes ?? [])],
        }),
      );
    }
    if (input.orderKind !== 'national') {
      facts.push({
        title: 'Ex parte orders in District and State Commissions',
        notes: [
          { text: 'Under the 1986 Act, the Supreme Court held that District and State Commissions could not set aside their own ex parte orders (Rajeev Hitendra Pathak v. Achyut Kashinath Karekar, (2011) 9 SCC 541). Section 61 of the 2019 Act gives that power only to the National Commission. Challenge an ex parte order by appeal (or review under section 40/50 if there is an error apparent on the face of the record).' },
        ],
      });
    }
  }
  return { input, heading: 'Consumer complaint', deadlines, facts };
}
