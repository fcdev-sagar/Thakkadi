import { isAfter, startOfDay } from 'date-fns';
import { holidayNotice } from './date-calculator';
import type { FilingInput, FilingResult } from '@/types/filing';
import { calculateArbitration } from './filing/arbitration';
import { calculateCheque } from './filing/cheque';
import { calculateConsumer } from './filing/consumer';
import { parse } from './filing/deadline';
import { calculateSuit } from './filing/suit';
import { calculateWrittenStatement } from './filing/written-statement';

/** Dates that cannot be in the future (events that have already happened). */
function pastDates(input: FilingInput): string[] {
  switch (input.path) {
    case 'suit': return [input.startDate, input.discoveryDate ?? '', input.acknowledgmentDate ?? '', input.wrongCourtFrom ?? '', input.wrongCourtTo ?? ''];
    case 'cheque': return [input.chequeDate, input.returnMemoDate, input.noticeReceivedDate ?? ''];
    case 'consumer': return [input.causeDate, input.orderDate ?? '', input.wrongCourtFrom ?? '', input.wrongCourtTo ?? ''];
    case 'written': return [input.serviceDate, input.suitFiledDate ?? ''];
    case 'arbitration': return [input.startDate, input.wrongCourtFrom ?? '', input.wrongCourtTo ?? ''];
  }
}

function validate(input: FilingInput): void {
  const today = startOfDay(new Date());
  for (const value of pastDates(input)) {
    if (!value) continue;
    const d = parse(value);
    if (Number.isNaN(d.getTime())) throw new Error('One of the dates is not a real date.');
    if (isAfter(d, today)) throw new Error('A date cannot be in the future. Enter the day it happened.');
  }
  if ('wrongCourtFrom' in input && 'wrongCourtTo' in input && input.wrongCourtFrom && input.wrongCourtTo && input.wrongCourtTo < input.wrongCourtFrom) {
    throw new Error('The wrong-court case cannot end before it started.');
  }
}

/** Every calculation is plain date arithmetic on rules read from the official text. No AI. */
export function calculateFiling(input: FilingInput): FilingResult {
  validate(input);
  const base =
    input.path === 'suit' ? calculateSuit(input)
    : input.path === 'cheque' ? calculateCheque(input)
    : input.path === 'consumer' ? calculateConsumer(input)
    : input.path === 'written' ? calculateWrittenStatement(input)
    : calculateArbitration(input);

  const notices = new Set<string>();
  for (const deadline of base.deadlines) {
    if (!deadline.lastDate) continue;
    const notice = holidayNotice(parse(deadline.lastDate), input.path !== 'written');
    if (notice) notices.add(notice);
  }
  return { ...base, notices: [...notices], calculatedAt: new Date().toISOString() };
}
