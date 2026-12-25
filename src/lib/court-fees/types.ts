/**
 * Data model for the state court fee engine.
 * Every state is one plain data object. The engine reads it; it holds no state rules itself.
 * All money in the data is in rupees. The engine works in paise so that fees such as
 * Rs 48.80 per step add up exactly.
 */

export type Confidence = 'official' | 'secondary';

/** Where a rule comes from. Shown next to every fee so a reader can check it. */
export interface Provenance {
  /** Section or article, for example "Schedule I, Article 1". */
  readonly ref: string;
  /** When the rule took effect, in plain words. */
  readonly inForce: string;
  readonly sourceLabel: string;
  readonly sourceUrl: string;
  /** official = the official text was read. secondary = only a private copy or report. */
  readonly confidence: Confidence;
  readonly note?: string;
}

/** One band of a fee scale. A value that equals `upTo` still falls in this band. */
export interface StepBand {
  readonly kind: 'step';
  readonly from: number;
  /** Lower end shown in the printed chart, when it differs from `from`. */
  readonly overFrom?: number;
  readonly upTo: number | null;
  readonly base: number;
  /** Fee `per` is charged for every `step` rupees, or part of it, above `from`. */
  readonly step: number;
  readonly per: number;
}

export interface PercentBand {
  readonly kind: 'pct';
  readonly from: number;
  /** Lower end shown in the printed chart, when it differs from `from`. */
  readonly overFrom?: number;
  readonly upTo: number | null;
  readonly base: number;
  /** Percent of the amount above `from`. */
  readonly pct: number;
}

export type Band = StepBand | PercentBand;

export interface Scale {
  readonly label: string;
  readonly bands: readonly Band[];
  /** The fee on this scale never goes above this. */
  readonly maxFee?: number;
}

export interface ValueInput {
  readonly label: string;
  readonly help?: string;
  /** The fee is worked out on this fraction of the value you enter, for example 3/4 of market value. */
  readonly fraction?: readonly [number, number];
  readonly fractionText?: string;
  /** The value used for the fee is never lower than this. */
  readonly floor?: number;
}

export type FeeSpec =
  | {
      readonly kind: 'scale';
      readonly scale: string;
      readonly input: ValueInput;
      /** Part of the scale fee that is payable, for example 1/2. */
      readonly feeFraction?: readonly [number, number];
      readonly feeFractionText?: string;
      readonly minFee?: number;
      /** Cap for this filing only, for example a defamation suit. */
      readonly maxFee?: number;
    }
  | { readonly kind: 'fixed'; readonly amount: number; readonly unit?: string }
  | {
      readonly kind: 'choice';
      readonly label: string;
      readonly options: readonly { readonly id: string; readonly label: string; readonly amount: number }[];
    }
  | {
      readonly kind: 'valueBands';
      readonly input: ValueInput;
      /** A value equal to `upTo` pays the fee of that band unless `exclusive` is true ("less than `upTo`"). */
      readonly bands: readonly { readonly upTo: number | null; readonly exclusive?: boolean; readonly fee: number }[];
    }
  | {
      readonly kind: 'percent';
      readonly input: ValueInput;
      readonly pct: number;
      readonly cap?: number;
    }
  | {
      /** One rate, picked by the size of the value, applied to the whole value. */
      readonly kind: 'wholeRate';
      readonly input: ValueInput;
      /** The chart starts at this value. Anything lower is not covered unless `nilUpTo` applies. */
      readonly startsAt: number;
      /** Values up to and including this threshold pay Nil (e.g. AP/TS probate up to Rs. 1,000). */
      readonly nilUpTo?: number;
      readonly bands: readonly { readonly upTo: number | null; readonly pct: number }[];
      readonly cap?: number;
    };

export interface Filing {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly hint?: string;
  readonly fee: FeeSpec;
  readonly provenance: Provenance;
}

export interface RefundRule {
  readonly id: string;
  readonly event: string;
  /** Share of the fee paid that comes back. null when the rule is not a fixed share. */
  readonly fraction: readonly [number, number] | null;
  /** Nothing comes back when the fee paid is this much or less. */
  readonly noRefundUpTo?: number;
  readonly text: string;
  /** Marks a rule that no longer applies to new cases. */
  readonly historical?: boolean;
  readonly provenance: Provenance;
}

export interface Trap {
  readonly title: string;
  readonly text: string;
}

export interface WorkedExample {
  readonly filingId: string;
  readonly value?: number;
  readonly option?: string;
  /** Says where the example comes from. */
  readonly basis: string;
}

export interface StateCourtFees {
  readonly slug: string;
  readonly name: string;
  /** false keeps the page, links and sitemap entry off the site. */
  readonly published: boolean;
  /** Key into VERIFICATION. */
  readonly verificationId: string;
  readonly law: {
    readonly name: string;
    /** One plain sentence on which law applies. */
    readonly summary: string;
  };
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly firstLine: string;
  readonly rounding: {
    readonly mode: 'none' | 'rupee-up';
    readonly text: string;
  };
  readonly scales: Readonly<Record<string, Scale>>;
  /** The scale shown as the main fee chart. */
  readonly mainScale: string;
  readonly mainScaleTitle: string;
  readonly mainScaleProvenance: Provenance;
  readonly filings: readonly Filing[];
  readonly refunds: readonly RefundRule[];
  readonly traps: readonly Trap[];
  /** Plain list of items left out because they are not confirmed from official text. */
  readonly notConfirmed: readonly string[];
  readonly examples: readonly WorkedExample[];
  /** Values for the "fee at common values" table. */
  readonly checkpoints: readonly number[];
  readonly related?: { readonly slug: string; readonly text: string };
}
