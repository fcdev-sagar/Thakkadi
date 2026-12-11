export interface AnswerSource {
  readonly label: string;
  readonly url?: string;
}

export interface AnswerTrap {
  readonly text: string;
  readonly sources: readonly AnswerSource[];
}

/** Which Karnataka court hears the suit, by value. Shown as a short section on the answer page. */
export interface CourtByValue {
  /** Value ceilings from lowest to highest. A null ceiling means no limit. */
  readonly rows: readonly { readonly valueUpTo: number | null; readonly court: string }[];
  /** One sentence about Bengaluru city. */
  readonly bengaluruCity: string;
  /** Extra plain sentences, such as the commercial courts note. */
  readonly notes: readonly string[];
  readonly source: AnswerSource;
}

export interface LimitationLink {
  /** One plain sentence about the time limit for this kind of case. No figures. */
  readonly text: string;
  /** Extra links shown first in the time limit section, such as a calculator preset. */
  readonly links?: readonly { readonly href: string; readonly label: string }[];
}
