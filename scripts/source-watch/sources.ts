import { VERIFICATION } from '../../src/data/verification';
import type { Source } from './lib';

/**
 * True for URLs in VERIFICATION that should not be polled by the watcher:
 * - our own thakkadi.in library pages
 * - bare root domain indiacode.gov.in (which does not serve a specific document or answer scripts)
 */
export function isSkippedVerificationUrl(rawUrl: string): boolean {
  const parsed = new URL(rawUrl);
  if (parsed.hostname.endsWith('thakkadi.in')) return true;
  if (
    (parsed.hostname === 'indiacode.gov.in' || parsed.hostname === 'www.indiacode.gov.in') &&
    (parsed.pathname === '' || parsed.pathname === '/')
  ) {
    return true;
  }
  return false;
}

/** Classifies a verification endpoint so HTML pages are normalised as HTML rather than raw PDF bytes. */
export function detectSourceKind(rawUrl: string): 'pdf' | 'html' {
  const parsed = new URL(rawUrl);
  const path = parsed.pathname.toLowerCase();
  if (/\.(html?|aspx?|php|jsp)$/.test(path)) return 'html';
  if (path.endsWith('.pdf') || /\.pdf(?:$|[&#])/i.test(parsed.search)) return 'pdf';
  if (/\/(bitstreams?|viewdocuments|schedulefile|showfile)\b/i.test(path)) return 'pdf';
  return 'html';
}

/**
 * Official pages and files the watcher fetches.
 * Entries come straight from src/data/verification.ts, deduplicated by URL.
 */
function verificationSources(): Source[] {
  const found: Source[] = [];
  const seenUrls = new Set<string>();
  for (const [tool, record] of Object.entries(VERIFICATION)) {
    record.sources.forEach((source, index) => {
      if (isSkippedVerificationUrl(source.url)) return;
      if (seenUrls.has(source.url)) return;
      seenUrls.add(source.url);
      found.push({
        id: `${tool}-${index + 1}`,
        label: source.label,
        url: source.url,
        kind: detectSourceKind(source.url),
      });
    });
  }
  return found;
}

/** Pages that announce a change before the PDFs above are replaced. */
const PAGE_SOURCES: readonly Source[] = [
  {
    id: 'dpal-acts-2025',
    label: 'DPAL list of Karnataka Acts of 2025 (stamp, court fee and registration entries)',
    url: 'https://dpal.karnataka.gov.in/79/2025/en',
    kind: 'html',
    region: { type: 'lines', pattern: 'stamp|court fee|suits valuation|registration' },
  },
  {
    id: 'dpal-acts-2026',
    label: 'DPAL list of Karnataka Acts of 2026 (stamp, court fee and registration entries)',
    url: 'https://dpal.karnataka.gov.in/80/2026/en',
    kind: 'html',
    region: { type: 'lines', pattern: 'stamp|court fee|suits valuation|registration' },
  },
  {
    id: 'dpal-home-year-lists',
    label: 'DPAL home page (links to each year’s list of Acts)',
    url: 'https://dpal.karnataka.gov.in/en',
    kind: 'html',
    region: { type: 'links', pattern: '^https://dpal\\.karnataka\\.gov\\.in/\\d+/\\d{4}/en$' },
  },
  {
    id: 'igr-home-fee-files',
    label: 'IGR Karnataka home page (links to fee and stamp notices)',
    url: 'https://igr.karnataka.gov.in/',
    kind: 'html',
    region: { type: 'links', pattern: '(fee|stamp)[^/]*\\.pdf$' },
  },
];

export function getSources(): Source[] {
  const verified = verificationSources();
  const seenUrls = new Set(verified.map((s) => s.url));
  return [...verified, ...PAGE_SOURCES.filter((s) => !seenUrls.has(s.url))];
}
