import type { StateCourtFees } from '../types';
import { ANDHRA_PRADESH } from './andhra-pradesh';
import { CHANDIGARH } from './chandigarh';
import { DELHI } from './delhi';
import { HARYANA } from './haryana';
import { KERALA } from './kerala';
import { MAHARASHTRA } from './maharashtra';
import { PUNJAB } from './punjab';
import { RAJASTHAN } from './rajasthan';
import { TAMIL_NADU } from './tamil-nadu';
import { TELANGANA } from './telangana';

/** Every state with data, published or not. Tests use this list. */
export const ALL_STATES: readonly StateCourtFees[] = [
  DELHI,
  CHANDIGARH,
  ANDHRA_PRADESH,
  TELANGANA,
  TAMIL_NADU,
  KERALA,
  HARYANA,
  PUNJAB,
  MAHARASHTRA,
  RAJASTHAN,
];

/** Only states with `published: true` get a page, a link or a sitemap entry. */
export function getPublishedStates(): readonly StateCourtFees[] {
  return ALL_STATES.filter((state) => state.published);
}

export function getPublishedState(slug: string): StateCourtFees | undefined {
  return getPublishedStates().find((state) => state.slug === slug);
}

export {
  ANDHRA_PRADESH,
  CHANDIGARH,
  DELHI,
  HARYANA,
  KERALA,
  MAHARASHTRA,
  PUNJAB,
  RAJASTHAN,
  TAMIL_NADU,
  TELANGANA,
};
