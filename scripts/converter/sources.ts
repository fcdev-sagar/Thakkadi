/**
 * Locations of the official source files and small readers shared by the build scripts.
 * Set CONVERTER_SOURCES to the folder that holds the saved NCRB, Gazette and bare-text files.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const SOURCES_DIR =
  process.env.CONVERTER_SOURCES ?? join(homedir(), 'work/research/thakkadi-seo/build/sources/converter');

export type PairId = 'ipc-bns' | 'crpc-bnss' | 'iea-bsa';

export interface PairSources {
  readonly id: PairId;
  readonly oldLaw: string;
  readonly newLaw: string;
  readonly ncrbTable: string;
  readonly ncrbIndex: string;
  readonly gazette: string;
  readonly oldBareText: string;
  readonly capt: string;
}

export const PAIRS: readonly PairSources[] = [
  {
    id: 'ipc-bns', oldLaw: 'IPC', newLaw: 'BNS',
    ncrbTable: 'ncrb-sankalan-SectionTableBNS.html', ncrbIndex: 'ncrb-sankalan-IndexBNS.html',
    gazette: 'ncrb-sankalan-GazetteBNS2023.pdf',
    oldBareText: 'old-law-bare-texts/IPC-1860-iitk-copy-of-legislative-dept.pdf',
    capt: 'bprd-comparison-summary-BNS-to-IPC.pdf',
  },
  {
    id: 'crpc-bnss', oldLaw: 'CrPC', newLaw: 'BNSS',
    ncrbTable: 'ncrb-sankalan-SectionTableBNSS.html', ncrbIndex: 'ncrb-sankalan-IndexBNSS.html',
    gazette: 'ncrb-sankalan-GazetteBNSS2023.pdf',
    oldBareText: 'old-law-bare-texts/CrPC-1973-crpf.mha.gov.in.pdf',
    capt: 'keralaprisons-comparison-summary-BNSS-to-CrPC.pdf',
  },
  {
    id: 'iea-bsa', oldLaw: 'IEA', newLaw: 'BSA',
    ncrbTable: 'ncrb-sankalan-SectionTableBSA.html', ncrbIndex: 'ncrb-sankalan-IndexBSA.html',
    gazette: 'ncrb-sankalan-GazetteBSA2023.pdf',
    oldBareText: 'old-law-bare-texts/IEA-1872-sclsc.gov.in.pdf',
    capt: 'keralaprisons-comparison-summary-BSA-to-IEA.pdf',
  },
];

export function readSource(file: string): string {
  return readFileSync(join(SOURCES_DIR, file), 'utf8');
}

/** Text of a PDF, laid out in columns, via poppler's pdftotext. */
export function pdfText(file: string): string {
  return execFileSync('pdftotext', ['-layout', join(SOURCES_DIR, file), '-'], {
    encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
  });
}
