/**
 * Debts Recovery Tribunal fees.
 * Rule 7(2), DRT (Procedure) Rules 1993, as substituted by G.S.R. 44(E), 21 January 2003.
 * Row 1 (recovery application) is official text. Rows 2 to 6 come from the DRT's own website copy;
 * the 2003 Gazette was not found. Fee changes after 2020 were not confirmed against the Gazette.
 * Rule 8(2), DRAT (Procedure) Rules 1994, for appeals to the Appellate Tribunal.
 */

export const LAKH = 1_00_000;

/** The Act does not apply to a debt below this (S.O. 4312(E), 6 September 2018). */
export const DRT_DEBT_THRESHOLD = 20 * LAKH;
export const RECOVERY_BASE_FEE = 12_000;
export const RECOVERY_MAX_FEE = 1_50_000;
export const REVIEW_FINAL_MAX_FEE = 15_000;
export const REVIEW_INTERIM_FEE = 125;
export const INTERLOCUTORY_FEE = 250;
export const VAKALATNAMA_FEE = 5;

function assertDebt(debt: number): void {
  if (!Number.isFinite(debt) || debt <= 0) throw new RangeError('Debt must be more than zero');
}

/** Whole lakhs, counting a part of a lakh as a full lakh. */
const lakhsOrPart = (amount: number) => Math.ceil(amount / LAKH);

/** Rule 7(2) rows 1 and 2: recovery application and counter-claim. Does not apply the Rs 20 lakh threshold. */
export function recoveryApplicationFee(debt: number): number {
  assertDebt(debt);
  if (debt <= 10 * LAKH) return RECOVERY_BASE_FEE;
  return Math.min(RECOVERY_BASE_FEE + 1_000 * lakhsOrPart(debt - 10 * LAKH), RECOVERY_MAX_FEE);
}

/** Row 3(b): review of a final order is half the application fee, up to Rs 15,000. */
export function reviewFinalOrderFee(debt: number): number {
  return Math.min(recoveryApplicationFee(debt) / 2, REVIEW_FINAL_MAX_FEE);
}

/** Row 5 (Recovery Officer appeal) and the DRAT appeal fee in rule 8(2) use the same three steps. */
export function threeStepFee(debt: number): number {
  assertDebt(debt);
  if (debt < 10 * LAKH) return 12_000;
  return debt < 30 * LAKH ? 20_000 : 30_000;
}

export const recoveryOfficerAppealFee = threeStepFee;
export const dratAppealFee = threeStepFee;

export function belowDrtThreshold(debt: number): boolean {
  return debt < DRT_DEBT_THRESHOLD;
}

/** Section 21: deposit of 50% of the debt the DRT decided; the DRAT may reduce it, but not below 25%. */
export function dratDeposit(debtDecided: number): { readonly usual: number; readonly lowest: number } {
  assertDebt(debtDecided);
  return { usual: Math.ceil(debtDecided * 0.5), lowest: Math.ceil(debtDecided * 0.25) };
}

export type SarfaesiParty = 'borrower' | 'other';

/** Rule 13(2) Security Interest (Enforcement) Rules 2002, clause 1(a) to 1(d). Also the fee for a section 18 appeal. */
export function sarfaesiFee(debt: number, party: SarfaesiParty): number {
  assertDebt(debt);
  const borrower = party === 'borrower';
  const perLakh = borrower ? 500 : 125;
  if (debt < 10 * LAKH) return perLakh * lakhsOrPart(debt);
  const base = borrower ? 5_000 : 1_250;
  const step = borrower ? 250 : 125;
  const cap = borrower ? 1_00_000 : 50_000;
  return Math.min(base + step * lakhsOrPart(debt - 10 * LAKH), cap);
}

/** Rule 13(2) clause 1(e): any other application by any person. */
export const SARFAESI_OTHER_APPLICATION_FEE = 200;

export interface FeeRow {
  readonly filing: string;
  readonly fee: string;
  readonly rule: string;
  readonly ownSiteCopy: boolean;
}

/** Rule 7(2) as a table, for the reference section. Fees are written in words, not computed. */
export const DRT_RULE_7_ROWS: readonly FeeRow[] = [
  { filing: 'Recovery application, debt up to Rs 10 lakh', fee: 'Rs 12,000', rule: 'Row 1(a)', ownSiteCopy: false },
  { filing: 'Recovery application, debt above Rs 10 lakh', fee: 'Rs 12,000 plus Rs 1,000 for every lakh or part of a lakh above Rs 10 lakh. Highest fee Rs 1,50,000.', rule: 'Row 1(b)', ownSiteCopy: false },
  { filing: 'Counter-claim, up to Rs 10 lakh', fee: 'Rs 12,000', rule: 'Row 2(a)', ownSiteCopy: true },
  { filing: 'Counter-claim, above Rs 10 lakh', fee: 'Same as row 1(b). Highest fee Rs 1,50,000.', rule: 'Row 2(b)', ownSiteCopy: true },
  { filing: 'Review of an interim order', fee: 'Rs 125', rule: 'Row 3(a)', ownSiteCopy: true },
  { filing: 'Review of a final order (not a clerical correction)', fee: '50% of the application fee. Highest fee Rs 15,000.', rule: 'Row 3(b)', ownSiteCopy: true },
  { filing: 'Interlocutory application (a request during the case)', fee: 'Rs 250', rule: 'Row 4', ownSiteCopy: true },
  { filing: 'Appeal against the Recovery Officer, debt under Rs 10 lakh', fee: 'Rs 12,000', rule: 'Row 5', ownSiteCopy: true },
  { filing: 'Appeal against the Recovery Officer, Rs 10 lakh to under Rs 30 lakh', fee: 'Rs 20,000', rule: 'Row 5', ownSiteCopy: true },
  { filing: 'Appeal against the Recovery Officer, Rs 30 lakh or more', fee: 'Rs 30,000', rule: 'Row 5', ownSiteCopy: true },
  { filing: 'Vakalatnama (the lawyer\'s authority paper)', fee: 'Rs 5', rule: 'Row 6', ownSiteCopy: true },
];

export type DrtFiling =
  | 'recovery'
  | 'counterclaim'
  | 'review-final'
  | 'review-interim'
  | 'interlocutory'
  | 'recovery-officer-appeal'
  | 'drat-appeal'
  | 'sarfaesi-17-borrower'
  | 'sarfaesi-17-other'
  | 'sarfaesi-18-borrower'
  | 'sarfaesi-18-other'
  | 'sarfaesi-other-application';

export interface FilingInfo {
  readonly id: DrtFiling;
  readonly label: string;
  readonly needsDebt: boolean;
  readonly debtLabel?: string;
  readonly rule: string;
  readonly timeLimit?: string;
  readonly deposit?: string;
  readonly ownSiteCopy: boolean;
}

const SARFAESI_17_TIME = 'Within 45 days of the bank taking the measure (section 17(1)).';
const SARFAESI_18_TIME = 'Within 30 days of receiving the DRT order (section 18).';
const SARFAESI_18_DEPOSIT = 'A borrower must deposit 50% of the debt. The Appellate Tribunal can reduce this to not less than 25%.';

export const FILINGS: readonly FilingInfo[] = [
  { id: 'recovery', label: 'Recovery application by a bank (section 19)', needsDebt: true, debtLabel: 'Debt claimed', rule: 'Rule 7(2), row 1, DRT Procedure Rules 1993', ownSiteCopy: false },
  { id: 'counterclaim', label: 'Counter-claim by the borrower (section 19(8))', needsDebt: true, debtLabel: 'Amount of the counter-claim', rule: 'Rule 7(2), row 2, DRT Procedure Rules 1993', ownSiteCopy: true },
  { id: 'review-final', label: 'Review of a final DRT order', needsDebt: true, debtLabel: 'Debt in the application', rule: 'Rule 7(2), row 3(b), DRT Procedure Rules 1993', timeLimit: '30 days (rule 5A(2)). This period is from a secondary source only.', ownSiteCopy: true },
  { id: 'review-interim', label: 'Review of an interim DRT order', needsDebt: false, rule: 'Rule 7(2), row 3(a), DRT Procedure Rules 1993', timeLimit: '30 days (rule 5A(2)). This period is from a secondary source only.', ownSiteCopy: true },
  { id: 'interlocutory', label: 'Interlocutory application (a request during the case)', needsDebt: false, rule: 'Rule 7(2), row 4, DRT Procedure Rules 1993', ownSiteCopy: true },
  { id: 'recovery-officer-appeal', label: 'Appeal against the Recovery Officer', needsDebt: true, debtLabel: 'Debt', rule: 'Rule 7(2), row 5, DRT Procedure Rules 1993', timeLimit: '30 days from the date the order copy is issued (section 30).', deposit: 'A deposit of 50% is needed to appeal (section 30A).', ownSiteCopy: true },
  { id: 'drat-appeal', label: 'Appeal to the DRAT against a DRT order', needsDebt: true, debtLabel: 'Debt due as decided by the DRT', rule: 'Rule 8(2), DRAT Procedure Rules 1994', timeLimit: '30 days from receiving the order copy. A late appeal can be allowed for sufficient cause (section 20(3)).', deposit: 'The appellant must deposit 50% of the debt the DRT decided. The DRAT can reduce this to not less than 25% (section 21).', ownSiteCopy: false },
  { id: 'sarfaesi-17-borrower', label: 'SARFAESI section 17 application by the borrower', needsDebt: true, debtLabel: 'Debt', rule: 'Rule 13(2), clause 1(a) and (b), Security Interest (Enforcement) Rules 2002', timeLimit: SARFAESI_17_TIME, ownSiteCopy: false },
  { id: 'sarfaesi-17-other', label: 'SARFAESI section 17 application by someone other than the borrower', needsDebt: true, debtLabel: 'Debt', rule: 'Rule 13(2), clause 1(c) and (d), and rule 13A, Security Interest (Enforcement) Rules 2002', timeLimit: SARFAESI_17_TIME, ownSiteCopy: false },
  { id: 'sarfaesi-18-borrower', label: 'SARFAESI section 18 appeal by the borrower', needsDebt: true, debtLabel: 'Debt', rule: 'Rule 13(2), clause 2, Security Interest (Enforcement) Rules 2002', timeLimit: SARFAESI_18_TIME, deposit: SARFAESI_18_DEPOSIT, ownSiteCopy: false },
  { id: 'sarfaesi-18-other', label: 'SARFAESI section 18 appeal by someone other than the borrower', needsDebt: true, debtLabel: 'Debt', rule: 'Rule 13(2), clause 2, Security Interest (Enforcement) Rules 2002', timeLimit: SARFAESI_18_TIME, ownSiteCopy: false },
  { id: 'sarfaesi-other-application', label: 'Any other SARFAESI application', needsDebt: false, rule: 'Rule 13(2), clause 1(e), Security Interest (Enforcement) Rules 2002', ownSiteCopy: false },
];

export interface DrtFeeResult {
  readonly filing: FilingInfo;
  /** null when the DRT cannot take the matter (debt below the threshold). */
  readonly fee: number | null;
  readonly belowThreshold: boolean;
  readonly deposit?: { readonly usual: number; readonly lowest: number };
}

export function calculateDrtFee(id: DrtFiling, debt?: number): DrtFeeResult {
  const filing = FILINGS.find((f) => f.id === id);
  if (!filing) throw new Error(`Unknown filing ${id}`);
  if (filing.needsDebt && (debt === undefined || !(debt > 0))) throw new RangeError('Debt must be more than zero');
  const d = debt as number;
  const none = { filing, belowThreshold: false } as const;
  switch (id) {
    case 'recovery':
      return belowDrtThreshold(d) ? { filing, fee: null, belowThreshold: true } : { ...none, fee: recoveryApplicationFee(d) };
    case 'counterclaim': return { ...none, fee: recoveryApplicationFee(d) };
    case 'review-final': return { ...none, fee: reviewFinalOrderFee(d) };
    case 'review-interim': return { ...none, fee: REVIEW_INTERIM_FEE };
    case 'interlocutory': return { ...none, fee: INTERLOCUTORY_FEE };
    case 'recovery-officer-appeal': return { ...none, fee: recoveryOfficerAppealFee(d) };
    case 'drat-appeal': return { ...none, fee: dratAppealFee(d), deposit: dratDeposit(d) };
    case 'sarfaesi-17-borrower':
    case 'sarfaesi-18-borrower': return { ...none, fee: sarfaesiFee(d, 'borrower') };
    case 'sarfaesi-17-other':
    case 'sarfaesi-18-other': return { ...none, fee: sarfaesiFee(d, 'other') };
    case 'sarfaesi-other-application': return { ...none, fee: SARFAESI_OTHER_APPLICATION_FEE };
  }
}
