import { addDays, addYears } from 'date-fns';
import type { ConsumerOrderKind, FilingDeadline, FilingInput, FilingNote, FilingResult } from '@/types/filing';
import { buildDeadline, parse, periodWords, wrongCourtDays } from './deadline';

type ConsumerInput = Extract<FilingInput, { path: 'consumer' }>;

export const CONSUMER_ORDER_LABELS: Record<ConsumerOrderKind, string> = {
  district: 'District Commission',
  state: 'State Commission',
  national: 'National Commission',
};

const DEPOSIT_NOTE: FilingNote = { text: 'An appeal needs a deposit of 50% of the amount ordered.' };

interface StepSpec {
  readonly id: string;
  readonly title: string;
  readonly what: string;
  readonly days: number;
  readonly basis: string;
  readonly notes?: readonly FilingNote[];
}

const COPY_NOTE: FilingNote = {
  text: 'The time is counted from the date of the order. Time spent getting a certified copy may also be left out, but that is not confirmed for consumer cases, so it is not subtracted here.',
  evidence: 'unconfirmed',
};

function stepsFor(kind: ConsumerOrderKind): StepSpec[] {
  const steps: StepSpec[] = [];
  if (kind === 'district') {
    steps.push({ id: 'consumer-appeal', title: 'Appeal to the State Commission', what: 'Last day to appeal against the District Commission order.', days: 45, basis: 'Section 41, Consumer Protection Act, 2019', notes: [DEPOSIT_NOTE] });
  } else if (kind === 'state') {
    steps.push({ id: 'consumer-appeal', title: 'Appeal to the National Commission', what: 'Last day to appeal against the State Commission order.', days: 30, basis: 'Section 51(1), Consumer Protection Act, 2019', notes: [DEPOSIT_NOTE] });
  } else {
    steps.push({ id: 'consumer-appeal', title: 'Appeal to the Supreme Court', what: 'Last day to appeal against the National Commission order.', days: 30, basis: 'Section 67, Consumer Protection Act, 2019', notes: [DEPOSIT_NOTE] });
  }
  const reviewSection = kind === 'district' ? '40' : kind === 'state' ? '50' : '60';
  steps.push({ id: 'consumer-review', title: 'Ask the same Commission to review', what: 'Last day to ask the Commission that passed the order to review it.', days: 30, basis: `Section ${reviewSection}, Consumer Protection Act, 2019; Regulation 14(1)(iii), Consumer Commission Procedure Regulations, 2020` });
  if (kind !== 'national') {
    steps.push({ id: 'consumer-revision', title: 'Revision petition', what: 'Last day for a revision petition, counted here from the order date.', days: 90, basis: 'Regulation 14(1)(i), Consumer Commission Procedure Regulations, 2020', notes: [{ text: 'The Regulation counts 90 days from receipt of the certified copy. Counting from the order date, as here, is the earlier and safer date.' }] });
  }
  steps.push({ id: 'consumer-setaside', title: 'Set aside an ex parte order or a dismissal in default', what: 'Last day to ask the Commission to set aside an order passed without you, or a dismissal because you were absent.', days: 30, basis: 'Regulation 14(1)(ii), Consumer Commission Procedure Regulations, 2020' });
  return steps;
}

/** Section 69: two years to file a complaint, then the periods after an order (Consumer Protection Act, 2019). */
export function calculateConsumer(input: ConsumerInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const extra = wrongCourtDays(input.wrongCourtFrom, input.wrongCourtTo);
  const complaintNotes: FilingNote[] = [
    { text: 'The Commission may take a complaint after two years if you give reasons for the delay and it records them (section 69(2)).' },
  ];
  if (extra > 0) complaintNotes.push({ text: `Section 14: ${extra} days spent in a court that could not hear the case are added, if you acted in good faith.` });

  const deadlines: FilingDeadline[] = [
    buildDeadline({
      id: 'consumer-complaint',
      title: 'File the consumer complaint',
      what: 'Last day to file the complaint with the Commission.',
      period: periodWords(2),
      startEvent: 'the cause of action arises',
      start: parse(input.causeDate),
      endFrom: (s) => addDays(addYears(s, 2), extra),
      basis: 'Section 69, Consumer Protection Act, 2019',
      covid: true,
      notes: complaintNotes,
    }),
  ];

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
          notes: [...(step.notes ?? []), COPY_NOTE],
        }),
      );
    }
  }
  return { input, heading: 'Consumer complaint', deadlines, facts: [] };
}
