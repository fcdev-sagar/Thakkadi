// Types for the "what are you filing" paths of the limitation calculator.

export type FilingPath = 'suit' | 'cheque' | 'consumer' | 'written' | 'arbitration';

/** How well the source behind a statement was read. Shown to the user as a plain label. */
export type Evidence = 'official' | 'secondary' | 'unconfirmed';

export interface FilingNote {
  readonly text: string;
  /** Leave out for plain information. "secondary" and "unconfirmed" are labelled on screen. */
  readonly evidence?: Exclude<Evidence, 'official'>;
}

export type WrittenStatementKind = 'ordinary' | 'commercial' | 'karnataka' | 'drt' | 'consumer';
export type ArbitrationKind = 's34' | 's37_commercial' | 's37_high_court' | 's37_other_court' | 's37_within_high_court';
export type ConsumerOrderKind = 'district' | 'state' | 'national';

/** A date as yyyy-mm-dd. Empty or missing means not entered. */
export type IsoDate = string;

export type FilingInput =
  | {
      readonly path: 'suit';
      readonly articleId: string;
      readonly startDate: IsoDate;
      /** s.17: the day the fraud, mistake or hidden document was found out. */
      readonly discoveryDate?: IsoDate;
      /** ss.18 and 19: the last signed acknowledgment or part payment. */
      readonly acknowledgmentDate?: IsoDate;
      /** s.14: first and last day of the case in the wrong court. */
      readonly wrongCourtFrom?: IsoDate;
      readonly wrongCourtTo?: IsoDate;
    }
  | {
      readonly path: 'cheque';
      readonly chequeDate: IsoDate;
      readonly returnMemoDate: IsoDate;
      readonly noticeReceivedDate?: IsoDate;
    }
  | {
      readonly path: 'consumer';
      readonly causeDate: IsoDate;
      /** An order of a commission, if the user already has one. */
      readonly orderDate?: IsoDate;
      readonly orderKind?: ConsumerOrderKind;
      readonly wrongCourtFrom?: IsoDate;
      readonly wrongCourtTo?: IsoDate;
    }
  | {
      readonly path: 'written';
      readonly kind: WrittenStatementKind;
      readonly serviceDate: IsoDate;
      /** Karnataka only: the day the suit was filed. The Karnataka 120-day rule covers suits filed from 5 June 2025. */
      readonly suitFiledDate?: IsoDate;
    }
  | {
      readonly path: 'arbitration';
      readonly kind: ArbitrationKind;
      /** s.34: the day the award was received. s.37: the day of the order appealed against. */
      readonly startDate: IsoDate;
      readonly wrongCourtFrom?: IsoDate;
      readonly wrongCourtTo?: IsoDate;
    };

export interface FilingDeadline {
  readonly id: string;
  readonly title: string;
  /** One plain sentence on what this date is for. */
  readonly what: string;
  /** Plain-words length, such as "3 years". */
  readonly period: string;
  /** What time starts on, such as "the loan is made". */
  readonly startEvent: string;
  readonly startDate: IsoDate | null;
  /** The last day, as yyyy-mm-dd. Null when no date can be given. */
  readonly lastDate: IsoDate | null;
  readonly formattedLastDate: string | null;
  /** If the last day is a day the court is known to be closed, the next working day (section 4). */
  readonly nextWorkingDate?: IsoDate;
  readonly daysRemaining: number | null;
  readonly isExpired: boolean;
  readonly basis: string;
  readonly evidence: Evidence;
  readonly notes: readonly FilingNote[];
  readonly covidNote?: string;
  /** True when the date rests on a date the user did not enter. */
  readonly assumed?: boolean;
}

export interface FilingResult {
  readonly input: FilingInput;
  readonly heading: string;
  readonly deadlines: readonly FilingDeadline[];
  /** Plain facts for the whole result, such as which court hears a cheque case. */
  readonly facts: readonly { readonly title: string; readonly notes: readonly FilingNote[] }[];
  /** Shown once for the whole result. */
  readonly notices: readonly string[];
  readonly calculatedAt: string;
}
