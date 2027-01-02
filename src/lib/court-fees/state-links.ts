import { getPublishedStates } from './states';

export interface StateLink {
  readonly name: string;
  readonly href: string;
}

const KARNATAKA: StateLink = { name: 'Karnataka', href: '/court-fee-calculator' };

/** Every court fee calculator, Karnataka first and the rest in alphabetical order. */
export function getCourtFeeStateLinks(): readonly StateLink[] {
  const others = getPublishedStates()
    .map((state) => ({ name: state.name, href: `/court-fees/${state.slug}` }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [KARNATAKA, ...others];
}
