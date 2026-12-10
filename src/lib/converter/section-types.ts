import type { PairId } from './config';

export type SourceLaw = 'ipc' | 'crpc' | 'iea' | 'bns' | 'bnss' | 'bsa';

/** A run of quoted words. `mark` flags words that differ from the other law's text. */
export interface QuotePart {
  readonly text: string;
  /** "removed": in this law but not in the other. "added": in this law but not in the other (new wording). */
  readonly mark?: 'removed' | 'added';
}

/** One quoted paragraph, word for word, for example sub-section (4). */
export interface QuoteBlock {
  /** Short label shown before the paragraph, for example "(4)". */
  readonly label?: string;
  readonly parts: readonly QuotePart[];
}

export interface SourceQuote {
  readonly law: SourceLaw;
  /** Base section number in that law, for example "318". */
  readonly section: string;
  readonly blocks: readonly QuoteBlock[];
  /** What was left out, in plain words, for example "The eight illustrations are not quoted." */
  readonly notQuoted?: string;
}

export interface ChangePoint {
  readonly heading: string;
  readonly text: string;
}

export interface Neighbour {
  /** Old-law reference, for example "415". Its new-law match is read from the converter data. */
  readonly ref: string;
  /** Why a reader would want it, in plain words. Do not state the new section number here. */
  readonly why: string;
}

export interface SectionContent {
  /** URL part, for example "ipc-420". */
  readonly slug: string;
  readonly pair: PairId;
  /** The old-law reference this page answers, for example "420" or "156(3)". */
  readonly oldRef: string;
  /** Page title without the site name; 47 characters or fewer. */
  readonly title: string;
  /** Meta description, 154 characters or fewer. */
  readonly description: string;
  /** Quotes from the old law. Usually one. Several only when the page covers more than one old section. */
  readonly oldQuotes: readonly SourceQuote[];
  /** Quotes from the new law. One per new section that the old section corresponds to. */
  readonly newQuotes: readonly SourceQuote[];
  readonly changes: readonly ChangePoint[];
  readonly neighbours: readonly Neighbour[];
  readonly faqs: readonly { readonly question: string; readonly answer: string }[];
}
