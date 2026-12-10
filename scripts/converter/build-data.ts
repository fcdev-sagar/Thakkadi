/**
 * Builds the converter data from the official tables.
 *   npx tsx scripts/converter/build-data.ts
 * Needs poppler (pdftotext) and the saved sources, see ./sources.ts.
 * Writes src/data/converter/generated/<pair>.json.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseIndex, parseTable, refText, type ParsedRow, type Ref } from './ncrb-parse';
import { parseArrangement } from './old-law';
import { MANUAL_ROWS, NOT_IN_FORCE, ROW_NOTES } from './overrides';
import { PAIRS, pdfText, readSource, type PairId } from './sources';
import type { ConverterRow, PairData, SectionInfo } from '../../src/lib/converter/types';

const ROOT = join(__dirname, '..', '..');

function tidy(title: string): string {
  const t = title
    .replace(/\(Section \d+\(\d+\) of [^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;])/g, '$1')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .trim();
  return /(etc|i\.e|viz)\.$/i.test(t) ? t : t.replace(/\.$/, '');
}

function rowFrom(r: ParsedRow): ConverterRow {
  const status = r.status === 'corresponds' ? 'c' : r.status === 'new' ? 'n' : 'd';
  const row: ConverterRow = {
    new: r.newRefs.map(refText),
    old: r.oldRefs.map(refText),
    s: status,
    ...(r.changed ? { ch: 1 as const } : {}),
    ...(r.flaggedNew.length ? { fl: [...r.flaggedNew] } : {}),
    ...(r.emptyOldColumn ? { e: 1 as const } : {}),
    ...(r.notes.length ? { x: r.notes.map((n) => n.replace(/^Table label: /, '')) } : {}),
  };
  return row;
}

function baseSection(ref: string): string {
  return /^\d+[A-Z]*/.exec(ref)![0];
}

function sortKey(section: string): [number, string] {
  const m = /^(\d+)([A-Z]*)$/.exec(section)!;
  return [Number(m[1]), m[2]];
}

export function compareSections(a: string, b: string): number {
  const [an, as] = sortKey(a);
  const [bn, bs] = sortKey(b);
  return an - bn || as.localeCompare(bs);
}

interface Gaps {
  /** In the old text, not repealed, but with no NCRB row. */
  readonly ncrbGaps: string[];
  /** Repealed or omitted from the old law before the new law, so nothing to convert. */
  readonly goneNoRow: string[];
  /** In the NCRB table but missing from the old text's own list of sections (later amendments). */
  readonly notInArrangement: string[];
  /** New sections missing from the NCRB index page. */
  readonly notInIndex: string[];
}

function build(pairId: PairId): { data: PairData; report: string[]; gaps: Gaps } {
  const pair = PAIRS.find((p) => p.id === pairId)!;
  const report: string[] = [];
  const { rows: parsed, newTitles } = parseTable(readSource(pair.ncrbTable));
  const index = parseIndex(readSource(pair.ncrbIndex));
  const arrangement = parseArrangement(pdfText(pair.oldBareText), pair.id);

  const notInForce = new Set(NOT_IN_FORCE[pair.id] ?? []);
  const rows: ConverterRow[] = parsed.map(rowFrom).map((r) => (r.new.some((n) => notInForce.has(n)) ? { ...r, nf: 1 as const } : r));

  for (const n of ROW_NOTES[pair.id] ?? []) {
    let hit = false;
    rows.forEach((r, i) => {
      if ((n.match.side === 'old' ? r.old : r.new).includes(n.match.ref)) {
        rows[i] = { ...r, x: [...(r.x ?? []), n.note] };
        hit = true;
      }
    });
    if (!hit) throw new Error(`Row note for ${n.match.side} ${n.match.ref} matches no row.`);
  }

  // Manual rows for sections the NCRB table leaves out.
  const manual = MANUAL_ROWS[pair.id] ?? [];
  for (const m of manual) rows.push(m.row);

  // New-law sections: titles from the NCRB index, then the table heading.
  const covered = new Set(rows.flatMap((r) => r.new.map(baseSection)));
  const newSections: SectionInfo[] = [];
  const byIndex = new Map(index.map((e) => [e.section, e]));
  let lastChapter = '';
  for (const section of [...new Set([...index.map((e) => e.section), ...covered])].sort(compareSections)) {
    const e = byIndex.get(section);
    if (e?.chapter) lastChapter = e.chapter;
    const title = e?.title || newTitles[section];
    if (!title) report.push(`New section ${section} has no title in the NCRB index or table.`);
    newSections.push({
      n: section,
      t: tidy(title ?? ''),
      c: lastChapter,
      ...(e?.isNew ? { nw: 1 as const } : {}),
    });
  }

  // Old-law sections: universe from the bare text, titles from the table where it has them.
  const oldTitles = new Map<string, string>();
  for (const r of parsed) for (const [s, t] of Object.entries(r.oldTitles)) if (!oldTitles.has(s)) oldTitles.set(s, t);
  const usedByNcrb = new Set(parsed.flatMap((r) => r.oldRefs.map((x) => x.section)));
  const used = new Set(rows.flatMap((r) => r.old.map(baseSection)));
  const goneNoRow: string[] = [];
  const ncrbGaps: string[] = [];
  const oldSections: SectionInfo[] = [];
  const universe = new Map(arrangement.map((a) => [a.section, a]));
  for (const s of used) if (!universe.has(s)) report.push(`Old section ${s} is in the NCRB table but not in the ${pair.oldLaw} text arrangement.`);
  for (const section of [...new Set([...universe.keys(), ...used])].sort(compareSections)) {
    const a = universe.get(section);
    const isGone = a?.gone ?? false;
    const title = oldTitles.get(section) || a?.title || '';
    oldSections.push({ n: section, t: tidy(title), ...(isGone ? { g: 1 as const } : {}) });
    if (!usedByNcrb.has(section)) {
      if (isGone) goneNoRow.push(section);
      else if (used.has(section)) ncrbGaps.push(section);
      else throw new Error(`${pair.oldLaw} ${section} (${tidy(title)}) has no NCRB row, is not repealed and has no manual row.`);
    }
  }

  const notInArrangement = [...used].filter((u) => !universe.has(u));
  const data: PairData = { id: pair.id, oldLaw: pair.oldLaw, newLaw: pair.newLaw, newSections, oldSections, rows };
  return { data, report, gaps: { ncrbGaps, goneNoRow, notInArrangement, notInIndex: [...covered].filter((c) => !byIndex.has(c)) } };
}

function main(): void {
  const outDir = join(ROOT, 'src/data/converter/generated');
  mkdirSync(outDir, { recursive: true });
  const reportAll: Record<string, Gaps> = {};
  for (const pair of PAIRS) {
    const { data, report, gaps } = build(pair.id);
    reportAll[pair.id] = gaps;
    writeFileSync(join(outDir, `${pair.id}.json`), JSON.stringify(data) + '\n');
    const counts = { c: 0, n: 0, d: 0 };
    for (const r of data.rows) counts[r.s]++;
    console.log(`${pair.id}: ${data.rows.length} rows ${JSON.stringify(counts)}; ${data.newSections.length} ${pair.newLaw} sections; ${data.oldSections.length} ${pair.oldLaw} sections`);
    for (const line of report) console.log('  - ' + line);
    console.log(`  NCRB gaps filled by hand: ${gaps.ncrbGaps.join(', ') || 'none'}; repealed earlier with no row: ${gaps.goneNoRow.join(', ') || 'none'}`);
  }
  writeFileSync(join(outDir, 'build-report.json'), JSON.stringify(reportAll, null, 2) + '\n');
}

main();
export type { Ref };
