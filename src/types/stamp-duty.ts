// ── Stamp Duty Categories ────────────────────────────────────────────────────

export type StampCategory =
  | 'conveyance'
  | 'gift_release'
  | 'mortgage'
  | 'lease'
  | 'power_of_attorney'
  | 'partition'
  | 'trust_will'
  | 'miscellaneous';

export interface StampCategoryInfo {
  readonly id: StampCategory;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
}

// ── Duty Calculation Methods ─────────────────────────────────────────────────

export type DutyMethod =
  | 'percentage'  // percentage of value (straight percentage, or per Rs 100 block where the article specifies "for every one hundred rupees or part thereof")
  | 'fixed'       // one fixed rupee amount
  | 'attorneys'   // fixed amount that depends on the number of attorneys (Art. 41)
  | 'lease'       // bands by lease term (Art. 30(1))
  | 'per_share'   // fixed amount per share (partition, Art. 39)
  | 'nil';        // no stamp duty (Will)

// ── Place ────────────────────────────────────────────────────────────────────
// One answer serves the surcharge (urban or rural), the family fixed duty and
// the partition tier. Two follow-up answers (BMRDA, UDA) refine the last two.

export type PlaceType =
  | 'city'     // Greater Bengaluru or a city corporation
  | 'town'     // City or town municipal council, or town panchayat
  | 'village'; // Village / gram panchayat (taluk panchayat area)

export type LeaseUse = 'residential' | 'commercial';
export type AttorneyCount = 'up_to_5' | 'six_to_ten';

// ── Add-ons (additional duty / surcharge) ────────────────────────────────────

export type AddOnRule =
  | 'yes'
  | 'no'
  | 'if_perpetual'  // only for a lease in perpetuity
  | 'unconfirmed';  // the Act does not clearly say; none is added and the result says so

export type FamilyDeedKind = 'gift' | 'release' | 'settlement' | 'poa';

export type RegistrationFeeRule =
  | 'two_percent'              // Article I ad valorem: Rs 20 per Rs 1,000 or part thereof (2%, notification RD/46/MNMU/2025)
  | 'two_percent_per_hundred'  // Article III(a)(i) JDA: Rs 2 per Rs 100 or part thereof (2%, notification RD/46/MNMU/2025)
  | 'not_applicable'           // Not registered at a Sub-Registrar Office (affidavit sworn before Notary/Magistrate)
  | 'unconfirmed';             // official fee table for this document could not be verified

// ── Instrument Definition ────────────────────────────────────────────────────

export interface InstrumentDefinition {
  readonly id: string;
  readonly category: StampCategory;
  readonly label: string;
  readonly section: string;                     // Karnataka Stamp Act article label
  readonly sectionNote?: string;               // shown under the article label
  readonly familySection?: string;             // article label when the family concession applies
  readonly description: string;
  readonly dutyMethod: DutyMethod;

  // percentage
  readonly ratePaisePerHundred?: number;        // 500 = 5%, 50 = 0.5%
  readonly perHundredBlock?: boolean;           // true only where statute says "for every Rs 100 or part thereof"
  readonly minimumDuty?: number;
  readonly minimumDutyUpToValue?: number;       // the minimum applies only up to this value
  readonly firstSaleFlatBands?: boolean;        // Art. 20(2A) may apply (sale deed only)

  // fixed
  readonly fixedDuty?: number;

  // per_share
  readonly perShare?: { readonly urban: number; readonly other: number };

  // family concession (gift, release, settlement)
  readonly familyKind?: FamilyDeedKind;

  // what the value field means
  readonly valueLabel?: string;
  readonly valueHelp?: string;

  // inputs
  readonly requiresValue: boolean;
  readonly requiresLeaseTerm?: boolean;         // term in years (and use, for one year or less)
  readonly requiresLeaseAmounts?: boolean;      // annual rent and premium
  readonly asksPerpetual?: boolean;
  readonly requiresShareCount?: boolean;
  readonly asksAttorneys?: boolean;
  readonly asksFirstSaleFlat?: boolean;

  readonly cess: AddOnRule;
  readonly surcharge: AddOnRule;
  readonly registrationFee: RegistrationFeeRule;
}

// ── Calculator Input ─────────────────────────────────────────────────────────

export interface StampDutyInput {
  readonly instrumentId: string;
  readonly propertyValue?: number;
  readonly place?: PlaceType;
  readonly inBmrda?: boolean;
  readonly inUda?: boolean;
  readonly isFamilyRelation?: boolean;
  readonly isFirstSaleFlat?: boolean;
  readonly leaseTermYears?: number;
  readonly leaseUse?: LeaseUse;
  readonly annualRent?: number;
  readonly premium?: number;
  readonly isPerpetual?: boolean;
  readonly attorneys?: AttorneyCount;
  readonly shareCount?: number;
}

// ── Breakdown Step ───────────────────────────────────────────────────────────

export interface BreakdownStep {
  readonly label: string;
  readonly value: string;
  readonly isHighlight?: boolean;
  readonly isSubtotal?: boolean;
  /** Keep the value on one line (short text such as "Ask the sub-registrar"). */
  readonly noWrap?: boolean;
}

// ── Result ───────────────────────────────────────────────────────────────────

export interface StampDutyResult {
  readonly instrumentLabel: string;
  readonly section: string;
  readonly sectionNote?: string;
  readonly dutyValue: number;                   // value after rounding up to the next Rs 100 (0 when duty is not on a value)
  readonly stampDuty: number;
  readonly surcharge: number;
  readonly cess: number;
  readonly registrationFee: number | null;      // null = could not be verified
  readonly registrationFeeNote: string;
  readonly totalPayable: number;
  readonly totalExcludesRegistrationFee: boolean;
  readonly notes: readonly string[];
  readonly breakdown: readonly BreakdownStep[];
  readonly isNilDuty: boolean;
  readonly propertyValue: number;
}

// ── Calculator State (useReducer) ────────────────────────────────────────────

export type StampDutyStep = 'category' | 'instrument' | 'input' | 'result';

export interface StampDutyState {
  readonly step: StampDutyStep;
  readonly selectedCategory: StampCategory | null;
  readonly selectedInstrumentId: string | null;
  readonly input: StampDutyInput;
  readonly result: StampDutyResult | null;
  readonly error: string | null;
}

export type StampDutyAction =
  | { type: 'RESTORE'; state: StampDutyState }
  | { type: 'SELECT_CATEGORY'; category: StampCategory }
  | { type: 'SELECT_INSTRUMENT'; instrumentId: string }
  | { type: 'SET_INPUT'; input: Partial<StampDutyInput> }
  | { type: 'CALCULATE'; result: StampDutyResult }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'GO_BACK' }
  | { type: 'RESET' };
