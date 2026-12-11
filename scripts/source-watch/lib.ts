import { createHash } from 'node:crypto';

/** One official page or file the watcher tracks. */
export type Region =
  | { readonly type: 'lines'; readonly pattern: string }
  | { readonly type: 'links'; readonly pattern: string };

export interface Source {
  readonly id: string;
  readonly label: string;
  readonly url: string;
  readonly kind: 'pdf' | 'html';
  /** For html: which part of the page is hashed. The whole page is too noisy. */
  readonly region?: Region;
}

export interface KnownEntry {
  readonly url: string;
  readonly kind: 'pdf' | 'html';
  readonly sha256: string;
}

export interface KnownHashes {
  readonly updatedOn: string;
  readonly sources: Readonly<Record<string, KnownEntry>>;
}

export type FetchOutcome =
  | { readonly ok: true; readonly sha256: string }
  | { readonly ok: false; readonly error: string };

export type Status = 'same' | 'changed' | 'new' | 'failed';

export interface Finding {
  readonly source: Source;
  readonly status: Status;
  readonly known?: string;
  readonly current?: string;
  readonly error?: string;
}

const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘',
  rdquo: '”', ldquo: '“', ndash: '–', mdash: '—',
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    if (body[0] === '#') {
      const code = body[1].toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[body.toLowerCase()] ?? whole;
  });
}

/** Page text, one line per block, with scripts, styles and comments removed and spaces collapsed. */
export function htmlToLines(html: string): string[] {
  const text = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(p|div|li|ul|ol|tr|td|th|table|br|h[1-6]|section|article|header|footer|nav|a)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(text)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0);
}

/** Link targets with the query string and fragment dropped, because those change on every visit. */
export function htmlToLinks(html: string): string[] {
  const links = new Set<string>();
  for (const match of html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    const href = decodeEntities(match[1]).trim().replace(/[?#].*$/, '');
    if (href && !href.startsWith('javascript:')) links.add(href);
  }
  return [...links].sort();
}

/** The normalised text that is hashed for an html page. */
export function extractRegion(html: string, region?: Region): string {
  if (!region) return htmlToLines(html).join('\n');
  const pattern = new RegExp(region.pattern, 'i');
  const items = region.type === 'links' ? htmlToLinks(html) : htmlToLines(html);
  return items.filter((item) => pattern.test(item)).join('\n');
}

export function sha256(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

export function hashSource(source: Source, body: Buffer): string {
  if (source.kind === 'pdf') return sha256(body);
  const text = extractRegion(body.toString('utf8'), source.region);
  if (text.length === 0) throw new Error('the watched region of the page is empty, so the page layout probably changed');
  return sha256(text);
}

export function compare(known: KnownHashes, sources: readonly Source[], outcomes: Readonly<Record<string, FetchOutcome>>): Finding[] {
  return sources.map((source): Finding => {
    const outcome = outcomes[source.id];
    const previous = known.sources[source.id]?.sha256;
    if (!outcome || !outcome.ok) {
      return { source, status: 'failed', known: previous, error: outcome && !outcome.ok ? outcome.error : 'not fetched' };
    }
    if (!previous) return { source, status: 'new', current: outcome.sha256 };
    return { source, status: previous === outcome.sha256 ? 'same' : 'changed', known: previous, current: outcome.sha256 };
  });
}

export function problems(findings: readonly Finding[]): Finding[] {
  return findings.filter((finding) => finding.status !== 'same');
}

const short = (hash?: string) => (hash ? hash.slice(0, 12) : 'none');

export function issueBody(findings: readonly Finding[], runUrl: string): string {
  const lines = problems(findings).map((finding) => {
    const { source } = finding;
    const what =
      finding.status === 'failed'
        ? `could not be fetched (${finding.error})`
        : finding.status === 'new'
          ? `is not in the known list yet (${short(finding.current)})`
          : `changed (${short(finding.known)} to ${short(finding.current)})`;
    return `- ${source.label}: ${what}\n  ${source.url}`;
  });
  return [
    'The weekly official-source check found something to review.',
    '',
    ...lines,
    '',
    'Read each page. If a rate or rule changed, update the engine, its tests and the checked date in src/data/verification.ts.',
    'Then run `npm run source-watch:refresh` and commit scripts/source-watch/known-hashes.json.',
    '',
    `Run: ${runUrl}`,
  ].join('\n');
}

export function issueTitle(findings: readonly Finding[]): string {
  const count = problems(findings).length;
  return `Official source check: ${count} ${count === 1 ? 'source needs' : 'sources need'} review`;
}
