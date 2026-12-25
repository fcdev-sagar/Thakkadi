/**
 * Pulls the printed text of one section out of the official PDFs, for quoting.
 *   npx tsx scripts/converter/section-text.ts <law> <section>
 * law is one of: ipc, crpc, iea (old bare texts) or bns, bnss, bsa (2023 Acts).
 * crpc and bnss read the repo's committed PDFs in public/laws/documents/; the others read SOURCES_DIR.
 */
import { execFileSync } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES_DIR } from './sources';
import { SOURCE_LABEL } from '../../src/lib/converter/source-names';

export type LawKey = 'ipc' | 'crpc' | 'iea' | 'bns' | 'bnss' | 'bsa';
export { SOURCE_LABEL };

const HERE = typeof __dirname !== 'undefined' ? __dirname : dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');

const IN_REPO_FILES: Partial<Record<LawKey, string>> = {
  crpc: join(ROOT, 'public/laws/documents/crpc-1973.pdf'),
  bnss: join(ROOT, 'public/laws/documents/bnss-2023.pdf'),
};

const EXTERNAL_FILES: Record<Exclude<LawKey, 'crpc' | 'bnss'>, string> = {
  ipc: 'old-law-bare-texts/IPC-1860-amended-to-2018-drishti-copy-of-govt-bare-act.pdf',
  iea: 'old-law-bare-texts/IEA-1872-sclsc.gov.in.pdf',
  bns: 'ncrb-sankalan-GazetteBNS2023.pdf',
  bsa: 'ncrb-sankalan-GazetteBSA2023.pdf',
};

export function pdfPathForLaw(law: LawKey): string {
  return IN_REPO_FILES[law] ?? join(SOURCES_DIR, EXTERNAL_FILES[law as Exclude<LawKey, 'crpc' | 'bnss'>]);
}

const cache = new Map<LawKey, string[]>();

function lines(law: LawKey): string[] {
  const hit = cache.get(law);
  if (hit) return hit;
  const file = pdfPathForLaw(law);
  accessSync(file, constants.R_OK);
  const text = execFileSync('pdftotext', [file, '-'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const out = text.split('\n').map((l) => l.replace(/[\u00a0\f]/g, ' ').trim());
  cache.set(law, out);
  return out;
}

/** Gazette PDFs where marginal notes sit apart from the body; India Code bare acts have inline headings closed by a dash. */
const GAZETTE_LAWS: readonly LawKey[] = ['bns', 'bsa'];
const PAGE_JUNK = /^(Sec\. \d+\]|THE GAZETTE OF INDIA|_{5,}|\d+ ?EXTRAORDINARY|\[PART II|EXTRAORDINARY)|^_+$|^\d{1,4}$|^This Bare Act is a government source/;
const FOOTNOTE_START = /^\d{1,3}\.\s+(Subs\.|Ins\.|Clause|Clauses|Omitted|The words|Certain words|Rep\.|Added|Renumbered|Sub-section|The proviso|Proviso|Explanation|Paragraph|Section|Words|Rep by|Ins by|Subs by)/;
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
  if (GAZETTE_LAWS.includes(law)) {
    const m = /^(\d+[A-Z]{0,2})\.\s*(\(1\)|\([a-z]\)|[A-Z“"‘])/.exec(line);
    if (!m) return null;
    return m[2] === '(1)' || line.length >= 45 ? m[1] : null;
  }
  const m = /^(?:\d+\s*\[|\[)?(\d+[A-Z]{0,2})\.\s+\S/.exec(line);
  if (!m) return null;
  // Body entries have the title closed by a dash within the next lines; the contents list does not.
  const near = all.slice(i, i + 4).join(' ');
  return /[—–]/.test(near) && (!/^\d+[A-Z]*\. .*\.$/.test(line) || /[—–]/.test(line)) ? m[1] : null;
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
    // Footnote marker for words an amendment took out, printed as "1***".
    .replace(/\b\d{1,3}\s*\*{3}/g, '')
    .replace(/[\[\]]/g, '')
    .replace(/[‘’‚]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/\s*[–—―]+\s*/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

if (typeof require !== 'undefined' && require.main === module) {
  const [law, section] = process.argv.slice(2);
  if (!law || !section) {
    console.error('usage: section-text.ts <ipc|crpc|iea|bns|bnss|bsa> <section>');
    process.exit(1);
  }
  console.log(`# ${SOURCE_LABEL[law as LawKey]}, section ${section}`);
  console.log(sectionText(law as LawKey, section.toUpperCase()).join('\n'));
}
