/**
 * Reads the CAPT "Correspondence Table and Comparison Summary" PDFs (the second official table).
 * Words are placed by their position on the page, so the columns do not blur together.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { SOURCES_DIR, type PairId } from './sources';

interface Word { x: number; y: number; text: string }

export interface CaptEntry {
  /** New-law reference as printed, normalised, for example "189(2)". */
  readonly key: string;
  /** The old-law column as printed. */
  readonly oldText: string;
  /** Base old-law section numbers named in that column. */
  readonly oldSections: readonly string[];
  /** The old column says the provision is new ("New", "-"). */
  readonly isNew: boolean;
  readonly subject: string;
  readonly summary: string;
}

function readPages(file: string): Word[][] {
  const html = execFileSync('pdftotext', ['-bbox', join(SOURCES_DIR, file), '-'], {
    encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
  });
  const pages: Word[][] = [];
  for (const chunk of html.split('<page ').slice(1)) {
    const words: Word[] = [];
    const re = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="[\d.]+">(.*?)<\/word>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(chunk))) {
      words.push({ x: Number(m[1]), y: Number(m[2]), text: m[3].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'") });
    }
    pages.push(words);
  }
  return pages;
}

interface Columns { keyMax: number; oldMin: number; oldMax: number; subjectMin: number; subjectMax: number; summaryMin: number }

const KEY = /^\d+[A-Z]{0,2}(\(\s*[A-Za-z0-9]{0,4}\)?)*$|^\d+[A-Z]{0,2}\($/;

/** Pulls old-law section numbers out of the old-law column text. */
export function oldSectionsIn(text: string): { sections: string[]; isNew: boolean } {
  const cleaned = text
    .replace(/Clause-?\s*\d+/gi, ' ')
    .replace(/para\s*\d+/gi, ' ')
    .replace(/\(\s*[a-z0-9]+\s*\)/gi, ' ')
    .replace(/–|—/g, '-');
  const out: string[] = [];
  const re = /(\d+)(?:-?([A-Z]{1,2}))?(?:\s*(?:to|-)\s*(\d+)(?:-?([A-Z]{1,2}))?)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(cleaned))) {
    if (/^(19|20)\d\d$/.test(m[1]) || m[1].length > 3) continue; // a year, not a section
    const a = m[1] + (m[2] ?? '');
    out.push(a);
    if (m[3] && /\sto\s/.test(m[0])) {
      for (let n = Number(m[1]) + 1; n < Number(m[3]); n++) out.push(String(n));
      out.push(m[3] + (m[4] ?? ''));
    } else if (m[3]) {
      out.push(m[3] + (m[4] ?? ''));
    }
  }
  const isNew = out.length === 0 && (/\bNew\b/i.test(cleaned) || /^\s*-\s*$/.test(cleaned));
  return { sections: [...new Set(out)], isNew };
}

function normaliseKey(raw: string): string {
  return raw.replace(/\s+/g, '').replace(/\)$/, ')').replace(/\(([A-Za-z0-9]*)$/, '').replace(/\(\)/g, '');
}

export function parseCapt(pair: PairId, file: string): CaptEntry[] {
  const entries: CaptEntry[] = [];
  const pages = readPages(file);
  for (const words of pages) {
    const numeric = words.filter((w) => KEY.test(w.text));
    let cols: Columns;
    if (pair === 'ipc-bns') cols = { keyMax: 100, subjectMin: 100, subjectMax: 285, oldMin: 285, oldMax: 345, summaryMin: 345 };
    else if (pair === 'crpc-bnss') {
      // The CrPC column sits a little further left on some pages; find it from the section numbers in it.
      const counts = new Map<number, number>();
      for (const w of words) {
        if (w.x < 150 || w.x > 300 || !(KEY.test(w.text) || w.text === '-')) continue;
        const x = Math.round(w.x / 4) * 4;
        counts.set(x, (counts.get(x) ?? 0) + 1);
      }
      const mode = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 256;
      cols = { keyMax: 85, subjectMin: 85, subjectMax: mode - 6, oldMin: mode - 6, oldMax: mode + 27, summaryMin: mode + 27 };
    }
    else {
      // BSA: first number column is BSA, second is IEA; both shift a little from page to page.
      const xs = numeric.filter((w) => w.x < 140).map((w) => Math.round(w.x / 4) * 4);
      const counts = new Map<number, number>();
      for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
      const ranked = [...counts.entries()].sort((a, b) => a[0] - b[0]).filter((e) => e[1] >= 2);
      const colA = ranked[0]?.[0] ?? 40;
      const colB = ranked.find((e) => e[0] > colA + 20)?.[0] ?? colA + 60;
      cols = { keyMax: colB - 8, oldMin: colB - 6, oldMax: 144, subjectMin: 144, subjectMax: 317, summaryMin: 317 };
    }
    // Group words into lines by y.
    const lines = new Map<number, Word[]>();
    for (const w of words) {
      const key = [...lines.keys()].find((k) => Math.abs(k - w.y) < 3) ?? w.y;
      lines.set(key, [...(lines.get(key) ?? []), w]);
    }
    const ordered = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, ws]) => ws.sort((a, b) => a.x - b.x));
    let current: { keyParts: string[]; old: string[]; subject: string[]; summary: string[] } | null = null;
    const flush = () => {
      if (!current) return;
      const key = normaliseKey(current.keyParts.join(''));
      const oldText = current.old.join(' ').trim();
      const { sections, isNew } = oldSectionsIn(oldText);
      if (/^\d+[A-Z]*(\(.+\))*$/.test(key)) {
        entries.push({ key, oldText, oldSections: sections, isNew, subject: current.subject.join(' '), summary: current.summary.join(' ') });
      }
      current = null;
    };
    for (const line of ordered) {
      const first = line[0];
      const keyWords = line.filter((w) => w.x < cols.keyMax);
      const startsEntry = first.x < cols.keyMax && KEY.test(first.text) && !/^(19|20)\d\d$/.test(first.text);
      if (startsEntry) {
        flush();
        current = { keyParts: [], old: [], subject: [], summary: [] };
      }
      if (!current) continue;
      for (const w of line) {
        if (/^©|Anil|Kishore|Director|CAPT|Bhopal$/.test(w.text)) continue;
        if (w.x < cols.keyMax && (keyWords.includes(w))) {
          if (KEY.test(w.text) || /^[()a-zA-Z0-9]{1,5}$/.test(w.text)) current.keyParts.push(w.text);
        } else if (w.x >= cols.oldMin && w.x < cols.oldMax) current.old.push(w.text);
        else if (w.x >= cols.subjectMin && w.x < cols.subjectMax) current.subject.push(w.text);
        else if (w.x >= cols.summaryMin) current.summary.push(w.text);
      }
    }
    flush();
  }
  return entries;
}
