import type { SlabDefinition } from '@/types/court-fee';
import { rupees } from '@/lib/answers/format';

/** "Up to Rs. 15,000", "Rs. 15,001 to Rs. 75,000", "Above Rs. 80,00,000". */
export function slabRange(slab: SlabDefinition): string {
  if (slab.max === null) return `Above ${rupees(slab.threshold)}`;
  return slab.threshold === 0 ? `Up to ${rupees(slab.max)}` : `${rupees(slab.min)} to ${rupees(slab.max)}`;
}

export function percent(rate: number): string {
  return `${Number((rate * 100).toFixed(2))}%`;
}
