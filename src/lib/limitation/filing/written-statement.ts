import { addDays, parseISO } from 'date-fns';
import type { FilingDeadline, FilingInput, FilingNote, FilingResult, WrittenStatementKind } from '@/types/filing';
import { buildDeadline, parse } from './deadline';

type WrittenInput = Extract<FilingInput, { path: 'written' }>;

export const KARNATAKA_RULE_FROM = parseISO('2025-06-05');

export const WRITTEN_STATEMENT_LABELS: Record<WrittenStatementKind, string> = {
  ordinary: 'Ordinary civil suit',
  commercial: 'Commercial suit',
  karnataka: 'Civil suit in Karnataka',
  drt: 'Debts Recovery Tribunal',
  consumer: 'Consumer complaint',
};

const NOT_LIMITATION_ACT: FilingNote = {
  text: 'This time is set by the procedure law, not the Limitation Act, so the date is not moved for a court holiday. File on or before the date shown.',
};

function ws(id: string, title: string, what: string, days: number, startEvent: string, basis: string, start: Date, notes: FilingNote[] = []): FilingDeadline {
  return buildDeadline({
    id,
    title,
    what,
    period: `${days} days`,
    startEvent,
    start,
    endFrom: (s) => addDays(s, days),
    basis,
    sectionFour: false,
    notes: [...notes, NOT_LIMITATION_ACT],
  });
}

/** The time to file a written statement, counted from the day the summons is served. */
export function calculateWrittenStatement(input: WrittenInput): Omit<FilingResult, 'calculatedAt' | 'notices'> {
  const served = parse(input.serviceDate);
  const heading = `Written statement: ${WRITTEN_STATEMENT_LABELS[input.kind].toLowerCase()}`;
  const event = 'the summons is served on you';
  const deadlines: FilingDeadline[] = [];
  const facts: { title: string; notes: FilingNote[] }[] = [];

  if (input.kind === 'ordinary') {
    deadlines.push(
      ws('ws-30', 'Normal last day', 'File the written statement within 30 days.', 30, event, 'Order VIII rule 1, Code of Civil Procedure, 1908', served),
      ws('ws-90', 'Latest the court can allow', 'The court may allow more time, but not beyond 90 days.', 90, event, 'Order VIII rule 1 proviso, Code of Civil Procedure, 1908', served, [
        { text: 'Courts treat the 90-day limit as flexible in ordinary suits. That comes from Supreme Court rulings we have not read in full.', evidence: 'secondary' },
      ]),
    );
  } else if (input.kind === 'commercial') {
    deadlines.push(
      ws('ws-30', 'Normal last day', 'File the written statement within 30 days.', 30, event, 'Order VIII rule 1 as amended by the Commercial Courts Act, 2015', served),
      ws('ws-120', 'Last day, then the right is lost', 'The court may allow more time with reasons and costs, up to 120 days. After that the right is forfeited and the court cannot take the statement on record.', 120, event, 'Order VIII rule 1 as amended by the Commercial Courts Act, 2015', served, [
        { text: 'This applies to a commercial dispute of a specified value of Rs 3 lakh or more.' },
      ]),
    );
  } else if (input.kind === 'karnataka') {
    const after = !(served < KARNATAKA_RULE_FROM);
    if (after) {
      deadlines.push(
        ws('ws-30', 'Normal last day', 'File the written statement within 30 days.', 30, event, 'Order VIII rule 1, Code of Civil Procedure, 1908', served),
        ws('ws-120', 'Last day, then the right is lost', 'The court may allow more time with reasons and costs, up to 120 days. After that the right is forfeited. No court can extend the time.', 120, event, 'Order VIII rules 1 and 10, as amended by the Code of Civil Procedure (Karnataka Amendment) Act, 2024 (Karnataka Act 40 of 2025)', served, [
          { text: 'The Karnataka rule began on 5 June 2025 and covers any civil suit, whatever its value.' },
          { text: 'The amended rule still carries the older 90-day proviso too. The text does not say which one a court applies between day 91 and day 120. Plan to file within 90 days.', evidence: 'unconfirmed' },
        ]),
      );
    } else {
      deadlines.push(
        ws('ws-30', 'Normal last day', 'File the written statement within 30 days.', 30, event, 'Order VIII rule 1, Code of Civil Procedure, 1908', served),
        ws('ws-90', 'Latest the court can allow, under the older rule', 'The court may allow more time, but not beyond 90 days.', 90, event, 'Order VIII rule 1 proviso, Code of Civil Procedure, 1908', served),
      );
      facts.push({
        title: 'Summons served before 5 June 2025',
        notes: [
          { text: 'The Karnataka 120-day rule began on 5 June 2025. The Act has no clause that says whether it reaches a summons served earlier. Ask an advocate before relying on the dates here.', evidence: 'unconfirmed' },
        ],
      });
    }
  } else if (input.kind === 'drt') {
    deadlines.push(
      ws('ws-30', 'Last day', 'File the written statement within 30 days.', 30, event, 'Section 19(5), Recovery of Debts and Bankruptcy Act, 1993', served),
    );
  } else {
    deadlines.push(
      ws('ws-30', 'Normal last day', 'File the reply within 30 days.', 30, event, 'Section 38(2)(a), Consumer Protection Act, 2019', served),
      ws('ws-45', 'Last day with the extra 15 days', 'The Commission may allow up to 15 more days, and no more.', 45, event, 'Section 38(3)(a), Consumer Protection Act, 2019', served, [
        { text: 'A Supreme Court Constitution Bench has held that this extra time cannot go beyond 15 days. We have not read that ruling in full.', evidence: 'secondary' },
      ]),
    );
  }
  return { input, heading, deadlines, facts };
}
