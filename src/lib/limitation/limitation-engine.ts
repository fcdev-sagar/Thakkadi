import {
  CaseInput,
  LegalOption,
  CalculationResult,
  AuditEntry,
  LimitationRule,
} from "@/types/limitation";
import {
  findApplicableRules,
  ACTION_NAMES,
  COURT_NAMES,
  CONFIDENCE_EXPLANATIONS,
} from "@/data/limitation-rules";
import {
  calculateLastDate,
  calculateDaysRemaining,
  getNextWorkingDay,
  holidayNotice,
  isCourtHoliday,
  isExpired,
  formatDisplayDate,
  validateDates,
} from "./date-calculator";
import { periodLabel } from "./period-label";
import { applyCovidOrder } from "./covid";
import { format, parseISO } from "date-fns";

/**
 * Limitation Calculation Engine
 *
 * DESIGN PRINCIPLE: Deterministic, rule-based, fully auditable
 * NO AI/ML used in calculations
 */

export const CERTIFICATE_PENDING_NOTE =
  "Starts from the date the High Court grants the certificate. Add that date above to see your deadline.";

const DISCLAIMER = `
IMPORTANT DISCLAIMER:
This tool provides indicative timelines based on general provisions of law.
It is NOT legal advice. Actual limitation periods may vary based on:
- Specific court rules and practice directions
- Judicial interpretation and discretion
- State-specific variations
- Individual case circumstances

Please consult a qualified legal professional before taking any action.
The creators of this tool are not liable for any decisions made based on this information.
`.trim();

/**
 * Main calculation function
 */
export function calculateLimitation(input: CaseInput): CalculationResult {
  const masterAuditLog: AuditEntry[] = [];

  const validation = validateDates(input.judgmentDate, input.certifiedCopy, input.certificateDate);
  if (!validation.isValid) {
    throw new Error(`Invalid input: ${validation.errors.join(", ")}`);
  }

  masterAuditLog.push({
    step: "Input validation",
    input: { caseInput: input },
    output: { isValid: true },
    timestamp: new Date().toISOString(),
  });

  const applicableRules = findApplicableRules(
    input.caseType,
    input.courtLevel,
    input.judgmentType
  );

  masterAuditLog.push({
    step: "Find applicable rules",
    input: {
      caseType: input.caseType,
      courtLevel: input.courtLevel,
      judgmentType: input.judgmentType,
    },
    output: { rulesFound: applicableRules.length, ruleIds: applicableRules.map((r) => r.id) },
    timestamp: new Date().toISOString(),
  });

  if (applicableRules.length === 0) {
    return {
      input,
      options: [],
      calculatedAt: new Date().toISOString(),
      disclaimer: DISCLAIMER,
      auditLog: masterAuditLog,
    };
  }

  const options: LegalOption[] = applicableRules.map((rule) => {
    return calculateOption(input, rule, masterAuditLog);
  });

  // Dated options first (soonest deadline first), then options with no fixed
  // period, then expired ones.
  const rank = (o: LegalOption) => (o.isExpired ? 2 : o.daysRemaining === null ? 1 : 0);
  options.sort((a, b) => {
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    if (a.daysRemaining !== b.daysRemaining && a.daysRemaining !== null && b.daysRemaining !== null) {
      return a.daysRemaining - b.daysRemaining;
    }
    const confidenceOrder = { high: 0, medium: 1, low: 2 };
    return confidenceOrder[a.confidenceLevel] - confidenceOrder[b.confidenceLevel];
  });

  return {
    input,
    options,
    calculatedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER,
    auditLog: masterAuditLog,
  };
}

function calculateOption(
  input: CaseInput,
  rule: LimitationRule,
  masterAuditLog: AuditEntry[]
): LegalOption {
  const common = {
    action: rule.action,
    actionName: ACTION_NAMES[rule.action] || rule.action,
    description: getActionDescription(rule),
    forum: COURT_NAMES[rule.toCourt] || rule.toCourt,
    forumCourt: rule.toCourt,
    limitationPeriod: periodLabel(rule),
    lawReference: rule.lawReference,
    section: rule.section,
    confidenceLevel: rule.confidenceLevel,
    confidenceExplanation: CONFIDENCE_EXPLANATIONS[rule.confidenceLevel],
    additionalNotes: rule.additionalNotes,
    countedFrom: rule.countedFrom,
    stateNote: rule.stateNote,
    alternativeGroup: rule.alternativeGroup,
  };

  // Appeal on a certificate: the 60 days start from the certificate, so without its date there is no deadline to show.
  if (rule.startsFromCertificate && !input.certificateDate) {
    masterAuditLog.push({
      step: `Calculate ${rule.action} limitation`,
      input: { rule: rule.id },
      output: { awaitingCertificate: true },
      timestamp: new Date().toISOString(),
    });
    return {
      ...common,
      limitationDays: rule.limitationDays,
      excludedDays: 0,
      lastDate: null,
      formattedLastDate: null,
      daysRemaining: null,
      awaitingStart: CERTIFICATE_PENDING_NOTE,
      isExpired: false,
      calculation: null,
    };
  }

  // No fixed period (for example a curative petition): show the rule's text, never a date.
  if (rule.limitationDays === null && rule.limitationYears === undefined) {
    masterAuditLog.push({
      step: `Calculate ${rule.action} limitation`,
      input: { rule: rule.id },
      output: { noFixedPeriod: rule.noFixedPeriod ?? null },
      timestamp: new Date().toISOString(),
    });
    return {
      ...common,
      limitationDays: null,
      excludedDays: 0,
      lastDate: null,
      formattedLastDate: null,
      daysRemaining: null,
      noFixedPeriod: rule.noFixedPeriod,
      isExpired: false,
      calculation: null,
    };
  }

  // The certificate date starts the count. Copy dates given for the judgment are not time spent on the certificate.
  const fromCertificate = rule.startsFromCertificate === true && input.certificateDate !== undefined;
  const startDate = fromCertificate ? (input.certificateDate as string) : input.judgmentDate;
  const copyDates =
    fromCertificate && input.certifiedCopy?.appliedDate && input.certifiedCopy.appliedDate < startDate
      ? undefined
      : input.certifiedCopy;
  const period = rule.limitationYears !== undefined ? { years: rule.limitationYears } : (rule.limitationDays as number);
  const first = calculateLastDate(startDate, period, copyDates, rule.copyExclusionAllowed);
  const { auditLog } = first;
  let calculation = first.calculation;

  // The Supreme Court's COVID-19 order of 10 January 2022 changes any period that runs through 15 March 2020 to 28 February 2022.
  const dayBeforeAdjustment = (from: Date) => {
    const c = calculateLastDate(format(from, "yyyy-MM-dd"), period, copyDates, rule.copyExclusionAllowed).calculation;
    return c.originalLastDate ?? c.lastDate;
  };
  const covid = applyCovidOrder(parseISO(startDate), dayBeforeAdjustment);
  if (covid.applied) {
    const closed = isCourtHoliday(covid.end);
    calculation = {
      ...calculation,
      lastDate: closed ? getNextWorkingDay(covid.end) : covid.end,
      isHolidayAdjusted: closed,
      originalLastDate: closed ? covid.end : undefined,
    };
    auditLog.push({
      step: "Apply Supreme Court COVID-19 order of 10 January 2022",
      input: { startDate },
      output: { lastDate: format(calculation.lastDate, "yyyy-MM-dd") },
      timestamp: new Date().toISOString(),
    });
  }

  masterAuditLog.push({
    step: `Calculate ${rule.action} limitation`,
    input: { rule: rule.id, limitationDays: calculation.limitationDays },
    output: {
      lastDate: format(calculation.lastDate, "yyyy-MM-dd"),
      excludedDays: calculation.excludedDays,
    },
    timestamp: new Date().toISOString(),
  });

  auditLog.forEach((entry) => {
    masterAuditLog.push({
      ...entry,
      step: `[${rule.action}] ${entry.step}`,
    });
  });

  const daysRemaining = calculateDaysRemaining(calculation.lastDate);

  return {
    ...common,
    limitationDays: calculation.limitationDays,
    excludedDays: calculation.excludedDays,
    excludedPeriodDescription: calculation.excludedPeriodDescription,
    lastDate: format(calculation.lastDate, "yyyy-MM-dd"),
    formattedLastDate: formatDisplayDate(calculation.lastDate),
    daysRemaining: Math.max(0, daysRemaining),
    isExpired: isExpired(calculation.lastDate),
    calculation,
    covidNote: covid.note,
    holidayNotice: holidayNotice(calculation.lastDate),
  };
}

function getActionDescription(rule: LimitationRule): string {
  const isCivil = rule.caseType === "civil";

  const descriptions: Record<string, string> = {
    appeal: `File an appeal against the ${isCivil ? "decree" : "judgment/order"} in the ${COURT_NAMES[rule.toCourt] || rule.toCourt}.`,
    review: `File a review petition in the same court (${COURT_NAMES[rule.fromCourt] || rule.fromCourt}) if there is an error apparent on the face of the record.`,
    revision: `File a revision petition in the ${COURT_NAMES[rule.toCourt] || rule.toCourt} to examine the legality or propriety of the order.`,
    slp: `File a Special Leave Petition in the Supreme Court under Article 136 of the Constitution.`,
    execution: `File an execution petition to enforce the decree in the ${COURT_NAMES[rule.toCourt] || rule.toCourt}.`,
    curative: `File a curative petition in the Supreme Court as a last resort after review is dismissed.`,
  };
  return descriptions[rule.action] || `Proceed with ${rule.action} in ${COURT_NAMES[rule.toCourt] || rule.toCourt}.`;
}

/**
 * Get summary statistics for results
 */
export function getResultsSummary(result: CalculationResult): {
  totalOptions: number;
  activeOptions: number;
  expiredOptions: number;
  urgentOptions: number;
  mostUrgent: LegalOption | null;
} {
  const activeOptions = result.options.filter((o) => !o.isExpired);
  const expiredOptions = result.options.filter((o) => o.isExpired);
  // Only options that certainly apply and have a date drive the banner and the urgent count.
  // Alternative routes (only one applies to a case) and options still waiting for a start date never do.
  const datedOptions = activeOptions.filter((o) => o.daysRemaining !== null && !o.alternativeGroup && !o.awaitingStart);
  const urgentOptions = datedOptions.filter((o) => (o.daysRemaining ?? Infinity) <= 7);

  return {
    totalOptions: result.options.length,
    activeOptions: activeOptions.length,
    expiredOptions: expiredOptions.length,
    urgentOptions: urgentOptions.length,
    mostUrgent: datedOptions.length > 0 ? datedOptions[0] : null,
  };
}
