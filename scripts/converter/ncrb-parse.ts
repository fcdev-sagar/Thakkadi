/**
 * Parses the NCRB Sankalan "Corresponding Section Table" HTML pages.
 * Each page is a two-column table: new law on the left, old law on the right.
 * Cells hold several <p> paragraphs; blank paragraphs keep the two columns lined up.
 */

export type Status = 'corresponds' | 'new' | 'deleted';

export interface Ref {
  /** Section number with letter suffix, for example "318", "376AB", "105I". */
  readonly section: string;
  /** Sub-section path, for example "(4)", "(1)(ii)", or "". */
  readonly path: string;
}

export interface ParsedRow {
  readonly order: number;
  readonly status: Status;
  readonly newRefs: readonly Ref[];
  readonly oldRefs: readonly Ref[];
  /** Section titles as printed in the table, keyed by "S" section number. */
  readonly newTitle: string;
  readonly oldTitles: Readonly<Record<string, string>>;
  /** True when the table marks the row "(Change)". */
  readonly changed: boolean;
  /** Sub-sections listed under a section row without a partner on the old side. */
  readonly flaggedNew: readonly string[];
  /** The NCRB left a new section with an empty old column and no "New Section" label. */
  readonly emptyOldColumn: boolean;
  /** Extra words printed in the table that matter to a reader. */
  readonly notes: readonly string[];
  /** The raw paragraphs, kept for audit. */
  readonly raw: { readonly new: readonly string[]; readonly old: readonly string[] };
}

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’',
  ndash: '–', mdash: '—', hellip: '…',
};

function decode(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] === '#') {
      const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return String.fromCodePoint(code);
    }
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

function clean(text: string): string {
  return decode(text.replace(/<[^>]+>/g, '')).replace(/[\s ]+/g, ' ').trim();
}

/** Returns, for each table row, the paragraphs of the left and right cells (blanks kept). */
export function readCells(html: string): { left: string[]; right: string[] }[] {
  const body = html.replace(/<!--[\s\S]*?-->/g, '');
  const start = body.indexOf('<tbody');
  const end = body.indexOf('</tbody>');
  const rows = body.slice(start, end).match(/<tr[\s\S]*?<\/tr>/g) ?? [];
  const out: { left: string[]; right: string[] }[] = [];
  for (const row of rows) {
    const cells = row.match(/<td[\s\S]*?<\/td>/g) ?? [];
    if (cells.length !== 2) throw new Error(`Row with ${cells.length} cells: ${row.slice(0, 200)}`);
    const [left, right] = cells.map((cell) => {
      const paras = cell.match(/<p[\s\S]*?<\/p>/g);
      return (paras ?? [cell]).map(clean);
    });
    out.push({ left, right });
  }
  return out;
}

const PATH_GROUP = /\((?:\d+|[a-zA-Z]{1,4})\)/y;

/** Reads "(1)(ii) (Change)" style sub-section paths from the start of a string. */
function readPath(text: string): { path: string; rest: string } {
  let path = '';
  let pos = 0;
  for (;;) {
    while (text[pos] === ' ') pos++;
    PATH_GROUP.lastIndex = pos;
    const match = PATH_GROUP.exec(text);
    if (!match) break;
    path += match[0];
    pos += match[0].length;
  }
  return { path, rest: text.slice(pos).trim() };
}

function normaliseSection(raw: string): string {
  return raw.replace(/-/g, '').toUpperCase();
}

const CHANGE = /\s*\(Change\)/gi;

interface NewItem { kind: 'heading' | 'sub'; section: string; path: string; title: string; changed: boolean }

/** A new-law paragraph: "318. Cheating." or "318 (4)" or "1(2)". */
function parseNew(text: string): NewItem | null {
  const changed = /\(Change\)/i.test(text);
  const t = text.replace(CHANGE, '').trim();
  const heading = /^(\d+[A-Z]*)\.\s*(.*)$/.exec(t);
  if (heading && !/^\d+[A-Z]*\.\s*\(/.test(t)) {
    const rest = heading[2].trim();
    return { kind: 'heading', section: heading[1], path: '', title: rest, changed };
  }
  const sub = /^(\d+[A-Z]*)\s*(\(.*|\.?)$/.exec(t) ?? /^(\d+[A-Z]*)\s*\.?\s*(.*)$/.exec(t);
  if (!sub) return null;
  const { path, rest } = readPath(sub[2]);
  const label = rest.replace(/^\.\s*/, '');
  // "74(1)." is a sub-section; "2(1) 'act'" carries a label.
  return { kind: 'sub', section: sub[1], path, title: label, changed };
}

interface OldItem { section: string; path: string; title: string }

function parseOld(text: string): OldItem | null {
  // The BSA table writes "Explanation of S. 90"; the others write "Explanation to section 5".
  const expl = /^Explanations? (?:to|of) (?:section\s+|S\.\s*)?(\d+[A-Z]*)\b/i.exec(text);
  if (expl) return { section: expl[1].toUpperCase(), path: '(Explanation)', title: '' };
  const m = /^(\d+(?:-?[A-Z]+)?)\s*(.*)$/.exec(text);
  if (!m) return null;
  // "65B 5 (b)" omits the brackets round the 5.
  const bare = /^(\d+)\s*(\(.*)$/.exec(m[2]);
  const { path, rest } = readPath(bare ? `(${bare[1]})${bare[2]}` : m[2]);
  const title = rest.replace(/^[.\-–—―]+\s*/, '').trim();
  return { section: normaliseSection(m[1]), path, title };
}

const ISOLATED_NOTE = /^(\(reference|Explanation|―|—|-)/i;

/** "351 (2), 351 (3)" and "396(1) \u2013 396(6)" list several sub-sections in one paragraph. */
function splitSubList(paragraph: string): string[] {
  const text = paragraph.replace(CHANGE, '').replace(/\.$/, '').trim();
  const token = /(\d+[A-Z]*)\s*((?:\((?:\d+|[a-zA-Z]{1,4})\)\s*)*)/y;
  const tokens: { section: string; path: string; sep: string }[] = [];
  let pos = 0;
  while (pos < text.length) {
    token.lastIndex = pos;
    const m = token.exec(text);
    if (!m) return [paragraph];
    pos = token.lastIndex;
    const sepMatch = /^[\s,\u2013\u2014-]*/.exec(text.slice(pos))![0];
    pos += sepMatch.length;
    tokens.push({ section: m[1], path: m[2].replace(/\s+/g, ''), sep: sepMatch });
  }
  if (tokens.length < 2 || tokens.some((t) => t.path === '')) return [paragraph];
  const out: string[] = [];
  tokens.forEach((t, i) => {
    out.push(t.section + t.path);
    const next = tokens[i + 1];
    if (next && /[\u2013\u2014-]/.test(t.sep) && next.section === t.section) {
      const a = /^(.*\()(\d+)\)$/.exec(t.path);
      const b = /^(.*\()(\d+)\)$/.exec(next.path);
      if (a && b && a[1] === b[1]) {
        for (let n = Number(a[2]) + 1; n < Number(b[2]); n++) out.push(`${t.section}${a[1]}${n})`);
      }
    }
  });
  return out;
}

export interface ParsedTable {
  readonly rows: ParsedRow[];
  /** Titles from heading rows, new law side. */
  readonly newTitles: Readonly<Record<string, string>>;
}

export function parseTable(html: string): ParsedTable {
  const cells = readCells(html);
  const rows: ParsedRow[] = [];
  const stray: string[] = [];
  const newTitles: Record<string, string> = {};

  cells.forEach(({ left, right }, index) => {
    const first = left.find((p) => p !== '') ?? '';
    const firstOld = right.find((p) => p !== '') ?? '';
    if (/^(CHAPTER|PART)\b/i.test(first) || /^(CHAPTER|PART)\b/i.test(firstOld)) return;

    const newParas = left.filter((p) => p !== '');
    const oldParas = right.filter((p) => p !== '');
    if (newParas.length === 0 && oldParas.length === 0) return;

    const notes: string[] = [];
    let oldIsNew = false;
    let oldIsNewSection = false;
    const oldItems: OldItem[] = [];
    for (const p of oldParas) {
      if (/^New Section$/i.test(p)) { oldIsNew = true; oldIsNewSection = true; continue; }
      if (/^New Sub-?\s*Section$/i.test(p)) { oldIsNew = true; continue; }
      const item = parseOld(p);
      if (item) { oldItems.push(item); continue; }
      if (ISOLATED_NOTE.test(p)) { notes.push(p); continue; }
      stray.push(`row ${index}: old "${p}"`);
    }
    void oldIsNewSection;

    const deleted = /^Deleted$/i.test(newParas[0] ?? '');
    const newItems: NewItem[] = [];
    let heading: NewItem | undefined;
    let headingText: string | undefined;
    if (!deleted) {
      const pieces = newParas.flatMap(splitSubList);
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        let item = parseNew(p);
        if (!item && i === 0 && pieces[1] && parseNew(pieces[1])?.kind === 'sub') {
          // "Cheating by personation" has no section number of its own.
          const next = parseNew(pieces[1])!;
          item = { kind: 'heading', section: next.section, path: '', title: p.replace(CHANGE, '').trim(), changed: /\(Change\)/i.test(p) };
          headingText = p;
        }
        if (item) newItems.push(item);
        else if (ISOLATED_NOTE.test(p)) notes.push(`New side: ${p}`);
        else stray.push(`row ${index}: new "${p}"`);
      }
      heading = newItems.find((n) => n.kind === 'heading');
    }
    void headingText;

    if (heading && heading.title && !newTitles[heading.section]) newTitles[heading.section] = heading.title;
    const changed = newItems.some((n) => n.changed);
    const subs = newItems.filter((n) => n.kind === 'sub');
    const raw = { new: left, old: right };

    if (deleted) {
      rows.push({
        order: index, status: 'deleted', newRefs: [], flaggedNew: [], emptyOldColumn: false,
        oldRefs: oldItems.map((o) => ({ section: o.section, path: o.path })),
        newTitle: '', oldTitles: titlesOf(oldItems), changed: false, notes, raw,
      });
      return;
    }

    if (newItems.length === 0) {
      if (oldItems.length) stray.push(`row ${index}: old items without new side ${JSON.stringify(right)}`);
      return;
    }

    // Is the heading lined up with a real old paragraph, or with a blank?
    const headingPaired = heading !== undefined && (right[0] ?? '') !== '' && left[0] !== '';
    const sameCount = heading !== undefined && subs.length > 0 && oldParas.length === newParas.length && oldParas.length > 1;

    let newRefs: Ref[];
    let flaggedNew: string[] = [];
    if (heading && subs.length > 0 && (!headingPaired || sameCount)) {
      newRefs = subs.map((s) => ({ section: s.section, path: s.path }));
    } else if (heading) {
      newRefs = [{ section: heading.section, path: '' }];
      flaggedNew = subs.filter((s) => s.path !== '').map((s) => s.section + s.path);
    } else {
      newRefs = subs.map((s) => ({ section: s.section, path: s.path }));
    }
    // Same section twice: keep the specific sub-section.
    const dedupe = new Map<string, Ref>();
    for (const r of newRefs) dedupe.set(r.section + r.path, r);
    newRefs = [...dedupe.values()].flatMap(expandPath);

    const newTitle = heading?.title ?? '';
    const subLabels = subs.filter((s) => s.title !== '').map((s) => s.title);
    if (!heading && subLabels.length) notes.push(...subLabels.map((l) => `Table label: ${l}`));

    if (oldIsNew) {
      rows.push({
        order: index, status: 'new', newRefs, oldRefs: [], flaggedNew,
        emptyOldColumn: false, newTitle, oldTitles: {}, changed, notes, raw,
      });
      return;
    }
    if (oldItems.length === 0) {
      rows.push({
        order: index, status: 'new', newRefs, oldRefs: [], flaggedNew,
        emptyOldColumn: true, newTitle, oldTitles: {}, changed, notes, raw,
      });
      return;
    }
    let oldRefs = oldItems.map((o) => ({ section: o.section, path: o.path }));
    const oldDedupe = new Map<string, Ref>();
    for (const r of oldRefs) oldDedupe.set(r.section + r.path, r);
    oldRefs = [...oldDedupe.values()].flatMap(expandPath);
    // A sub-section ref makes the bare section ref redundant on the same side.
    oldRefs = oldRefs.filter((r) => r.path !== '' || !oldRefs.some((o) => o.section === r.section && o.path !== ''));

    rows.push({
      order: index, status: 'corresponds', newRefs, oldRefs, flaggedNew, emptyOldColumn: false,
      newTitle, oldTitles: titlesOf(oldItems), changed, notes, raw,
    });
  });

  if (stray.length) {
    console.warn(`Unparsed paragraphs (${stray.length}):`);
    for (const s of stray) console.warn('  ' + s);
  }
  // A bare heading row ("2. Definitions") whose sub-sections follow is only a header.
  const withSubs = new Set(rows.flatMap((r) => r.newRefs.filter((x) => x.path !== '').map((x) => x.section)));
  const kept = rows.filter((r) => !(r.emptyOldColumn && r.newRefs.every((x) => x.path === '' && withSubs.has(x.section))));
  return { rows: kept, newTitles };
}

function titlesOf(items: readonly OldItem[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of items) if (item.title && !out[item.section]) out[item.section] = item.title;
  return out;
}

/** "(1)(2)(3)" is three sub-sections listed together, not three levels. */
export function expandPath(ref: Ref): Ref[] {
  const groups = ref.path.match(/\([^)]*\)/g) ?? [];
  if (groups.length >= 2 && groups.every((g) => /^\(\d+\)$/.test(g))) {
    return groups.map((g) => ({ section: ref.section, path: g }));
  }
  return [ref];
}

export function refText(ref: Ref): string {
  return ref.section + ref.path;
}

export interface IndexEntry {
  readonly section: string;
  readonly title: string;
  readonly chapter: string;
  readonly changed: boolean;
  readonly isNew: boolean;
}

/** Section list with titles and chapter names from the NCRB "Index" page. */
export function parseIndex(html: string): IndexEntry[] {
  const out: IndexEntry[] = [];
  let chapter = '';
  for (const row of html.match(/<tr[\s\S]*?<\/tr>/g) ?? []) {
    const cells = row.match(/<td[\s\S]*?<\/td>/g) ?? [];
    if (cells.length === 1) {
      const text = clean(cells[0]);
      if (/^CHAPTER\b/i.test(text)) chapter = text;
      continue;
    }
    if (cells.length !== 2) continue;
    const num = clean(cells[0]).replace(/\.$/, '');
    if (!/^\d+[A-Z]*$/.test(num)) continue;
    const raw = clean(cells[1]);
    out.push({
      section: num,
      title: raw.replace(/\s*\((Change|New)\)/gi, '').trim(),
      chapter,
      changed: /\(Change\)/i.test(raw),
      isNew: /\(New\)/i.test(raw),
    });
  }
  return out;
}
