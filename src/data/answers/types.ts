export interface AnswerSource {
  readonly label: string;
  readonly url?: string;
}

export interface AnswerTrap {
  readonly text: string;
  readonly sources: readonly AnswerSource[];
}

/** Court-by-value guidance. Filled later from research; not shown yet. */
export interface CourtByValue {
  readonly rows: readonly { readonly valueUpTo: number | null; readonly court: string }[];
  readonly source: AnswerSource;
}

export interface LimitationLink {
  /** One plain sentence about the time limit for this kind of case. No figures. */
  readonly text: string;
}
