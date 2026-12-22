/** Shapes of the generated converter data. Short keys keep the downloaded file small. */

/** c = corresponds, n = new in the new law, d = deleted (no new section). */
export type RowStatus = 'c' | 'n' | 'd';

export interface ConverterRow {
  /** New-law references, for example "318(4)". Empty when the old section was deleted. */
  readonly new: readonly string[];
  /** Old-law references, for example "420" or "65B(3)(a)". Empty when the new section has no old one. */
  readonly old: readonly string[];
  readonly s: RowStatus;
  /** The official table marks the row "(Change)". */
  readonly ch?: 1;
  /** Sub-sections the table lists under the section without a separate old partner. */
  readonly fl?: readonly string[];
  /** The official table leaves the old column empty and does not call the section new. */
  readonly e?: 1;
  /** The official table has no row for this old section; the row comes from the BPR&D-hosted table. */
  readonly src?: 'capt';
  /** The new provision is not yet in force (BNS 106(2)). */
  readonly nf?: 1;
  /** Words printed in the table beside the row, or our explanation for a hand-added row. */
  readonly x?: readonly string[];
}

export interface SectionInfo {
  readonly n: string;
  readonly t: string;
  /** Chapter heading (new law only). */
  readonly c?: string;
  /** Marked "New Section" in the NCRB index (new law only). */
  readonly nw?: 1;
  /** Repealed or omitted before the new laws (old law only). */
  readonly g?: 1;
}

export interface PairData {
  readonly id: 'ipc-bns' | 'crpc-bnss' | 'iea-bsa';
  readonly oldLaw: string;
  readonly newLaw: string;
  readonly newSections: readonly SectionInfo[];
  readonly oldSections: readonly SectionInfo[];
  readonly rows: readonly ConverterRow[];
}
