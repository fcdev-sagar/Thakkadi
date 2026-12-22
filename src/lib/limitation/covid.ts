import { addDays, differenceInDays, format, isAfter, isBefore, parseISO } from 'date-fns';

/**
 * Supreme Court order of 10 January 2022 (M.A. 21 of 2022 in Suo Motu W.P. (C) 3 of 2020), para 5.
 * 1. 15 March 2020 to 28 February 2022 is left out of every limitation period.
 * 2. The balance as on 3 October 2021 runs from 1 March 2022.
 * 3. Where limitation would have ended inside the window, there are 90 days from 1 March 2022,
 *    unless the real balance from 1 March 2022 is longer.
 */
export const COVID_WINDOW_START = parseISO('2020-03-15');
export const COVID_WINDOW_END = parseISO('2022-02-28');
const DAY_BEFORE_WINDOW = parseISO('2020-03-14');
const DAY_AFTER_WINDOW = parseISO('2022-03-01');
/** 1 March 2022 is day one of the 90 days, so the last day is 29 May 2022. This is the earlier, safer reading. */
const NINETY_DAY_LAST = addDays(parseISO('2022-03-01'), 89);

export interface CovidSplitDays {
  /** Excluded days strictly before 15 March 2020. */
  readonly preCovid: number;
  /** Excluded days inside 15 March 2020 to 28 February 2022 (already excluded by the SC COVID order). */
  readonly covidOverlap: number;
  /** Excluded days strictly after 28 February 2022. */
  readonly postCovid: number;
  /** Excluded days outside the COVID window (preCovid + postCovid), never double-counted with COVID pause. */
  readonly outsideCovid: number;
  /** Total inclusive calendar days in [from, to]. */
  readonly rawTotal: number;
}

/**
 * Splits an inclusive date range [from, to] around 15 March 2020 to 28 February 2022 so copying
 * days (section 12) or wrong-court days (section 14) falling inside the COVID window are not subtracted twice.
 */
export function splitDaysAroundCovid(from: Date, to: Date): CovidSplitDays {
  if (isAfter(from, to)) {
    return { preCovid: 0, covidOverlap: 0, postCovid: 0, outsideCovid: 0, rawTotal: 0 };
  }
  const rawTotal = differenceInDays(to, from) + 1;

  const preEnd = isBefore(to, DAY_BEFORE_WINDOW) ? to : DAY_BEFORE_WINDOW;
  const preCovid = !isAfter(from, preEnd) ? differenceInDays(preEnd, from) + 1 : 0;

  const ovStart = isAfter(from, COVID_WINDOW_START) ? from : COVID_WINDOW_START;
  const ovEnd = isBefore(to, COVID_WINDOW_END) ? to : COVID_WINDOW_END;
  const covidOverlap = !isAfter(ovStart, ovEnd) ? differenceInDays(ovEnd, ovStart) + 1 : 0;

  const postStart = isAfter(from, DAY_AFTER_WINDOW) ? from : DAY_AFTER_WINDOW;
  const postCovid = !isAfter(postStart, to) ? differenceInDays(to, postStart) + 1 : 0;

  return {
    preCovid,
    covidOverlap,
    postCovid,
    outsideCovid: preCovid + postCovid,
    rawTotal,
  };
}

export interface CovidAdjustment {
  readonly applied: boolean;
  readonly end: Date;
  readonly note?: string;
}

const show = (d: Date) => format(d, 'd MMMM yyyy');

/**
 * Applies the order to a period.
 * `endFrom` gives the ordinary last day for a given start day (so a period in years stays in calendar years).
 * `postExtraDays` are excluded days after the window (copying or wrong-court time). They extend the real
 * balance, but are not added on top of the 90-day minimum, which is the earlier, safer reading.
 */
export function applyCovidOrder(start: Date, endFrom: (start: Date) => Date, postExtraDays = 0): CovidAdjustment {
  const ordinaryEnd = endFrom(start);
  if (isAfter(start, COVID_WINDOW_END) || isBefore(ordinaryEnd, COVID_WINDOW_START)) {
    return { applied: false, end: addDays(ordinaryEnd, postExtraDays) };
  }

  const startedInside = !isBefore(start, COVID_WINDOW_START);
  const balanceEnd = addDays(
    startedInside ? endFrom(COVID_WINDOW_END) : addDays(ordinaryEnd, differenceInDays(COVID_WINDOW_END, DAY_BEFORE_WINDOW)),
    postExtraDays,
  );

  const endedInside = !isAfter(ordinaryEnd, COVID_WINDOW_END);
  const usesMinimum = endedInside && isBefore(balanceEnd, NINETY_DAY_LAST);
  const end = usesMinimum ? NINETY_DAY_LAST : balanceEnd;

  const lead = 'The Supreme Court order of 10 January 2022 was applied. The time from 15 March 2020 to 28 February 2022 does not count.';
  const note = usesMinimum
    ? `${lead} Your time would have ended on ${show(ordinaryEnd)}, inside that window, so you get 90 days from 1 March 2022, which ends on ${show(NINETY_DAY_LAST)}.`
    : startedInside
      ? `${lead} Your time starts on 1 March 2022, so the last day moves from ${show(ordinaryEnd)} to ${show(end)}.`
      : `${lead} The balance of time you had on 3 October 2021 runs from 1 March 2022, so the last day moves from ${show(ordinaryEnd)} to ${show(end)}.`;
  return { applied: true, end, note };
}
