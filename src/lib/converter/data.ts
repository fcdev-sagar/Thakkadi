import ipcBns from '@/data/converter/generated/ipc-bns.json';
import crpcBnss from '@/data/converter/generated/crpc-bnss.json';
import ieaBsa from '@/data/converter/generated/iea-bsa.json';
import type { PairId } from './config';
import type { PairData } from './types';

export * from './config';
export * from './core';

const DATA: Record<PairId, PairData> = {
  'ipc-bns': ipcBns as PairData,
  'crpc-bnss': crpcBnss as PairData,
  'iea-bsa': ieaBsa as PairData,
};

export function getPairData(id: PairId): PairData {
  return DATA[id];
}
