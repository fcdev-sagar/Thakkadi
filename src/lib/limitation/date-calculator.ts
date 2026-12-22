import {
  addDays,
  addYears,
  differenceInDays,
  format,
  parseISO,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  DateCalculation,
  CertifiedCopyDates,
  AuditEntry,
} from "@/types/limitation";
import { applyCovidOrder, splitDaysAroundCovid } from "./covid";

/**
 * Date Calculator for Limitation Periods
 *
 * Rules Applied:
 * 1. Day of judgment is excluded from computation (Section 12(1), Limitation Act)
 * 2. Time requisite to obtain certified copy (up to readyDate ?? receivedDate) is excluded (Section 12(2), Limitation Act)
 * 3. If the last day is a Sunday or national holiday, the next working day is the last date (Section 4, Limitation Act)
 *
 * This is a deterministic, rule-based engine. No AI/ML involved.
 */

/** National holidays (month-day). Every court in India is closed on these days, so they can move a date. */
const ALWAYS_CLOSED = ["01-26", "08-15", "10-02"];

// Festival and other holidays from central lists. State and High Court calendars differ, and a court may
// be open on these days. They only trigger a warning. They never move a date.
const LISTED_HOLIDAYS_2024: string[] = [
  "2024-01-26", "2024-03-08", "2024-03-25", "2024-03-29", "2024-04-11",
  "2024-04-14", "2024-04-17", "2024-04-21", "2024-05-23", "2024-06-17",
  "2024-07-17", "2024-08-15", "2024-08-26", "2024-09-16", "2024-10-02",
  "2024-10-12", "2024-10-31", "2024-11-01", "2024-11-15", "2024-12-25",
];

const LISTED_HOLIDAYS_2025: string[] = [
  "2025-01-26", "2025-02-26", "2025-03-14", "2025-03-30", "2025-04-06",
  "2025-04-10", "2025-04-14", "2025-04-18", "2025-05-12", "2025-06-07",
  "2025-07-06", "2025-08-15", "2025-08-16", "2025-09-05", "2025-10-02",
  "2025-10-20", "2025-11-05", "2025-12-25",
];

const LISTED_HOLIDAYS_2026: string[] = [
  "2026-01-26", // Republic Day
  "2026-03-04", // Holi
  "2026-03-21", // Id-ul-Fitr
  "2026-03-26", // Ram Navami
  "2026-03-31", // Mahavir Jayanti
  "2026-04-03", // Good Friday
  "2026-04-14", // Dr. B. R. Ambedkar Jayanti
  "2026-05-01", // Buddha Purnima
  "2026-05-27", // Id-ul-Zuha (Bakrid)
  "2026-06-26", // Muharram
  "2026-08-15", // Independence Day
  "2026-08-26", // Milad-un-Nabi (Id-e-Milad)
  "2026-09-04", // Janmashtami
  "2026-10-02", // Mahatma Gandhi's Birthday
  "2026-10-20", // Dussehra (Vijayadashami)
  "2026-11-08", // Diwali (Deepavali)
  "2026-11-24", // Guru Nanak's Birthday
  "2026-12-25", // Christmas Day
];

// Fixed-date holidays in 2027 only; movable festivals are not listed yet
const LISTED_HOLIDAYS_2027: string[] = [
  "2027-01-26", // Republic Day
  "2027-03-26", // Good Friday
  "2027-04-14", // Dr. B. R. Ambedkar Jayanti
  "2027-08-15", // Independence Day
  "2027-10-02", // Mahatma Gandhi's Birthday
  "2027-12-25", // Christmas Day
];

const LISTED_HOLIDAYS = [
  ...LISTED_HOLIDAYS_2024,
  ...LISTED_HOLIDAYS_2025,
  ...LISTED_HOLIDAYS_2026,
  ...LISTED_HOLIDAYS_2027,
];

/** The last year whose festival holidays are in the list above. */
export const HOLIDAYS_COVERED_THROUGH = 2026;

/** Whether the date is on a central holiday list but courts may still be open, depending on the state. */
export function mayBeCourtHoliday(date: Date): boolean {
  return !isCourtHoliday(date) && LISTED_HOLIDAYS.includes(format(date, "yyyy-MM-dd"));
}

/**
 * Plain notice for a last date the court may be closed on, or for a year with no festival list.
 * The date itself is not moved, because a court that is open that day would treat a later filing as late.
 */
export function holidayNotice(lastDate: Date, sectionFourApplies = true, includeYear = true): string | undefined {
  const year = lastDate.getFullYear();
  const shown = format(lastDate, "d MMMM yyyy");
  const reopening = "If your court is closed that day, filing on the day it reopens is in time (section 4).";
  const notices: string[] = [];
  if (mayBeCourtHoliday(lastDate)) {
    notices.push(
      `The last day, ${shown}, is a holiday in some states, but your court may be open. The date is not moved. Check your court's calendar. ${sectionFourApplies ? reopening : "If it is closed, file before that day."}`
    );
  } else if (lastDate.getDay() === 6 && !isCourtHoliday(lastDate)) {
    notices.push(
      sectionFourApplies
        ? `The last day, ${shown}, is a Saturday. Many courts sit on some Saturdays, so the date is not moved. ${reopening}`
        : `The last day, ${shown}, is a Saturday. If your court is closed that day, file on the Friday before.`
    );
  }
  if (includeYear) {
    const yearNotice = uncoveredYearNotice(year, sectionFourApplies);
    if (yearNotice) notices.push(yearNotice);
  }
  return notices.length > 0 ? notices.join(" ") : undefined;
}

/** Notice for a year with no festival list. Say section 4 applies only if it does for every date shown. */
export function uncoveredYearNotice(year: number, sectionFourApplies: boolean): string | undefined {
  if (year <= HOLIDAYS_COVERED_THROUGH) return undefined;
  const closed = sectionFourApplies
    ? "Only Sundays, 26 January, 15 August and 2 October are treated as closed. Section 4 still applies if the court is closed on the last day."
    : "Check that the court is open on the last day.";
  return `Other court holidays for ${year} are not included in this result. ${closed} Check the court calendar for ${year}.`;
}

/**
 * Whether every court is certainly closed: Sundays and the three national holidays.
 * Festivals and Saturdays are left out because some courts sit on them, and moving a deadline past
 * an open day would make a filing late. `holidayNotice` warns about those days instead.
 */
export function isCourtHoliday(date: Date): boolean {
  return date.getDay() === 0 || ALWAYS_CLOSED.includes(format(date, "MM-dd"));
}

/**
 * Get next working day if current day is a holiday
 */
export function getNextWorkingDay(date: Date): Date {
  let currentDate = startOfDay(date);
  while (isCourtHoliday(currentDate)) {
    currentDate = addDays(currentDate, 1);
  }
  return currentDate;
}

export interface CopyExclusionResult {
  excludedDays: number;
  preCovidDays: number;
  postCovidDays: number;
  covidOverlapDays: number;
  expiredBeforeApplication: boolean;
  description: string;
}

export interface CopyExclusionOptions {
  /** First day counted towards limitation (Section 12(1): judgmentDate + 1 day). */
  computationStartDate?: Date;
  /** Unexcluded expiry of the prescribed period (including COVID pause if applicable). */
  periodEnd?: Date;
  /** Exclude days inside 15 March 2020 to 28 February 2022 so they are not double-counted with the COVID pause. Default true. */
  excludeCovidWindow?: boolean;
}

/**
 * Calculate excluded days for certified copy period (Section 12(2)-(4), Limitation Act).
 * Counting stops when the copy is ready, not when it is collected (`readyDate ?? receivedDate`).
 * This is the earlier, safer reading of "time requisite".
 */
export function calculateCopyExclusionDays(
  certifiedCopy: CertifiedCopyDates,
  options?: CopyExclusionOptions
): CopyExclusionResult {
  const copyEndIso = certifiedCopy.readyDate || certifiedCopy.receivedDate;
  if (!certifiedCopy.appliedDate || !copyEndIso) {
    return {
      excludedDays: 0,
      preCovidDays: 0,
      postCovidDays: 0,
      covidOverlapDays: 0,
      expiredBeforeApplication: false,
      description: "No certified copy exclusion applied",
    };
  }

  const appliedDate = startOfDay(parseISO(certifiedCopy.appliedDate));
  const copyEndDate = startOfDay(parseISO(copyEndIso));
  const endKind = certifiedCopy.readyDate ? "ready" : "received";

  if (isAfter(appliedDate, copyEndDate)) {
    throw new Error(`Applied date cannot be after ${endKind} date`);
  }

  if (certifiedCopy.readyDate && certifiedCopy.receivedDate) {
    const readyDate = startOfDay(parseISO(certifiedCopy.readyDate));
    const receivedDate = startOfDay(parseISO(certifiedCopy.receivedDate));
    if (isAfter(readyDate, receivedDate)) {
      throw new Error("Certified copy ready date cannot be after received date");
    }
  }

  // Section 12(2) cannot resurrect a limitation period that had already expired before the copy was applied for.
  if (options?.periodEnd && isAfter(appliedDate, options.periodEnd)) {
    return {
      excludedDays: 0,
      preCovidDays: 0,
      postCovidDays: 0,
      covidOverlapDays: 0,
      expiredBeforeApplication: true,
      description: `0 days excluded: certified copy was applied for on ${format(appliedDate, "dd MMM yyyy")}, after the prescribed period had already expired on ${format(options.periodEnd, "dd MMM yyyy")}, so section 12(2) cannot revive it`,
    };
  }

  // Avoid double-excluding the judgment date, which is already excluded by Section 12(1).
  const effectiveApplied =
    options?.computationStartDate && isAfter(options.computationStartDate, appliedDate)
      ? options.computationStartDate
      : appliedDate;

  if (isAfter(effectiveApplied, copyEndDate)) {
    return {
      excludedDays: 0,
      preCovidDays: 0,
      postCovidDays: 0,
      covidOverlapDays: 0,
      expiredBeforeApplication: false,
      description: "0 days excluded (certified copy was ready on judgment date, already excluded under section 12(1))",
    };
  }

  if (options?.excludeCovidWindow === false) {
    const excludedDays = differenceInDays(copyEndDate, effectiveApplied) + 1;
    return {
      excludedDays,
      preCovidDays: 0,
      postCovidDays: excludedDays,
      covidOverlapDays: 0,
      expiredBeforeApplication: false,
      description: `${excludedDays} days excluded (${format(effectiveApplied, "dd MMM yyyy")} to ${format(copyEndDate, "dd MMM yyyy")}) for obtaining certified copy`,
    };
  }

  const split = splitDaysAroundCovid(effectiveApplied, copyEndDate);
  const excludedDays = split.outsideCovid;
  const description =
    split.covidOverlap > 0
      ? `${excludedDays} days excluded outside the COVID-19 pause (${format(effectiveApplied, "dd MMM yyyy")} to ${format(copyEndDate, "dd MMM yyyy")}; ${split.covidOverlap} days inside 15 Mar 2020 to 28 Feb 2022 already excluded)`
      : `${excludedDays} days excluded (${format(effectiveApplied, "dd MMM yyyy")} to ${format(copyEndDate, "dd MMM yyyy")}) for obtaining certified copy`;

  return {
    excludedDays,
    preCovidDays: split.preCovid,
    postCovidDays: split.postCovid,
    covidOverlapDays: split.covidOverlap,
    expiredBeforeApplication: false,
    description,
  };
}

/**
 * Main calculation function
 */
export function calculateLastDate(
  judgmentDate: string,
  period: number | { years: number },
  certifiedCopy?: CertifiedCopyDates,
  copyExclusionAllowed: boolean = true
): { calculation: DateCalculation; auditLog: AuditEntry[]; covidNote?: string } {
  const auditLog: AuditEntry[] = [];

  const startDate = startOfDay(parseISO(judgmentDate));
  auditLog.push({
    step: "Parse judgment date",
    input: { judgmentDate },
    output: { parsedDate: format(startDate, "yyyy-MM-dd") },
    timestamp: new Date().toISOString(),
  });

  const computationStartDate = addDays(startDate, 1);
  auditLog.push({
    step: "Exclude judgment date (Section 12(1))",
    input: { judgmentDate: format(startDate, "yyyy-MM-dd") },
    output: { computationStart: format(computationStartDate, "yyyy-MM-dd") },
    timestamp: new Date().toISOString(),
  });

  // A period in years ends on the same calendar date that many years on;
  // a period in days is counted from the day after the judgment (startDate + period === computationStartDate + period - 1).
  const baseEndFrom = (s: Date): Date =>
    typeof period === "number" ? addDays(s, period) : addYears(s, period.years);
  const basePeriodEnd = baseEndFrom(startDate);
  const limitationDays = differenceInDays(basePeriodEnd, startDate);

  // Unexcluded expiry (accounting for COVID pause if applicable) determines whether a copy application was in time.
  const unexcludedCovid = applyCovidOrder(startDate, baseEndFrom);
  const effectivePeriodEnd = unexcludedCovid.end;

  let excludedDays = 0;
  let preCovidDays = 0;
  let postCovidDays = 0;
  let excludedPeriodDescription: string | undefined;

  const copyEndIso = certifiedCopy?.readyDate || certifiedCopy?.receivedDate;
  if (copyExclusionAllowed && certifiedCopy?.appliedDate && copyEndIso) {
    const exclusion = calculateCopyExclusionDays(certifiedCopy, {
      computationStartDate,
      periodEnd: effectivePeriodEnd,
      excludeCovidWindow: true,
    });
    excludedDays = exclusion.excludedDays;
    preCovidDays = exclusion.preCovidDays;
    postCovidDays = exclusion.postCovidDays;
    excludedPeriodDescription = exclusion.description;

    auditLog.push({
      step: "Calculate certified copy exclusion (Section 12(2))",
      input: { certifiedCopy },
      output: {
        excludedDays,
        expiredBeforeApplication: exclusion.expiredBeforeApplication,
        covidOverlapDays: exclusion.covidOverlapDays,
        description: excludedPeriodDescription,
      },
      timestamp: new Date().toISOString(),
    });
  }

  const covid = applyCovidOrder(startDate, (s) => addDays(baseEndFrom(s), preCovidDays), postCovidDays);
  const rawLastDate = covid.applied ? covid.end : addDays(basePeriodEnd, excludedDays);
  const totalDays = differenceInDays(rawLastDate, computationStartDate);

  auditLog.push({
    step: "Calculate raw last date",
    input: { limitationDays, excludedDays, computationStart: format(computationStartDate, "yyyy-MM-dd") },
    output: { rawLastDate: format(rawLastDate, "yyyy-MM-dd"), totalDays },
    timestamp: new Date().toISOString(),
  });

  if (covid.applied) {
    auditLog.push({
      step: "Apply Supreme Court COVID-19 order of 10 January 2022",
      input: { startDate: format(startDate, "yyyy-MM-dd") },
      output: { covidAdjustedRawLastDate: format(rawLastDate, "yyyy-MM-dd") },
      timestamp: new Date().toISOString(),
    });
  }

  const isHolidayAdjusted = isCourtHoliday(rawLastDate);
  const finalLastDate = isHolidayAdjusted ? getNextWorkingDay(rawLastDate) : rawLastDate;

  if (isHolidayAdjusted) {
    auditLog.push({
      step: "Adjust for court holiday (Section 4)",
      input: { rawLastDate: format(rawLastDate, "yyyy-MM-dd"), isHoliday: true },
      output: { adjustedLastDate: format(finalLastDate, "yyyy-MM-dd") },
      timestamp: new Date().toISOString(),
    });
  }

  const calculation: DateCalculation = {
    startDate,
    limitationDays,
    excludedDays,
    excludedPeriodDescription,
    lastDate: finalLastDate,
    isHolidayAdjusted,
    originalLastDate: isHolidayAdjusted ? rawLastDate : undefined,
  };

  return { calculation, auditLog, covidNote: covid.applied ? covid.note : undefined };
}

/**
 * Calculate days remaining until limitation expires
 */
export function calculateDaysRemaining(lastDate: Date): number {
  const today = startOfDay(new Date());
  const limitDate = startOfDay(lastDate);
  return differenceInDays(limitDate, today);
}

/**
 * Check if limitation has expired
 */
export function isExpired(lastDate: Date): boolean {
  const today = startOfDay(new Date());
  return isBefore(lastDate, today);
}

/**
 * Format date for display
 */
export function formatDisplayDate(date: Date): string {
  return format(date, "dd MMMM yyyy (EEEE)");
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseValidIso(value: string): Date | null {
  if (!ISO_DATE_RE.test(value)) return null;
  const parsed = parseISO(value);
  if (Number.isNaN(parsed.getTime())) return null;
  if (format(parsed, "yyyy-MM-dd") !== value) return null;
  return startOfDay(parsed);
}

/**
 * Validate date inputs
 */
export function validateDates(
  judgmentDate: string,
  certifiedCopy?: CertifiedCopyDates,
  certificateDate?: string
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const today = startOfDay(new Date());

  const jDate = parseValidIso(judgmentDate);
  if (!jDate) {
    errors.push("Invalid judgment date");
    return { isValid: false, errors };
  }
  if (isAfter(jDate, today)) {
    errors.push("Judgment date cannot be in the future");
  }

  if (certificateDate) {
    const cDate = parseValidIso(certificateDate);
    if (!cDate) {
      errors.push("Invalid certificate date");
    } else {
      if (isBefore(cDate, jDate)) errors.push("Certificate date cannot be before judgment date");
      if (isAfter(cDate, today)) errors.push("Certificate date cannot be in the future");
    }
  }

  if (certifiedCopy) {
    let appliedDate: Date | null = null;
    let readyDate: Date | null = null;
    let receivedDate: Date | null = null;

    if (certifiedCopy.appliedDate) {
      appliedDate = parseValidIso(certifiedCopy.appliedDate);
      if (!appliedDate) {
        errors.push("Invalid certified copy application date");
      } else {
        if (isBefore(appliedDate, jDate)) {
          errors.push("Certified copy application date cannot be before judgment date");
        }
        if (isAfter(appliedDate, today)) {
          errors.push("Certified copy application date cannot be in the future");
        }
      }
    }

    if (certifiedCopy.readyDate) {
      readyDate = parseValidIso(certifiedCopy.readyDate);
      if (!readyDate) {
        errors.push("Invalid certified copy ready date");
      } else {
        if (isAfter(readyDate, today)) {
          errors.push("Certified copy ready date cannot be in the future");
        }
        if (appliedDate && isBefore(readyDate, appliedDate)) {
          errors.push("Certified copy ready date cannot be before application date");
        }
      }
    }

    if (certifiedCopy.receivedDate) {
      receivedDate = parseValidIso(certifiedCopy.receivedDate);
      if (!receivedDate) {
        errors.push("Invalid certified copy received date");
      } else {
        if (isAfter(receivedDate, today)) {
          errors.push("Certified copy received date cannot be in the future");
        }
        if (appliedDate && isBefore(receivedDate, appliedDate)) {
          errors.push("Certified copy received date cannot be before application date");
        }
      }
    }

    if (readyDate && receivedDate && isAfter(readyDate, receivedDate)) {
      errors.push("Certified copy ready date cannot be after received date");
    }
  }

  return { isValid: errors.length === 0, errors };
}
