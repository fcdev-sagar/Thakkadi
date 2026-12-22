import { addDays, differenceInDays, format, isBefore, parseISO, startOfDay } from 'date-fns';
import type { Evidence, FilingDeadline, FilingNote, IsoDate } from '@/types/filing';
import { applyCovidOrder } from '../covid';
import { formatDisplayDate, getNextWorkingDay, isCourtHoliday } from '../date-calculator';

export const iso = (d: Date): IsoDate => format(d, 'yyyy-MM-dd');
export const parse = (value: IsoDate): Date => startOfDay(parseISO(value));

/** Days of a case in the wrong court (section 14). Both the first and the last day count. */
export function wrongCourtDays(from?: IsoDate, to?: IsoDate): number {
  if (!from || !to) return 0;
  const days = differenceInDays(parse(to), parse(from)) + 1;
  return days > 0 ? days : 0;
}

export function periodWords(years?: number, months?: number, days?: number): string {
  if (years) return `${years} year${years > 1 ? 's' : ''}`;
  if (months) return `${months} month${months > 1 ? 's' : ''}`;
  return `${days} days`;
}

export interface DeadlineSpec {
  readonly id: string;
  readonly title: string;
  readonly what: string;
  readonly period: string;
  readonly startEvent: string;
  readonly start: Date;
  /** The ordinary last day for a start day. Counting leaves out the start day itself (section 12(1)). */
  readonly endFrom: (start: Date) => Date;
  readonly basis: string;
  readonly evidence?: Evidence;
  readonly notes?: readonly FilingNote[];
  /** Apply the Supreme Court's COVID-19 order of 10 January 2022. */
  readonly covid?: boolean;
  /** Move to the next working day when the last day is a closed day (section 4). Default true. */
  readonly sectionFour?: boolean;
  readonly assumed?: boolean;
}

/**
 * The last day shown is the day the period ends. If the court is known to be closed that day,
 * the next working day is given separately, so nobody relies on a closing day the tool may have wrong.
 */
export function buildDeadline(spec: DeadlineSpec): FilingDeadline {
  const covid = spec.covid ? applyCovidOrder(spec.start, spec.endFrom) : undefined;
  const end = covid ? covid.end : spec.endFrom(spec.start);
  const closed = spec.sectionFour !== false && isCourtHoliday(end);
  const next = closed ? getNextWorkingDay(end) : undefined;
  const today = startOfDay(new Date());
  const effective = next ?? end;

  return {
    id: spec.id,
    title: spec.title,
    what: spec.what,
    period: spec.period,
    startEvent: spec.startEvent,
    startDate: iso(spec.start),
    lastDate: iso(end),
    formattedLastDate: formatDisplayDate(end),
    nextWorkingDate: next ? iso(next) : undefined,
    daysRemaining: Math.max(0, differenceInDays(end, today)),
    isExpired: isBefore(effective, today),
    basis: spec.basis,
    evidence: spec.evidence ?? 'official',
    notes: spec.notes ?? [],
    covidNote: covid?.applied ? covid.note : undefined,
    assumed: spec.assumed,
  };
}

export const daysAfter = (days: number) => (start: Date) => addDays(start, days);
