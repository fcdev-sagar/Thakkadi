import type { PairData } from './types';

export type PairId = PairData['id'];

export interface PairConfig {
  readonly id: PairId;
  /** URL segment, for example "ipc-to-bns". */
  readonly slug: string;
  readonly oldLaw: string;
  readonly newLaw: string;
  readonly oldFull: string;
  readonly newFull: string;
  readonly oldShort: string;
  readonly newShort: string;
  readonly oldYear: number;
  readonly newYear: number;
  readonly pdf: string;
}

export const PAIR_CONFIG: Readonly<Record<PairId, PairConfig>> = {
  'ipc-bns': {
    id: 'ipc-bns', slug: 'ipc-to-bns', oldLaw: 'IPC', newLaw: 'BNS',
    oldFull: 'Indian Penal Code, 1860', newFull: 'Bharatiya Nyaya Sanhita, 2023',
    oldShort: 'Indian Penal Code', newShort: 'Bharatiya Nyaya Sanhita', oldYear: 1860, newYear: 2023,
    pdf: '/downloads/ipc-to-bns-table.pdf',
  },
  'crpc-bnss': {
    id: 'crpc-bnss', slug: 'crpc-to-bnss', oldLaw: 'CrPC', newLaw: 'BNSS',
    oldFull: 'Code of Criminal Procedure, 1973', newFull: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    oldShort: 'Code of Criminal Procedure', newShort: 'Bharatiya Nagarik Suraksha Sanhita', oldYear: 1973, newYear: 2023,
    pdf: '/downloads/crpc-to-bnss-table.pdf',
  },
  'iea-bsa': {
    id: 'iea-bsa', slug: 'iea-to-bsa', oldLaw: 'IEA', newLaw: 'BSA',
    oldFull: 'Indian Evidence Act, 1872', newFull: 'Bharatiya Sakshya Adhiniyam, 2023',
    oldShort: 'Indian Evidence Act', newShort: 'Bharatiya Sakshya Adhiniyam', oldYear: 1872, newYear: 2023,
    pdf: '/downloads/iea-to-bsa-table.pdf',
  },
};

export const PAIR_IDS: readonly PairId[] = ['ipc-bns', 'crpc-bnss', 'iea-bsa'];

export function pairBySlug(slug: string): PairConfig | undefined {
  return Object.values(PAIR_CONFIG).find((p) => p.slug === slug);
}
