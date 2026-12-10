import type { PairId } from '@/lib/converter/config';
import type { PairData } from '@/lib/converter/types';

/** One explicit import per pair, so a page ships only the table it needs. */
const LOADERS: Record<PairId, () => Promise<PairData>> = {
  'ipc-bns': () => import('@/data/converter/generated/ipc-bns.json').then((m) => m.default as PairData),
  'crpc-bnss': () => import('@/data/converter/generated/crpc-bnss.json').then((m) => m.default as PairData),
  'iea-bsa': () => import('@/data/converter/generated/iea-bsa.json').then((m) => m.default as PairData),
};

export function loadPair(id: PairId): Promise<PairData> {
  return LOADERS[id]();
}
