import type { PlaceType } from '@/types/stamp-duty';
import { CESS_PERCENT, SURCHARGE_PERCENT } from '../constants/rates';

/** Additional duty (cess), section 3B: 10% of the duty. */
export const computeCess = (duty: number) => Math.ceil((duty * CESS_PERCENT) / 100);

/** Surcharge: 2% of the duty in urban areas, 3% in rural (taluk panchayat) areas. */
export const computeSurcharge = (duty: number, place: PlaceType) => Math.ceil((duty * SURCHARGE_PERCENT[place]) / 100);
