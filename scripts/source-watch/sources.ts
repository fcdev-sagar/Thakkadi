import { VERIFICATION } from '../../src/data/verification';
import type { Source } from './lib';

/**
 * Official pages the watcher fetches.
 * The PDFs come straight from src/data/verification.ts, so a source added there is watched too.
 * Links on thakkadi.in are our own pages, not official sources, so they are skipped.
 */
function verificationSources(): Source[] {
  const found: Source[] = [];
  for (const [tool, record] of Object.entries(VERIFICATION)) {
    record.sources.forEach((source, index) => {
      if (new URL(source.url).hostname.endsWith('thakkadi.in')) return;
      found.push({ id: `${tool}-${index + 1}`, label: source.label, url: source.url, kind: 'pdf' });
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
  return [...verificationSources(), ...PAGE_SOURCES];
}
