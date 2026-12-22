import type { PairId } from '@/lib/converter/config';
import type { SectionContent } from '@/lib/converter/section-types';
import { CRPC_SECTIONS } from './crpc';
import { IEA_SECTIONS } from './iea';
import { IPC_SECTIONS } from './ipc';
import { IPC_MORE_SECTIONS } from './ipc-more';

export const SECTION_CONTENT: readonly SectionContent[] = [...IPC_SECTIONS, ...IPC_MORE_SECTIONS, ...CRPC_SECTIONS, ...IEA_SECTIONS];

export function sectionSlugs(pair: PairId): string[] {
  return SECTION_CONTENT.filter((c) => c.pair === pair).map((c) => c.slug);
}

export function sectionContentFor(pair: PairId, slug: string): SectionContent | undefined {
  return SECTION_CONTENT.find((c) => c.pair === pair && c.slug === slug);
}
