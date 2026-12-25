import { PAIR_CONFIG, PAIR_IDS, type PairId } from './config';
import type { ConverterRow, PairData } from './types';

// ---------------------------------------------------------------- references

export interface Ref {
  readonly section: string;
  readonly path: string;
}

const REF_PATTERN = /^(\d+)\s*-?\s*([A-Za-z]{0,2})\s*((?:\(\s*[A-Za-z0-9]+\s*\)\s*)*)$/;

/** Reads "420", "498a", "376 (3)", "65B(3)(a)" or "304-B". Returns null for anything else. */
export function parseRef(input: string): Ref | null {
  const m = REF_PATTERN.exec(input.trim());
  if (!m) return null;
  return {
    section: m[1] + m[2].toUpperCase(),
    path: m[3].replace(/\s+/g, '').toLowerCase().replace(/\(([a-z]+)\)/g, (_, g: string) => `(${g})`),
  };
}

/** "cr p c" also reads "CrPC", "Cr.P.C." and "Cr. P. C.". */
const spelled = (letters: string) => `${letters.split(' ').join('\\.? ?')}\\.?`;

const LAW_NAMES: readonly { readonly law: string; readonly pair: PairId; readonly side: 'old' | 'new'; readonly names: string }[] =
  PAIR_IDS.flatMap((pair) => {
    const { oldLaw, newLaw, oldShort, newShort } = PAIR_CONFIG[pair];
    const spellings: Record<string, string> = {
      IPC: spelled('i p c'), BNS: spelled('b n s'), CrPC: spelled('cr p c'), BNSS: spelled('b n s s'),
      IEA: `${spelled('i e a')}|evidence act`, BSA: spelled('b s a'),
    };
    return [
      { law: oldLaw, pair, side: 'old' as const, names: `${spellings[oldLaw]}|${oldShort}` },
      { law: newLaw, pair, side: 'new' as const, names: `${spellings[newLaw]}|${newShort}` },
    ];
  });

const SECTION_WORD = /^(?:under\s+)?(?:sections?(?![a-z])|sec(?![a-z])\.?|u\/s\.?|s\.|s(?=[\s\d]))\s*/i;

/** Reads "IPC 420", "u/s 302 IPC" or "section 65B of the Evidence Act". The law is absent for a bare number. */
function parseQuery(input: string): { law?: (typeof LAW_NAMES)[number]; ref: Ref | null } {
  const text = input.trim().replace(SECTION_WORD, '');
  for (const law of LAW_NAMES) {
    const before = new RegExp(`^(?:${law.names})(?![a-z])[\\s,]*`, 'i');
    // No lookbehind here: Safari before 16.4 cannot read it.
    const after = new RegExp(`(^|[^a-z])(?:of\\s+(?:the\\s+)?)?(?:${law.names})$`, 'i');
    const first = before.exec(text);
    const last = first ? null : after.exec(text);
    if (!first && !last) continue;
    const number = first ? text.slice(first[0].length) : text.slice(0, last!.index + last![1].length);
    const rest = number.replace(/[\s,]+$/, '').trim().replace(SECTION_WORD, '');
    const ref = parseRef(rest);
    return ref ? { law, ref } : { ref: null };
  }
  return { ref: parseRef(text) };
}

export function splitRef(ref: string): Ref {
  const m = /^(\d+[A-Z]*)(.*)$/.exec(ref);
  return { section: m![1], path: m![2] };
}

/** "5(Explanation)" reads as "5, Explanation". */
export function formatRef(ref: string): string {
  return ref.replace(/\(Explanation\)$/, ', Explanation');
}

/** HTML id of a row in the full converter table, for example "bns-318-4" or "crpc-156-3". */
export function anchorId(law: string, ref: string): string {
  return `${law.toLowerCase()}-${ref.toLowerCase().replace(/[()]+/g, '-').replace(/-+$/, '').replace(/--+/g, '-')}`;
}

/** True when two references point at the same provision or one contains the other. */
export function refsOverlap(a: Ref, b: Ref): boolean {
  if (a.section !== b.section) return false;
  return a.path.startsWith(b.path) || b.path.startsWith(a.path);
}

export function compareSections(a: string, b: string): number {
  const ma = /^(\d+)([A-Z]*)$/.exec(a)!;
  const mb = /^(\d+)([A-Z]*)$/.exec(b)!;
  return Number(ma[1]) - Number(mb[1]) || ma[2].localeCompare(mb[2]);
}

// ---------------------------------------------------------------- tables

export interface TableEntry {
  /** The reference this entry is about, in the law named by the table's left side. */
  readonly ref: string;
  readonly section: string;
  readonly title: string;
  readonly kind: 'corresponds' | 'new' | 'deleted' | 'repealed';
  /** The matching provisions on the other side. */
  readonly other: readonly string[];
  readonly changed: boolean;
  readonly flagged: readonly string[];
  readonly notes: readonly string[];
  /** The official NCRB table has no row; the match comes from the BPR&D-hosted table. */
  readonly viaSecondSource: boolean;
  readonly notInForce: boolean;
  /** NCRB prints the new section with an empty old column and no "New Section" label. */
  readonly emptyOldColumn: boolean;
}

interface Acc {
  ref: string;
  other: string[];
  kind: TableEntry['kind'];
  changed: boolean;
  flagged: string[];
  notes: string[];
  viaSecondSource: boolean;
  notInForce: boolean;
  emptyOldColumn: boolean;
  firstRow: number;
}

function addUnique(list: string[], items: readonly string[]): void {
  for (const item of items) if (!list.includes(item)) list.push(item);
}

function collect(
  rows: readonly ConverterRow[],
  side: 'old' | 'new',
): Acc[] {
  const map = new Map<string, Acc>();
  rows.forEach((row, index) => {
    const mine = side === 'old' ? row.old : row.new;
    const theirs = side === 'old' ? row.new : row.old;
    for (const ref of mine) {
      let acc = map.get(ref);
      const kind: TableEntry['kind'] = row.s === 'd' ? 'deleted' : row.s === 'n' ? 'new' : 'corresponds';
      if (!acc) {
        acc = {
          ref, other: [], kind, changed: false, flagged: [], notes: [], viaSecondSource: false,
          notInForce: false, emptyOldColumn: false, firstRow: index,
        };
        map.set(ref, acc);
      }
      // A reference that corresponds in any row counts as corresponding.
      if (kind === 'corresponds') acc.kind = 'corresponds';
      addUnique(acc.other, theirs);
      if (row.ch) acc.changed = true;
      if (row.fl) addUnique(acc.flagged, row.fl);
      if (row.x) addUnique(acc.notes, row.x);
      if (row.src === 'capt') acc.viaSecondSource = true;
      if (row.nf) acc.notInForce = true;
      if (row.e) acc.emptyOldColumn = true;
    }
  });
  return [...map.values()];
}

function toEntry(acc: Acc, titles: ReadonlyMap<string, string>): TableEntry {
  const { section } = splitRef(acc.ref);
  return {
    ref: acc.ref, section, title: titles.get(section) ?? '', kind: acc.kind,
    other: [...acc.other].sort((a, b) => compareSections(splitRef(a).section, splitRef(b).section)),
    changed: acc.changed, flagged: acc.flagged, notes: acc.notes, viaSecondSource: acc.viaSecondSource,
    notInForce: acc.notInForce, emptyOldColumn: acc.emptyOldColumn,
  };
}

function sortAccs(accs: Acc[]): Acc[] {
  return [...accs].sort((a, b) => compareSections(splitRef(a.ref).section, splitRef(b.ref).section) || a.firstRow - b.firstRow);
}

const oldCache = new WeakMap<PairData, readonly TableEntry[]>();
const newCache = new WeakMap<PairData, readonly TableEntry[]>();

/** Every old-law provision and what it corresponds to. Sections repealed earlier are listed too. */
export function oldToNewTable(data: PairData): readonly TableEntry[] {
  const hit = oldCache.get(data);
  if (hit) return hit;
  const titles = new Map(data.oldSections.map((s) => [s.n, s.t]));
  const entries: TableEntry[] = sortAccs(collect(data.rows, 'old')).map((a) => toEntry(a, titles));
  const have = new Set(entries.map((e) => e.section));
  for (const s of data.oldSections) {
    if (have.has(s.n)) continue;
    entries.push({
      ref: s.n, section: s.n, title: s.t, kind: 'repealed', other: [], changed: false, flagged: [], notes: [],
      viaSecondSource: false, notInForce: false, emptyOldColumn: false,
    });
  }
  entries.sort((a, b) => compareSections(a.section, b.section));
  oldCache.set(data, entries);
  return entries;
}

/** Every new-law provision and the old provisions it comes from. */
export function newToOldTable(data: PairData): readonly TableEntry[] {
  const hit = newCache.get(data);
  if (hit) return hit;
  const titles = new Map(data.newSections.map((s) => [s.n, s.t]));
  const entries = sortAccs(collect(data.rows.filter((r) => r.new.length > 0), 'new')).map((a) => toEntry(a, titles));
  newCache.set(data, entries);
  return entries;
}

// ---------------------------------------------------------------- lookup

export interface LookupResult {
  readonly direction: 'old-to-new' | 'new-to-old';
  readonly query: Ref;
  readonly entries: readonly TableEntry[];
}

export function lookupOld(data: PairData, query: Ref): TableEntry[] {
  return oldToNewTable(data).filter((e) => refsOverlap(splitRef(e.ref), query) || (e.kind === 'repealed' && e.section === query.section));
}

export function lookupNew(data: PairData, query: Ref): TableEntry[] {
  return newToOldTable(data).filter((e) => refsOverlap(splitRef(e.ref), query));
}

export interface TitleHit {
  readonly law: 'old' | 'new';
  readonly section: string;
  readonly title: string;
}

/** Finds sections whose title holds every word typed, for searches such as "cheating" or "theft". */
export function searchTitles(data: PairData, text: string, limit = 12): TitleHit[] {
  const words = text.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 3);
  if (words.length === 0) return [];
  const hits: TitleHit[] = [];
  const scan = (law: 'old' | 'new', list: PairData['newSections']) => {
    for (const s of list) {
      const title = s.t.toLowerCase();
      if (title && words.every((w) => title.includes(w))) hits.push({ law, section: s.n, title: s.t });
    }
  };
  scan('new', data.newSections);
  scan('old', data.oldSections);
  return hits.slice(0, limit);
}

export interface Lookup {
  readonly results: LookupResult[];
  readonly titles: TitleHit[];
  /** Set when the reader named a law that another converter covers. */
  readonly elsewhere?: { readonly law: string; readonly pair: PairId };
}

export function lookup(data: PairData, input: string): Lookup {
  const { law, ref } = parseQuery(input);
  if (!ref) return { results: [], titles: searchTitles(data, input) };
  if (law && law.pair !== data.id) return { results: [], titles: [], elsewhere: { law: law.law, pair: law.pair } };
  const results: LookupResult[] = [];
  const oldEntries = law?.side === 'new' ? [] : lookupOld(data, ref);
  if (oldEntries.length) results.push({ direction: 'old-to-new', query: ref, entries: oldEntries });
  const newEntries = law?.side === 'old' ? [] : lookupNew(data, ref);
  if (newEntries.length) results.push({ direction: 'new-to-old', query: ref, entries: newEntries });
  return { results, titles: [] };
}

// ---------------------------------------------------------------- titles and wording

const titleCache = new WeakMap<PairData, { old: Map<string, string>; new: Map<string, string> }>();

/** The official title of a section ("318") or of any provision inside it ("318(4)"). */
export function sectionTitle(data: PairData, law: 'old' | 'new', ref: string): string {
  let maps = titleCache.get(data);
  if (!maps) {
    maps = {
      old: new Map(data.oldSections.map((s) => [s.n, s.t])),
      new: new Map(data.newSections.map((s) => [s.n, s.t])),
    };
    titleCache.set(data, maps);
  }
  return maps[law].get(splitRef(ref).section) ?? '';
}

export interface EntryNote {
  readonly tone: 'info' | 'warn';
  readonly text: string;
}

/** Short plain-word flags shown next to a table row or a search result. */
export function entryNotes(data: PairData, entry: TableEntry, side: 'old' | 'new'): EntryNote[] {
  const out: EntryNote[] = [];
  if (entry.kind === 'deleted') out.push({ tone: 'warn', text: `Deleted. The ${data.newLaw} has no matching section.` });
  if (entry.kind === 'repealed') out.push({ tone: 'warn', text: `Repealed or omitted before the ${data.newLaw}. The official table has no row for it.` });
  if (entry.kind === 'new') {
    out.push({
      tone: 'info',
      text: entry.emptyOldColumn
        ? `New in the ${data.newLaw}. The official table leaves the ${data.oldLaw} column empty.`
        : `New in the ${data.newLaw}. No ${data.oldLaw} section corresponds to it.`,
    });
  }
  if (entry.changed) out.push({ tone: 'info', text: 'The official table marks this row as changed.' });
  if (entry.flagged.length) {
    out.push({ tone: 'info', text: `The table also lists sub-sections ${entry.flagged.map(formatRef).join(', ')} without a separate ${data.oldLaw} partner.` });
  }
  if (entry.viaSecondSource) out.push({ tone: 'info', text: 'No row in the NCRB table. The match comes from the BPR&D table and the Gazette text.' });
  if (entry.notInForce) out.push({ tone: 'warn', text: `Not in force. The ${data.newLaw} began on 1 July 2024 without this provision.` });
  for (const note of entry.notes) {
    if (note.length > 40) {
      out.push({ tone: /not (?:yet )?in force/i.test(note) ? 'warn' : 'info', text: note });
    }
  }
  return out;
}

/** The one-line answer, for example "IPC 420 corresponds to BNS 318(4)". */
export function headline(data: PairData, side: 'old' | 'new', entry: TableEntry): string {
  const mine = side === 'old' ? data.oldLaw : data.newLaw;
  const theirs = side === 'old' ? data.newLaw : data.oldLaw;
  const subject = `${mine} ${formatRef(entry.ref)}`;
  if (entry.kind === 'corresponds') return `${subject} corresponds to ${theirs} ${entry.other.map(formatRef).join(', ')}`;
  if (entry.kind === 'deleted') return `${subject} was deleted`;
  if (entry.kind === 'repealed') return `${subject} was repealed before the ${data.newLaw} began`;
  return `${subject} is new`;
}

/** The matching provisions with their titles, for example [{ ref: "318(4)", title: "Cheating" }]. */
export function otherSides(data: PairData, side: 'old' | 'new', entry: TableEntry): { ref: string; title: string }[] {
  const other = side === 'old' ? 'new' : 'old';
  return entry.other.map((ref) => ({ ref, title: sectionTitle(data, other, ref) }));
}
