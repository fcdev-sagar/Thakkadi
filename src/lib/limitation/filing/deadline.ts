import { addDays, differenceInDays, format, isAfter, isBefore, parseISO, startOfDay } from 'date-fns';
import type { Evidence, FilingDeadline, FilingNote, IsoDate } from '@/types/filing';
import { applyCovidOrder, splitDaysAroundCovid, type CovidRule, type CovidSplitDays } from '../covid';
import { formatDisplayDate, getNextWorkingDay, isCourtHoliday } from '../date-calculator';

export const iso = (d: Date): IsoDate => format(d, 'yyyy-MM-dd');
export const parse = (value: IsoDate): Date => startOfDay(parseISO(value));

const deadlineSectionFour = new WeakMap<FilingDeadline, boolean>();

/** Whether section 4 of the Limitation Act (holiday reopening) applies to a built deadline. */
export function hasSectionFour(deadline: FilingDeadline): boolean {
  return deadlineSectionFour.get(deadline) ?? true;
}

const NO_DAYS: CovidSplitDays = { preCovid: 0, covidOverlap: 0, postCovid: 0, outsideCovid: 0, rawTotal: 0 };

export interface WrongCourtTime {
  readonly days: CovidSplitDays;
  /** Set when the wrong-court case began after the period had already ended, so section 14 adds nothing. */
  readonly expiredOn?: Date;
}

/**
 * Section 14 time for a period. A case begun after the period ended cannot revive it (section 3).
 * The start day is already left out (section 12(1)), so it is not counted again, and days inside
 * the COVID-19 window (15 March 2020 to 28 February 2022) are never left out twice.
 */
export function wrongCourtTime(start: Date, endFrom: (start: Date) => Date, from?: Date, to?: Date, covidRule?: CovidRule): WrongCourtTime {
  if (!from || !to) return { days: NO_DAYS };
  const expiry = applyCovidOrder(start, endFrom, 0, covidRule).end;
  if (isAfter(from, expiry)) return { days: NO_DAYS, expiredOn: expiry };
  const firstCounted = isAfter(from, start) ? from : addDays(start, 1);
  return { days: splitDaysAroundCovid(firstCounted, to) };
}

/** Plain notes explaining what section 14 did. `condition` is added after the number of days. */
export function wrongCourtNotes({ days, expiredOn }: WrongCourtTime, condition = ''): FilingNote[] {
  if (expiredOn) {
    return [{ text: `The wrong-court case began after the time had already run out on ${format(expiredOn, 'd MMMM yyyy')}. Section 14 cannot bring back time that has run out, so those days are not added.` }];
  }
  if (days.outsideCovid > 0) {
    return [{ text: `Section 14: ${days.outsideCovid} days spent in a court that could not hear the case are added${condition}.` }];
  }
  if (days.covidOverlap > 0) {
    return [{ text: 'The wrong-court dates you entered fell inside the COVID-19 excluded window (15 March 2020 to 28 February 2022), which is already excluded once.' }];
  }
  return [];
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
  /** Excluded days after 28 February 2022. See `applyCovidOrder` for how they meet the 90-day minimum. */
  readonly postCovidExtraDays?: number;
  readonly basis: string;
  readonly evidence?: Evidence;
  readonly notes?: readonly FilingNote[];
  /** Apply the Supreme Court's COVID-19 order of 10 January 2022. */
  readonly covid?: boolean;
  /** How the 90-day minimum of that order applies. */
  readonly covidRule?: CovidRule;
  /** Explicit COVID note override when COVID adjustment was computed upstream (e.g. arbitration s.34(3) proviso). */
  readonly covidNote?: string;
  /** Move to the next working day when the last day is a closed day (section 4). Default true. */
  readonly sectionFour?: boolean;
  readonly assumed?: boolean;
}

/**
 * The last day shown is the day the period ends. If the court is known to be closed that day,
 * the next working day is given separately, so nobody relies on a closing day the tool may have wrong.
 */
export function buildDeadline(spec: DeadlineSpec): FilingDeadline {
  const postExtra = spec.postCovidExtraDays ?? 0;
  const covid = spec.covid ? applyCovidOrder(spec.start, spec.endFrom, postExtra, spec.covidRule) : undefined;
  const end = covid ? covid.end : addDays(spec.endFrom(spec.start), postExtra);
  const sectionFourApplies = spec.sectionFour !== false;
  const closed = sectionFourApplies && isCourtHoliday(end);
  const next = closed ? getNextWorkingDay(end) : undefined;
  const today = startOfDay(new Date());
  const effective = next ?? end;

  const result: FilingDeadline = {
    id: spec.id,
    title: spec.title,
    what: spec.what,
    period: spec.period,
    startEvent: spec.startEvent,
    startDate: iso(spec.start),
    lastDate: iso(end),
    formattedLastDate: formatDisplayDate(end),
    nextWorkingDate: next ? iso(next) : undefined,
    daysRemaining: Math.max(0, differenceInDays(effective, today)),
    isExpired: isBefore(effective, today),
    basis: spec.basis,
    evidence: spec.evidence ?? 'official',
    notes: spec.notes ?? [],
    covidNote: spec.covidNote ?? (covid?.applied ? covid.note : undefined),
    assumed: spec.assumed,
  };
  deadlineSectionFour.set(result, sectionFourApplies);
  return result;
}

export const daysAfter = (days: number) => (start: Date) => addDays(start, days);
