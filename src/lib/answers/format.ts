import { VERIFICATION, type ToolId } from '@/data/verification';
import { formatAmount } from '@/lib/court-fee/utils/format-currency';

const DATE_FORMAT = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "10 December 2026" from an ISO date. */
export function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

/** "Rs. 1,00,000" with a non-breaking space so an amount never splits across lines. */
export function rupees(amount: number): string {
  return `Rs. ${formatAmount(amount)}`;
}

export function checkedOn(tool: ToolId): string {
  return VERIFICATION[tool].checkedOn;
}

/** "Sec 35(2)" gives "section 35(2)"; "Art. 6" gives "Schedule I, Article 6"; "Sch II Art. 1" gives "Schedule II, Article 1". */
export function sectionWords(label: string): string {
  return label.replace(/^Sch II Art\. /, 'Schedule II, Article ').replace(/^Sec /, 'section ').replace(/^Art\. /, 'Schedule I, Article ').replace(/ \/ Art\. /, ' and Schedule I, Article ');
}

/** The number part of a section label: "Sec 35(2)" gives "35(2)". */
export function sectionNumber(label: string): string {
  return label.replace(/^(Sec|Art\.|Sch II Art\.)\s+/, '').split(' ')[0];
}
