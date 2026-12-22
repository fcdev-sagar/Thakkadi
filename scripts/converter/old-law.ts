/** Reads the "Arrangement of Sections" list at the front of an old-law bare text. */
export interface ArrangementEntry {
  readonly section: string;
  readonly title: string;
  /** Repealed or omitted before the new laws were passed. */
  readonly gone: boolean;
}

export function parseArrangement(text: string, pairId: string): ArrangementEntry[] {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /ARRANGEMENT OF SECTIONS/i.test(l));
  // The Act itself starts at section 1 followed by an em dash and its first sub-section.
  const end = lines.findIndex((l, i) => i > start && /^\s*1\.\s+[A-Z][^\n]*(\u2014|\u2013|--)/.test(l));
  if (start < 0 || end < 0) throw new Error(`Cannot find the arrangement of sections for ${pairId}`);
  const out = new Map<string, ArrangementEntry>();
  for (const line of lines.slice(start, end)) {
    const m = /^\s{1,8}(\d+(?:-?[A-Z]{1,2})?)(?:\.?\s+to\s+(\d+(?:-?[A-Z]{1,2})?))?\.\s+(\S.*)$/.exec(line);
    if (!m) continue;
    const title = m[3].trim();
    const gone = /^\[?\s*(Repealed|Omitted)/i.test(title) || /^\[?\s*Rep\./i.test(title);
    const first = m[1].replace('-', '');
    if (!out.has(first)) out.set(first, { section: first, title: gone ? '' : title, gone });
    if (m[2]) {
      // "161 to 165A. [Repealed.]" repeals the whole run.
      const last = m[2].replace('-', '');
      const from = parseInt(first, 10);
      const to = parseInt(last, 10);
      for (let n = from + 1; n <= to; n++) if (!out.has(String(n))) out.set(String(n), { section: String(n), title: '', gone });
      if (!out.has(last)) out.set(last, { section: last, title: '', gone });
    }
  }
  return [...out.values()];
}
