import type { PairId } from './config';

/** The twenty old-law provisions that have their own page. Add the rest once these are indexed. */
export const HIGH_DEMAND: readonly { readonly slug: string; readonly pair: PairId; readonly oldRef: string }[] = [
  { slug: 'ipc-34', pair: 'ipc-bns', oldRef: '34' },
  { slug: 'ipc-120b', pair: 'ipc-bns', oldRef: '120B' },
  { slug: 'ipc-302', pair: 'ipc-bns', oldRef: '302' },
  { slug: 'ipc-304b', pair: 'ipc-bns', oldRef: '304B' },
  { slug: 'ipc-307', pair: 'ipc-bns', oldRef: '307' },
  { slug: 'ipc-323', pair: 'ipc-bns', oldRef: '323' },
  { slug: 'ipc-354', pair: 'ipc-bns', oldRef: '354' },
  { slug: 'ipc-376', pair: 'ipc-bns', oldRef: '376' },
  { slug: 'ipc-379', pair: 'ipc-bns', oldRef: '379' },
  { slug: 'ipc-406', pair: 'ipc-bns', oldRef: '406' },
  { slug: 'ipc-420', pair: 'ipc-bns', oldRef: '420' },
  { slug: 'ipc-498a', pair: 'ipc-bns', oldRef: '498A' },
  { slug: 'ipc-506', pair: 'ipc-bns', oldRef: '506' },
  { slug: 'crpc-41a', pair: 'crpc-bnss', oldRef: '41A' },
  { slug: 'crpc-125', pair: 'crpc-bnss', oldRef: '125' },
  { slug: 'crpc-154', pair: 'crpc-bnss', oldRef: '154' },
  { slug: 'crpc-156-3', pair: 'crpc-bnss', oldRef: '156(3)' },
  { slug: 'crpc-438', pair: 'crpc-bnss', oldRef: '438' },
  { slug: 'crpc-482', pair: 'crpc-bnss', oldRef: '482' },
  { slug: 'iea-65b', pair: 'iea-bsa', oldRef: '65B' },
];
