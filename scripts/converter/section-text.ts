/**
 * Pulls the printed text of one section out of the official PDFs, for quoting.
 *   npx tsx scripts/converter/section-text.ts <law> <section>
 * law is one of: ipc, crpc, iea (old bare texts) or bns, bnss, bsa (Gazette of India, 25 Dec 2023).
 * Text is read in reading order (no column layout), so marginal notes sit apart from the body.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { SOURCES_DIR } from './sources';

export type LawKey = 'ipc' | 'crpc' | 'iea' | 'bns' | 'bnss' | 'bsa';

const FILES: Record<LawKey, string> = {
  ipc: 'old-law-bare-texts/IPC-1860-amended-to-2018-drishti-copy-of-govt-bare-act.pdf',
  crpc: 'old-law-bare-texts/CrPC-1973-crpf.mha.gov.in.pdf',
  iea: 'old-law-bare-texts/IEA-1872-sclsc.gov.in.pdf',
  bns: 'ncrb-sankalan-GazetteBNS2023.pdf',
  bnss: 'ncrb-sankalan-GazetteBNSS2023.pdf',
  bsa: 'ncrb-sankalan-GazetteBSA2023.pdf',
};

import { SOURCE_LABEL } from '../../src/lib/converter/source-names';
export { SOURCE_LABEL };

const cache = new Map<LawKey, string[]>();

function lines(law: LawKey): string[] {
  const hit = cache.get(law);
  if (hit) return hit;
  const text = execFileSync('pdftotext', [join(SOURCES_DIR, FILES[law]), '-'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const out = text.split('\n').map((l) => l.replace(/[\u00a0\f]/g, ' ').trim());
  cache.set(law, out);
  return out;
}

const NEW_LAWS: readonly LawKey[] = ['bns', 'bnss', 'bsa'];
const PAGE_JUNK = /^(Sec\. \d+\]|THE GAZETTE OF INDIA|_{5,}|\d+ ?EXTRAORDINARY|\[PART II|EXTRAORDINARY)|^_+$|^\d{1,4}$|^This Bare Act is a government source/;
const FOOTNOTE_START = /^\d{1,3}\.\s+(Subs\.|Ins\.|Clause|Clauses|Omitted|The words|Rep\.|Added|Renumbered|Sub-section|The proviso|Proviso|Explanation|Paragraph|Section|Words|Rep by|Ins by|Subs by)/;
const FOOTNOTE_END = /^\d{1,4}$|^This Bare Act is a government source/;

/** Drops page numbers and the footnote blocks printed at the foot of each page. */
function stripNoise(raw: string[]): string[] {
  const out: string[] = [];
  let inFootnote = false;
  for (const line of raw) {
    const t = line.trim();
    if (!inFootnote && FOOTNOTE_START.test(t)) { inFootnote = true; continue; }
    if (inFootnote) {
      if (FOOTNOTE_END.test(t)) inFootnote = false;
      continue;
    }
    if (PAGE_JUNK.test(t)) continue;
    out.push(line);
  }
  return out;
}

function startsSection(law: LawKey, all: string[], i: number): string | null {
  const line = all[i];
  if (NEW_LAWS.includes(law)) {
    const m = /^(\d+[A-Z]{0,2})\.\s*(\(1\)|\([a-z]\)|[A-Z“"‘])/.exec(line);
    if (!m) return null;
    return m[2] === '(1)' || line.length >= 45 ? m[1] : null;
  }
  const m = /^\[?(\d+[A-Z]{0,2})\.\s+\S/.exec(line);
  if (!m) return null;
  // Body entries have the title closed by a dash within the next lines; the contents list does not.
  const near = all.slice(i, i + 4).join(' ');
  return /[—–]/.test(near) && !/^\d+[A-Z]*\. .*\.$/.test(line) ? m[1] : null;
}

/** The printed text of a section, from its first line to the line before the next section. */
export function sectionText(law: LawKey, section: string): string[] {
  const all = lines(law);
  let start = -1;
  for (let i = 0; i < all.length; i++) {
    if (startsSection(law, all, i) === section) { start = i; break; }
  }
  if (start < 0) throw new Error(`${law} section ${section} not found`);
  let end = all.length;
  for (let i = start + 1; i < all.length; i++) {
    const next = startsSection(law, all, i);
    if (next && next !== section) { end = i; break; }
  }
  return stripNoise(all.slice(start, end));
}

/** Text prepared for comparing a quote with its source: markers, quotes and spacing evened out. */
export function normaliseForCompare(text: string): string {
  return text
    .replace(/\b\d{1,3}\s*\[/g, '')
    .replace(/[\[\]]/g, '')
    .replace(/[‘’‚]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/\s*[–—―]+\s*/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

if (require.main === module) {
  const [law, section] = process.argv.slice(2);
  if (!law || !section) {
    console.error('usage: section-text.ts <ipc|crpc|iea|bns|bnss|bsa> <section>');
    process.exit(1);
  }
  console.log(`# ${SOURCE_LABEL[law as LawKey]}, section ${section}`);
  console.log(sectionText(law as LawKey, section.toUpperCase()).join('\n'));
}
