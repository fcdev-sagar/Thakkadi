/**
 * Which library Acts each calculator relies on.
 * The calculator pages link to these Acts, and each Act page links back to its calculators.
 */

export type ToolKey = 'court-fee' | 'limitation' | 'stamp-duty' | 'consumer-fee' | 'money-recovery';

export interface ToolInfo {
  readonly key: ToolKey;
  readonly name: string;
  readonly href: string;
}

export const TOOLS: Readonly<Record<ToolKey, ToolInfo>> = {
  'court-fee': { key: 'court-fee', name: 'Karnataka Court Fee Calculator', href: '/court-fee-calculator' },
  limitation: { key: 'limitation', name: 'Limitation Period Calculator', href: '/limitation-calculator' },
  'stamp-duty': { key: 'stamp-duty', name: 'Karnataka Stamp Duty Calculator', href: '/stamp-duty-calculator' },
  'consumer-fee': { key: 'consumer-fee', name: 'Consumer Court Fee Calculator', href: '/consumer-court-fee-calculator' },
  'money-recovery': { key: 'money-recovery', name: 'Money Recovery Calculator', href: '/money-recovery-calculator' },
};

/** Act ids from src/data/laws/acts.ts, taken from the Acts the rules and fees in each engine cite. */
export const TOOL_ACTS: Readonly<Record<ToolKey, readonly string[]>> = {
  'court-fee': ['karnataka-court-fees-act-1958'],
  limitation: [
    'limitation-act-1963',
    'cpc-1908',
    'crpc-1973',
    'bnss-2023',
    'constitution',
    'sc-rules-2013',
    'family-courts-act-1984',
    'commercial-courts-act-2015',
    'consumer-protection-act-2019',
  ],
  'stamp-duty': ['karnataka-stamp-act-1957', 'registration-act-1908'],
  'consumer-fee': ['consumer-protection-act-2019'],
  'money-recovery': ['karnataka-court-fees-act-1958', 'limitation-act-1963', 'commercial-courts-act-2015'],
};

export function toolsForAct(actId: string): ToolInfo[] {
  return (Object.keys(TOOL_ACTS) as ToolKey[]).filter((key) => TOOL_ACTS[key].includes(actId)).map((key) => TOOLS[key]);
}
