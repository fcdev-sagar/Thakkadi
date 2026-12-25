/**
 * Compares the NCRB table with the BPR&D/CAPT table and the Gazette text, and writes every
 * disagreement to src/data/converter/DISAGREEMENTS.md for a person to review.
 *   npx tsx scripts/converter/reconcile.ts   (run build-data.ts first)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCapt } from './capt-parse';
import { PAIRS, pdfText } from './sources';
import type { ConverterRow, PairData } from '../../src/lib/converter/types';

const ROOT = join(__dirname, '..', '..');
const GEN = join(ROOT, 'src/data/converter/generated');

const base = (ref: string) => /^\d+[A-Z]*/.exec(ref)![0];
const pathOf = (ref: string) => ref.slice(base(ref).length);
const overlaps = (a: string, b: string) => base(a) === base(b) && (pathOf(a).startsWith(pathOf(b)) || pathOf(b).startsWith(pathOf(a)));
const numeric = (a: string, b: string) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b);

/** Differences checked by hand, with the decision taken. Keyed by "<new law> <reference>". */
const RESOLUTIONS: Record<string, string> = {
  'BNS 2(8)': 'Kept the NCRB mapping and added a note on IPC 29A. The Gazette text of BNS 2(8) includes "electronic and digital record".',
  'BNS 2(39)': 'Kept the NCRB mapping (new sub-section) and added a note.',
  'BNS 70(2)': 'Kept the NCRB mapping (IPC 376DA and 376DB). The Gazette text of BNS 70(2) covers a victim under eighteen.',
  'BNS 178': 'Added IPC 232, 247 and 249 to BNS 178 from the BPR&D table; the NCRB table lists 231, 255 and 489A here, 230 at 178(2) and 246, 248 at 178(5).',
  'BSA 80': 'Kept the NCRB mapping (IEA 81 and the Explanation of IEA 90). The Gazette text of BSA 80 ends with the "proper custody" Explanation.',
  'BSA 81': 'Kept the NCRB mapping (IEA 81A and the Explanation of IEA 90A). The Gazette text of BSA 81 ends with the "proper custody" Explanation.',
  'BNS 189(2)': 'Showed both IPC 142 and 143. The Gazette text of BNS 189(2) holds the definition (IPC 142) and the punishment (IPC 143).',
  'BNS 308(6)': 'Kept the NCRB mapping (IPC 389). The Gazette text of 308(6) is "in order to the committing of extortion ... puts ... in fear of an accusation", which is IPC 389. The BPR&D table has 388 and 389 the wrong way round.',
  'BNS 308(7)': 'Kept the NCRB mapping (IPC 388). The Gazette text of 308(7) is "commits extortion by putting any person in fear of an accusation", which is IPC 388. The BPR&D table has 388 and 389 the wrong way round.',
};

/** Entries where the second table's columns shift on that page, so its row cannot be read reliably. */
const UNREADABLE = new Set(['BNSS 97', 'BSA 23', 'BSA 39(2)', 'BSA 41(2)', 'BSA 74(2)', 'BSA 132(3)', 'BSA 146(4)']);

const STOP = new Set(['the', 'and', 'for', 'any', 'with', 'etc', 'such', 'that', 'not', 'are', 'its', 'when', 'where', 'whose']);

function words(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w));
}

/** Looks for each section's title in the marginal notes next to the section in the Gazette text. */
function checkTitles(data: PairData, gazette: string): { checked: number; failures: string[] } {
  const lines = gazette.split('\n');
  let pointer = 0;
  let checked = 0;
  const failures: string[] = [];
  for (const s of data.newSections) {
    const marker = new RegExp(`(^|\\s)${s.n}\\.\\s*(\\(1\\)|\\(a\\)|[A-Z\\u201c"])`);
    let found = -1;
    for (let i = pointer; i < Math.min(lines.length, pointer + 900); i++) {
      if (marker.test(lines[i]) && !/\b(section|sections|sub-section|clause|Chapter)\s+[^.]{0,20}$/i.test(lines[i].slice(0, lines[i].search(marker) + 1))) {
        found = i;
        break;
      }
    }
    if (found < 0) { failures.push(`${data.newLaw} ${s.n}: section start not found in the Gazette text (title "${s.t}")`); continue; }
    pointer = found + 1;
    const window = words(lines.slice(Math.max(0, found - 2), found + 16).join(' '));
    const missing = words(s.t).filter((w) => !window.includes(w) && !window.some((x) => x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5))));
    checked++;
    if (missing.length > 0) failures.push(`${data.newLaw} ${s.n}: NCRB title "${s.t}" - words not near the Gazette section: ${missing.join(', ')}`);
  }
  return { checked, failures };
}

function oldSetFor(rows: readonly ConverterRow[], key: string): { exact: boolean; sections: string[]; isNew: boolean } {
  const exactRows = rows.filter((r) => r.src !== 'capt' && r.new.includes(key));
  const used = exactRows.length > 0 ? exactRows : rows.filter((r) => r.src !== 'capt' && r.new.some((n) => overlaps(n, key)));
  const sections = [...new Set(used.flatMap((r) => r.old.map(base)))].sort(numeric);
  const isNew = used.length > 0 && used.every((r) => r.s === 'n');
  return { exact: exactRows.length > 0, sections, isNew };
}

function main(): void {
  const out: string[] = [];
  const report = JSON.parse(readFileSync(join(GEN, 'build-report.json'), 'utf8')) as Record<string, {
    ncrbGaps: string[]; goneNoRow: string[]; notInArrangement: string[]; notInIndex: string[];
  }>;
  out.push('# Converter data: where the sources disagree or are silent');
  out.push('');
  out.push('Generated by scripts/converter/reconcile.ts. Do not edit by hand.');
  out.push('Primary source: NCRB Sankalan "Corresponding Section Table" (new law to old law).');
  out.push('Second source: the CAPT Bhopal comparison table (BPR&D-hosted for the IPC, Kerala Prisons copies for the other two).');
  out.push('Third source: the Gazette text of each new law, and the old law bare text.');
  out.push('Neither table has the force of law.');
  out.push('Rows from the second source are marked in the data with src "capt" and shown on the site as "from the BPR&D table".');
  out.push('');
  out.push('Decisions already made are in scripts/converter/overrides.ts.');
  out.push('Everything below is for a person to review.');
  out.push('');

  for (const pair of PAIRS) {
    const data = JSON.parse(readFileSync(join(GEN, `${pair.id}.json`), 'utf8')) as PairData;
    const gaps = report[pair.id];
    out.push(`## ${pair.oldLaw} and ${pair.newLaw}`);
    out.push('');
    out.push('### Old sections with no row in the NCRB table');
    out.push('');
    out.push(gaps.ncrbGaps.length
      ? `${pair.oldLaw} ${gaps.ncrbGaps.join(', ')} have no NCRB row. Each was filled from the second source; see overrides.ts.`
      : `None. Every ${pair.oldLaw} section in the bare text is in the NCRB table or was repealed earlier.`);
    out.push('');
    out.push(`${pair.oldLaw} sections repealed or omitted before the new law, with no counterpart: ${gaps.goneNoRow.join(', ') || 'none'}.`);
    out.push('The old-law bare text shows these as repealed or omitted, so the table correctly has no row for them.');
    out.push('');
    if (gaps.notInArrangement.length) {
      out.push(`In the NCRB table but missing from the bare text's own list of sections (added by later amendments): ${gaps.notInArrangement.join(', ')}.`);
      out.push('');
    }
    const newRows = data.rows.filter((r) => r.e);
    if (newRows.length) {
      out.push(`New ${pair.newLaw} sections shown by NCRB with an empty ${pair.oldLaw} column and no "New Section" label: ${newRows.map((r) => r.new.join(', ')).join('; ')}.`);
      out.push('We treat them as new.');
      out.push('');
    }

    // Titles against the Gazette
    const titles = checkTitles(data, pdfText(pair.gazette));
    out.push('### Section titles against the Gazette marginal notes');
    out.push('');
    out.push(`${titles.checked} of ${data.newSections.length} ${pair.newLaw} sections located in the Gazette text and checked word by word.`);
    out.push(titles.failures.length ? `${titles.failures.length} need a person to look:` : 'No differences.');
    out.push('');
    for (const f of titles.failures) out.push(`- ${f}`);
    if (titles.failures.length) out.push('');

    // CAPT versus NCRB
    const capt = parseCapt(pair.id, pair.capt);
    let compared = 0;
    let agree = 0;
    const diffs: string[] = [];
    const unreadable: string[] = [];
    for (const c of capt) {
      if (c.oldSections.length === 0 && !c.isNew) continue; // column not readable
      const n = oldSetFor(data.rows, c.key);
      const hasRow = data.rows.some((r) => r.new.some((x) => overlaps(x, c.key)));
      if (!hasRow) { diffs.push(`${pair.newLaw} ${c.key}: BPR&D lists it (${c.isNew ? 'new' : pair.oldLaw + ' ' + c.oldSections.join(', ')}) but the NCRB table has no matching row.`); continue; }
      if (!n.exact && /\(/.test(c.key)) continue; // the NCRB lists this clause under its parent section
      compared++;
      const same = c.isNew === n.isNew && c.oldSections.length === n.sections.length && c.oldSections.every((s) => n.sections.includes(s));
      if (same) { agree++; continue; }
      const mine = n.isNew ? 'new section' : n.sections.length ? `${pair.oldLaw} ${n.sections.join(', ')}` : 'deleted or blank';
      const theirs = c.isNew ? 'new section' : `${pair.oldLaw} ${c.oldSections.join(', ')}`;
      const label = `${pair.newLaw} ${c.key}`;
      if (UNREADABLE.has(label)) { unreadable.push(label); continue; }
      diffs.push(`${label}: NCRB says ${mine}; BPR&D says ${theirs}.${RESOLUTIONS[label] ? ' Decision: ' + RESOLUTIONS[label] : ''}`);
    }
    out.push('### NCRB table against the BPR&D/CAPT table');
    out.push('');
    out.push(`${capt.length} rows read from the BPR&D/CAPT table; ${compared} could be compared with an NCRB row of the same reference; ${agree} agree.`);
    out.push(`${diffs.length} differ or are missing on one side:`);
    out.push('');
    for (const d of diffs) out.push(`- ${d}`);
    out.push('');
    if (unreadable.length) {
      out.push(`Skipped because the columns of the BPR&D PDF shift on that page and the row cannot be read reliably: ${unreadable.join(', ')}.`);
      out.push('In each case the NCRB mapping follows the numbering of the neighbouring rows.');
      out.push('');
    }
    const added = data.rows.filter((r) => r.src === 'capt');
    out.push('### Rows added to the data from the BPR&D table');
    out.push('');
    out.push(added.length ? 'These are shown on the site with the label "from the BPR&D table".' : 'None.');
    out.push('');
    for (const r of added) out.push(`- ${pair.newLaw} ${r.new.join(', ') || '(none)'} and ${pair.oldLaw} ${r.old.join(', ') || '(none)'}: ${(r.x ?? [''])[0]}`);
    if (added.length) out.push('');
  }
  writeFileSync(join(ROOT, 'src/data/converter/DISAGREEMENTS.md'), out.join('\n') + '\n');
  console.log(out.filter((l) => /^(##|\d+ |None|\d+ rows)/.test(l)).join('\n'));
}

main();
