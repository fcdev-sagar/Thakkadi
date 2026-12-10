import type { Confidence, Provenance } from '../types';

export interface Source {
  readonly label: string;
  readonly url: string;
}

export function prov(
  ref: string,
  inForce: string,
  source: Source,
  confidence: Confidence,
  note?: string,
): Provenance {
  return { ref, inForce, sourceLabel: source.label, sourceUrl: source.url, confidence, ...(note ? { note } : {}) };
}
