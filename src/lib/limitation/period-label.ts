import type { LimitationRule } from "@/types/limitation";

function daysLabel(days: number): string {
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const remainingDays = days % 365;
    if (remainingDays === 0) return `${years} year${years > 1 ? "s" : ""}`;
    return `${years} year${years > 1 ? "s" : ""} ${remainingDays} days`;
  }
  return `${days} days`;
}

/** Plain-words length of a rule's period, for results and the rules table. */
export function periodLabel(rule: Pick<LimitationRule, "limitationDays" | "limitationYears">): string {
  if (rule.limitationYears !== undefined) {
    return `${rule.limitationYears} year${rule.limitationYears > 1 ? "s" : ""}`;
  }
  if (rule.limitationDays === null) return "No fixed period";
  return daysLabel(rule.limitationDays);
}
