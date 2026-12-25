import type { FixedFeeTier, SuitGroupInfo, SuitTypeDefinition } from '@/types/court-fee';

// ── Group metadata ───────────────────────────────────────────────────────────

export const SUIT_GROUPS: readonly SuitGroupInfo[] = [
  { id: 'A', label: 'Money & Recovery',       description: 'Money suits, mortgage claims, accounts, mesne profits',              icon: 'banknote' },
  { id: 'B', label: 'Property & Possession',  description: 'Declarations, injunctions, possession, pre-emption, easements',      icon: 'landmark' },
  { id: 'C', label: 'Partition',              description: 'Partition suits and joint possession recovery',                       icon: 'split' },
  { id: 'D', label: 'Specific Performance',   description: 'Sale, mortgage, lease, exchange contracts',                           icon: 'file-signature' },
  { id: 'E', label: 'Special / Fixed Fee',    description: 'Adoption, trust, cancellation, partnership, landlord-tenant',         icon: 'gavel' },
  { id: 'F', label: 'Residuary',              description: 'Revenue courts and civil courts residuary suits',                     icon: 'scroll' },
  { id: 'G', label: 'Appeals & Reviews',      description: 'Appeals, review petitions, insolvency, succession appeals',           icon: 'scale' },
  { id: 'H', label: 'Probate & Succession',   description: 'Probate, letters of administration, succession certificates',         icon: 'book-open' },
  { id: 'I', label: 'Writ Petitions',         description: 'Writ petitions under Art. 226/227, habeas corpus',                    icon: 'shield' },
  { id: 'J', label: 'Petitions & Complaints', description: 'Divorce petitions, caveats, criminal complaints (Schedule II)',       icon: 'file-signature' },
] as const;

/** Section 7(2) lists the suits where revenue land is not valued at its sale price. */
export function usesLandValueRule(section: string): boolean {
  return /^Sec (24\([ab]\)|26\(a\)|27|28|29|31|35\([12]\)|36|38|39|45)$/.test(section);
}

// ── Shared input field configs ───────────────────────────────────────────────

const AMOUNT_FIELD = {
  id: 'amount',
  label: 'Amount Claimed (Rs.)',
  placeholder: 'Enter amount in rupees',
  required: true,
} as const;

const MARKET_VALUE_FIELD = {
  id: 'marketValue',
  label: 'Market Value of Property (Rs.)',
  placeholder: 'Enter market value in rupees',
  required: true,
} as const;

const SHARE_VALUE_FIELD = {
  id: 'shareValue',
  label: "Value of Plaintiff's Share (Rs.)",
  placeholder: 'Enter share value in rupees',
  required: true,
} as const;

const PLAINT_VALUE_FIELD = {
  id: 'plaintValue',
  label: 'Amount Valued in Plaint (Rs.)',
  placeholder: 'Enter value as stated in plaint',
  required: true,
} as const;

const PROPERTY_VALUE_FIELD = {
  id: 'propertyValue',
  label: 'Value of Property (Rs.)',
  placeholder: 'Enter property value in rupees',
  required: true,
} as const;

// Section 47(ii) rates: Rs 100 above 5,000 but below 10,000; Rs 200 at 10,000 and above.
// Sections 37(1), 45 and 47 all use them. Whole-rupee values: "below 10,000" is up to 9,999.
export const SEC_47_TIERS: readonly FixedFeeTier[] = [
  { min: 0,      max: 5_000,  fee: 20 },
  { min: 5_001,  max: 9_999,  fee: 100 },
  { min: 10_000, max: null,   fee: 200 },
];

// ── All suit type definitions ────────────────────────────────────────────────

export const SUIT_TYPES: readonly SuitTypeDefinition[] = [
  // ─── GROUP A: Money & Recovery ───────────────────────────────────────────
  {
    id: 'money_suit',
    group: 'A',
    label: 'Money Suit / Recovery of Debt',
    section: 'Sec 21 / Art. 1',
    feeMethod: 'ad_valorem',
    inputFields: [AMOUNT_FIELD],
    valueBasis: 'Amount claimed',
  },
  {
    id: 'mortgage_money_recovery',
    group: 'A',
    label: 'Mortgage - Money Recovery',
    section: 'Sec 32(1)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount Claimed on Mortgage (Rs.)' }],
    valueBasis: 'Amount claimed on mortgage',
  },
  {
    id: 'mortgage_co_mortgagee',
    group: 'A',
    label: 'Mortgage - Co-mortgagee Suit',
    section: 'Sec 32(4)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Entire Mortgage Amount (Rs.)' }],
    valueBasis: 'Entire mortgage amount',
  },
  {
    id: 'mortgage_sub_mortgage',
    group: 'A',
    label: 'Mortgage - Sub-mortgage',
    section: 'Sec 32(5)',
    feeMethod: 'ad_valorem',
    inputFields: [
      { ...AMOUNT_FIELD, label: 'Amount Claimed on Sub-mortgage (Rs.)' },
      {
        id: 'originalClaim',
        label: 'Entire Original Mortgage Claim (Rs.) (optional)',
        placeholder: 'Leave empty if not needed',
        helpText: 'Leave empty unless you also ask for sale of the property under the original mortgage, with the original borrower joined in the suit. If you do, the fee is charged on this amount.',
        required: false,
      },
    ],
    valueBasis: 'Amount claimed on sub-mortgage; entire original mortgage claim if the original mortgagor is joined and sale of that property is sought',
  },
  {
    id: 'mortgage_redemption',
    group: 'A',
    label: 'Mortgage - Redemption',
    section: 'Sec 32(8)',
    feeMethod: 'ad_valorem',
    comparison: 'higher',
    inputFields: [
      { id: 'amountDue', label: 'Amount Due (Rs.)', placeholder: 'Enter amount currently due', required: true },
      { id: 'principal', label: 'Principal Amount (Rs.)', placeholder: 'Enter original principal', helpText: 'Fee is on higher of: amount due OR 1/4 of principal', required: true },
    ],
    valueBasis: 'Higher of: amount due OR 1/4 of principal',
  },
  {
    id: 'mortgage_foreclosure',
    group: 'A',
    label: 'Mortgage - Foreclosure',
    section: 'Sec 32(9)',
    feeMethod: 'ad_valorem',
    comparison: 'sum',
    inputFields: [
      { id: 'principal', label: 'Principal Amount (Rs.)', placeholder: 'Enter principal', required: true },
      { id: 'interest', label: 'Interest Amount (Rs.)', placeholder: 'Enter interest', required: true },
    ],
    valueBasis: 'Principal + Interest',
  },
  {
    id: 'accounts',
    group: 'A',
    label: 'Suit for Accounts',
    section: 'Sec 33',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount Sued For (as estimated in plaint) (Rs.)' }],
    valueBasis: 'Amount sued for as estimated in plaint',
  },
  {
    id: 'mesne_profits',
    group: 'A',
    label: 'Mesne Profits',
    section: 'Sec 42',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount Estimated in Plaint (Rs.)' }],
    valueBasis: 'Amount estimated in plaint',
  },

  // ─── GROUP B: Property & Possession ──────────────────────────────────────
  {
    id: 'declaration_with_possession',
    group: 'B',
    label: 'Declaration + Possession',
    section: 'Sec 24(a)',
    feeMethod: 'ad_valorem',
    minimumValue: 1_000,
    inputFields: [MARKET_VALUE_FIELD],
    valueBasis: 'Market value of property (min Rs. 1,000)',
  },
  {
    id: 'declaration_with_injunction_immovable',
    group: 'B',
    label: 'Declaration + Consequential Injunction (Immovable)',
    section: 'Sec 24(b)',
    feeMethod: 'ad_valorem_fraction',
    fraction: 0.5,
    minimumValue: 1_000,
    inputFields: [MARKET_VALUE_FIELD],
    valueBasis: '1/2 of market value (min Rs. 1,000)',
  },
  {
    id: 'declaration_other',
    group: 'B',
    label: 'Declaration (Other Cases)',
    section: 'Sec 24(d)',
    feeMethod: 'ad_valorem',
    minimumValue: 1_000,
    inputFields: [PLAINT_VALUE_FIELD],
    valueBasis: 'Amount valued in plaint (min Rs. 1,000)',
  },
  {
    id: 'injunction_title_denied',
    group: 'B',
    label: 'Injunction (Title Denied, Immovable)',
    section: 'Sec 26(a)',
    feeMethod: 'ad_valorem_fraction',
    fraction: 0.5,
    minimumValue: 1_000,
    inputFields: [MARKET_VALUE_FIELD],
    valueBasis: '1/2 of market value (min Rs. 1,000)',
  },
  {
    id: 'injunction_other',
    group: 'B',
    label: 'Injunction (Other Cases)',
    section: 'Sec 26(c)',
    feeMethod: 'ad_valorem',
    minimumValue: 1_000,
    inputFields: [PLAINT_VALUE_FIELD],
    valueBasis: 'Amount valued in plaint (min Rs. 1,000)',
  },
  {
    id: 'possession_specific_relief',
    group: 'B',
    label: 'Possession (Specific Relief Act)',
    section: 'Sec 28',
    feeMethod: 'ad_valorem_fraction',
    fraction: 0.5,
    minimumValue: 1_000,
    inputFields: [MARKET_VALUE_FIELD],
    valueBasis: '1/2 of market value (min Rs. 1,000)',
  },
  {
    id: 'possession_other',
    group: 'B',
    label: 'Possession (Other)',
    section: 'Sec 29',
    feeMethod: 'ad_valorem',
    minimumValue: 1_000,
    inputFields: [MARKET_VALUE_FIELD],
    valueBasis: 'Market value (min Rs. 1,000)',
  },
  {
    id: 'pre_emption',
    group: 'B',
    label: 'Pre-emption',
    section: 'Sec 31',
    feeMethod: 'ad_valorem',
    comparison: 'lower',
    inputFields: [
      { id: 'saleConsideration', label: 'Sale Consideration (Rs.)', placeholder: 'Enter sale consideration', required: true },
      MARKET_VALUE_FIELD,
    ],
    valueBasis: 'Lower of: sale consideration OR market value',
  },
  {
    id: 'easements',
    group: 'B',
    label: 'Easements',
    section: 'Sec 30',
    feeMethod: 'ad_valorem',
    minimumValue: 1_000,
    inputFields: [{ ...PLAINT_VALUE_FIELD, helpText: 'If you also claim compensation, section 30 charges a further fee on that amount.' }],
    valueBasis: 'Amount valued in plaint (min Rs. 1,000)',
  },

  // ─── GROUP C: Partition ──────────────────────────────────────────────────
  {
    id: 'partition_title_denied',
    group: 'C',
    label: 'Partition (Title Denied / Excluded from Possession)',
    section: 'Sec 35(1)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...SHARE_VALUE_FIELD, label: "Market Value of Plaintiff's Share (Rs.)" }],
    valueBasis: "Market value of plaintiff's share",
  },
  {
    id: 'partition_joint_possession',
    group: 'C',
    label: 'Partition (Joint Possession)',
    section: 'Sec 35(2)',
    feeMethod: 'fixed_tiered',
    fixedTiers: [
      { min: 0,      max: 3_000,  fee: 15 },
      { min: 3_001,  max: 5_000,  fee: 30 },
      { min: 5_001,  max: 9_999,  fee: 100 },
      { min: 10_000, max: null,   fee: 200 },
    ],
    inputFields: [SHARE_VALUE_FIELD],
    valueBasis: "Value of plaintiff's share (fixed fee table)",
  },
  {
    id: 'joint_possession_recovery',
    group: 'C',
    label: 'Joint Possession Recovery',
    section: 'Sec 36',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...SHARE_VALUE_FIELD, label: "Market Value of Plaintiff's Share (Rs.)" }],
    valueBasis: "Market value of plaintiff's share",
  },

  // ─── GROUP D: Specific Performance ───────────────────────────────────────
  {
    id: 'specific_perf_sale',
    group: 'D',
    label: 'Specific Performance - Sale',
    section: 'Sec 40(a)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount of Consideration (Rs.)' }],
    valueBasis: 'Amount of consideration',
  },
  {
    id: 'specific_perf_mortgage',
    group: 'D',
    label: 'Specific Performance - Mortgage',
    section: 'Sec 40(b)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount to be Secured by Mortgage (Rs.)' }],
    valueBasis: 'Amount to be secured by mortgage',
  },
  {
    id: 'specific_perf_lease',
    group: 'D',
    label: 'Specific Performance - Lease',
    section: 'Sec 40(c)',
    feeMethod: 'ad_valorem',
    comparison: 'sum',
    inputFields: [
      { id: 'finePremium', label: 'Fine / Premium (Rs.)', placeholder: 'Enter fine or premium amount', required: true },
      { id: 'avgAnnualRent', label: 'Average Annual Rent (Rs.)', placeholder: 'Enter average annual rent', required: true },
    ],
    valueBasis: 'Fine/premium + average annual rent',
  },
  {
    id: 'specific_perf_exchange',
    group: 'D',
    label: 'Specific Performance - Exchange',
    section: 'Sec 40(d)',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Consideration / Market Value of Property Sought (Rs.)' }],
    valueBasis: 'Consideration or market value of property sought',
  },
  {
    id: 'specific_perf_other',
    group: 'D',
    label: 'Specific Performance - Other',
    section: 'Sec 40(e)',
    feeMethod: 'ad_valorem',
    noValueFallback: true,
    inputFields: [
      {
        id: 'marketValue',
        label: 'Market Value of What Is Promised in Return (Rs.) (optional)',
        placeholder: 'Leave empty if it cannot be valued in money',
        helpText: 'The consideration is what one side promised in return, such as money, property or work. If it has a money value, enter it. If it cannot be valued in money, for example a promise to do something or to give up a right, leave this empty. The fee is then a fixed amount, based on the next box.',
        required: false,
      },
      {
        id: 'subjectValue',
        label: 'Value of the Thing the Suit Is About (Rs.) (optional)',
        placeholder: 'Only if the box above is empty',
        helpText: 'Fill this only when the box above is empty. The fixed fee (Rs. 20, Rs. 100 or Rs. 200) depends on this value.',
        required: false,
      },
    ],
    valueBasis: 'Market value of consideration; if it has no market value, the fixed rates of s.47',
  },

  // ─── GROUP E: Special / Fixed Fee ────────────────────────────────────────
  {
    id: 'adoption',
    group: 'E',
    label: 'Adoption',
    section: 'Sec 25',
    feeMethod: 'fixed_tiered',
    fixedTiers: [
      { min: 0,      max: 5_000,  fee: 25 },
      { min: 5_001,  max: 15_000, fee: 100 },
      { min: 15_001, max: null,    fee: 250 },
    ],
    inputFields: [
      {
        ...PROPERTY_VALUE_FIELD,
        helpText:
          'Rs. 25 (up to Rs. 5,000) under Sec. 25(a) applies only in a Civil Judge (formerly Junior Division) court. In a Senior Civil Judge court, Bengaluru City Civil Court or Family Court, Sec. 25(b) charges Rs. 100 up to Rs. 15,000 and Rs. 250 above Rs. 15,000.',
      },
    ],
    valueBasis:
      'Market value of affected property: Rs. 25 up to Rs. 5,000 in Civil Judge (Junior Division) only (Sec. 25(a)); Rs. 100 up to Rs. 15,000 and Rs. 250 above Rs. 15,000 in Senior Civil Judge, Bengaluru City Civil Court or Family Court (Sec. 25(b))',
  },
  {
    id: 'trust_property',
    group: 'E',
    label: 'Trust Property',
    section: 'Sec 27',
    feeMethod: 'ad_valorem_fraction',
    fraction: 0.2,
    feeCap: 200,
    inputFields: [{ ...MARKET_VALUE_FIELD, helpText: 'If the property has no market value, section 27 charges the fee on Rs. 1,000, which is Rs. 25.' }],
    valueBasis: 'Ad valorem on 1/5 of market value (max Rs. 200)',
  },
  {
    id: 'set_aside_attachment',
    group: 'E',
    label: 'Set Aside Attachment',
    section: 'Sec 39',
    feeMethod: 'ad_valorem',
    inputFields: [
      MARKET_VALUE_FIELD,
      { id: 'attachmentAmount', label: 'Attachment Amount (Rs.)', placeholder: 'Enter attachment amount', required: true },
    ],
    valueBasis: 'Ad valorem on 1/4 of market value OR attachment amount (lower)',
  },
  {
    id: 'cancellation',
    group: 'E',
    label: 'Cancellation of Decree/Document',
    section: 'Sec 38',
    feeMethod: 'ad_valorem',
    inputFields: [
      {
        ...AMOUNT_FIELD,
        label: 'Value of Subject Matter (Rs.)',
        helpText: 'For a deed of sale or transfer, enter the value/consideration stated in the document, not current market value (Satheedevi v. Prasanna, decided on the matching Kerala section). If you ask to cancel a decree and also for possession, the fee is worked as for a possession suit. If the liability cannot be split and you claim only your own property or share, section 38(2) takes the lower of its value and the decree amount.',
      },
    ],
    valueBasis: 'Value of subject matter (for a deed, the value stated in the document)',
  },
  {
    id: 'revenue_register',
    group: 'E',
    label: 'Revenue Register Entry',
    section: 'Sec 43',
    feeMethod: 'fixed',
    fixedAmount: 50,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 50',
  },
  {
    id: 'public_matter',
    group: 'E',
    label: 'Public Matter (Religious Endowment, CPC 91-92)',
    section: 'Sec 44',
    feeMethod: 'fixed',
    fixedAmount: 50,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 50',
  },
  {
    id: 'dissolution_partnership',
    group: 'E',
    label: 'Dissolution of Partnership',
    section: 'Sec 34',
    feeMethod: 'ad_valorem',
    inputFields: [{ ...AMOUNT_FIELD, label: "Plaintiff's Share Value (Rs.)" }],
    valueBasis: "Ad valorem on plaintiff's share value",
  },
  {
    id: 'landlord_tenant',
    group: 'E',
    label: 'Landlord-Tenant Disputes',
    section: 'Sec 41',
    feeMethod: 'ad_valorem',
    comparison: 'sum',
    inputFields: [
      { ...AMOUNT_FIELD, label: 'Annual Rent (Rs.)', helpText: 'Rent payable for the year before the plaint is presented' },
      {
        id: 'premium',
        label: 'Premium paid, if any (only for a suit to evict the tenant)',
        placeholder: 'Leave empty if there is none',
        helpText: 'Include non-refundable lease premium (salami/pagdi) only. A refundable security deposit is not lease premium.',
        required: false,
      },
    ],
    valueBasis: 'One year\'s rent; in a suit to recover property from a tenant, premium (if any) plus one year\'s rent',
  },
  {
    id: 'administration',
    group: 'E',
    label: 'Administration Suit',
    section: 'Sec 37',
    feeMethod: 'fixed_tiered',
    fixedTiers: SEC_47_TIERS,
    inputFields: [{ ...AMOUNT_FIELD, label: 'Value of Estate (Rs.)', helpText: 'This is the fee on the plaint. Under section 37, more is due before a share is paid or decreed to a party, if the fee on that share is higher.' }],
    valueBasis: 'Sec 47 rates based on estate value',
  },
  {
    id: 'interpleader',
    group: 'E',
    label: 'Interpleader Suit',
    section: 'Sec 45',
    feeMethod: 'fixed_tiered',
    fixedTiers: SEC_47_TIERS,
    inputFields: [{ ...AMOUNT_FIELD, label: 'Amount in Dispute (Rs.)', helpText: 'This is the fee on the plaint. Once issues are framed between the claimants, section 45(2) charges the Schedule I, Article 1 fee on this amount, less what was paid.' }],
    valueBasis: 'Sec 47 rates based on dispute value',
  },

  // ─── GROUP F: Residuary ──────────────────────────────────────────────────
  {
    id: 'residuary_revenue',
    group: 'F',
    label: 'Residuary Suit (Revenue Court)',
    section: 'Sec 47',
    feeMethod: 'fixed',
    fixedAmount: 50,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 50',
  },
  {
    id: 'residuary_civil',
    group: 'F',
    label: 'Residuary Suit (Civil Court)',
    section: 'Sec 47',
    feeMethod: 'fixed_tiered',
    fixedTiers: SEC_47_TIERS,
    inputFields: [{ ...AMOUNT_FIELD, label: 'Value of Subject Matter (Rs.)' }],
    valueBasis: 'Sec 47 rates based on subject matter value',
  },

  // ─── GROUP G: Appeals & Reviews ──────────────────────────────────────────
  {
    id: 'appeal_general',
    group: 'G',
    label: 'Memorandum of Appeal (General)',
    section: 'Sec 49 / Art. 1',
    feeMethod: 'ad_valorem',
    inputFields: [
      {
        id: 'amount',
        label: 'Value of Subject Matter in Appeal (Rs.)',
        placeholder: 'Enter chargeable value in appeal (or leave empty and enter plaint fee below)',
        helpText: 'Use this when the court of first instance charged ad valorem fee under Schedule I, Article 1 on this value.',
        required: false,
      },
      {
        id: 'plaintFee',
        label: 'Or Fee Payable in Court of First Instance (Rs.) (optional)',
        placeholder: 'Use when underlying suit paid a fixed or special fee',
        helpText: 'Under Sec. 49, an appeal pays the fee that would be payable in the court of first instance on the subject matter of the appeal (for example, when the suit below paid a fixed fee).',
        required: false,
      },
    ],
    valueBasis: 'Same fee as would be payable in the court of first instance',
  },
  {
    id: 'appeal_compensation',
    group: 'G',
    label: 'Appeal on Compensation (Land Acquisition etc.)',
    section: 'Sec 48',
    feeMethod: 'difference_ad_valorem',
    inputFields: [
      {
        id: 'awardedAmount',
        label: 'Amount Awarded (Rs.)',
        placeholder: 'Enter amount awarded (0 if claim was rejected)',
        helpText: 'Include statutory solatium awarded (Sec. 48 Explanation). Enter 0 if nothing was awarded.',
        required: true,
      },
      {
        id: 'claimedAmount',
        label: 'Amount Claimed (Rs.)',
        placeholder: 'Enter total amount claimed in appeal',
        helpText: 'The amount the appellant says is right. It can be lower than the award if the appeal is to reduce it. Include statutory solatium (Sec. 48 Explanation).',
        required: true,
      },
    ],
    valueBasis: 'Ad valorem on difference between awarded and claimed amounts (including statutory solatium)',
  },
  {
    id: 'review_within_90d',
    group: 'G',
    label: 'Review Application (Before 90th Day)',
    section: 'Art. 5',
    feeMethod: 'fraction_of_fee',
    fraction: 0.5,
    inputFields: [
      {
        id: 'amount',
        label: 'Original Suit / Appeal Value (Rs.)',
        placeholder: 'Enter value on which Schedule I Art. 1 fee was calculated',
        helpText: 'Applies on days 1 to 89 from the decree (before the 90th day). Leave empty if entering the exact plaint or appeal fee below.',
        required: false,
      },
      {
        id: 'plaintFee',
        label: 'Or Fee Payable on Plaint / Appeal (Rs.) (optional)',
        placeholder: 'Use when underlying plaint or appeal paid a fixed or fractional fee',
        helpText: 'Art. 5 charges one-half of the fee leviable on the plaint or memorandum of appeal.',
        required: false,
      },
    ],
    valueBasis: 'Half the fee leviable on the plaint or memorandum of appeal (before 90th day)',
  },
  {
    id: 'review_after_90d',
    group: 'G',
    label: 'Review Application (On or After 90th Day)',
    section: 'Art. 5A',
    feeMethod: 'ad_valorem',
    inputFields: [
      {
        id: 'amount',
        label: 'Original Suit / Appeal Value (Rs.)',
        placeholder: 'Enter value on which Schedule I Art. 1 fee was calculated',
        helpText: 'Applies from the 90th day onwards from the decree. Leave empty if entering the exact plaint or appeal fee below.',
        required: false,
      },
      {
        id: 'plaintFee',
        label: 'Or Fee Payable on Plaint / Appeal (Rs.) (optional)',
        placeholder: 'Use when underlying plaint or appeal paid a fixed or fractional fee',
        helpText: 'Art. 5A charges the full fee leviable on the plaint or memorandum of appeal.',
        required: false,
      },
    ],
    valueBasis: 'Full fee leviable on the plaint or memorandum of appeal (on or after 90th day)',
  },
  {
    id: 'kat_review',
    group: 'G',
    label: 'Review of KAT Order',
    section: 'Art. 5AA',
    feeMethod: 'fixed',
    fixedAmount: 20,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 20',
  },
  {
    id: 'insolvency_petition',
    group: 'G',
    label: 'Insolvency Compensation Claim (s.26 PIA / s.95 CPC)',
    section: 'Art. 2(a)',
    feeMethod: 'fraction_of_fee',
    fraction: 0.5,
    inputFields: [{ ...AMOUNT_FIELD, label: 'Compensation Claimed (Rs.)' }],
    valueBasis: 'Half of Art. 1 scale on the compensation claimed',
  },
  {
    id: 'succession_appeal',
    group: 'G',
    label: 'Indian Succession Act Appeal',
    section: 'Art. 4',
    feeMethod: 'fraction_of_fee',
    fraction: 0.5,
    inputFields: [{ ...AMOUNT_FIELD, label: 'Value of Subject Matter (Rs.)' }],
    valueBasis: 'Half of Art. 1 scale',
  },

  // ─── GROUP H: Probate & Succession ───────────────────────────────────────
  {
    id: 'probate_standard',
    group: 'H',
    label: 'Probate / Letters of Administration',
    section: 'Art. 6',
    feeMethod: 'probate',
    inputFields: [{ ...AMOUNT_FIELD, label: 'Value of Estate (Rs.)', helpText: 'Take off debts, funeral expenses and mortgages on the estate first (section 53(2)). Property held only in trust is not counted.' }],
    valueBasis: 'Nil to Rs. 1,000; 3% on Rs. 1,000 to 3 lakh; plus 5% on the part above 3 lakh or Rs. 30,000, whichever is less',
  },
  {
    id: 'probate_extended_cert',
    group: 'H',
    label: 'Succession Certificate (Part X)',
    section: 'Art. 7',
    feeMethod: 'probate',
    isExtendedProbate: true,
    inputFields: [
      { id: 'debtsInCertificate', label: 'Debts and Securities in the Certificate (Rs.)', placeholder: 'Amount specified in the certificate (s.374)', required: true },
      { id: 'debtsAddedByExtension', label: 'Debts and Securities Added by Extension (Rs.) (optional)', placeholder: 'Amount added under s.376, if any', required: false },
    ],
    valueBasis: 'Art. 6 probate fee on the debts and securities in the certificate, and 1.5 times that fee on those added by extension',
  },

  // ─── GROUP I: Writ Petitions ─────────────────────────────────────────────
  {
    id: 'writ_petition',
    group: 'I',
    label: 'Writ Petition (Art. 226/227)',
    section: 'Sch II Art. 11(s)',
    feeMethod: 'fixed',
    fixedAmount: 100,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 100',
  },
  {
    id: 'habeas_corpus',
    group: 'I',
    label: 'Habeas Corpus',
    section: 'Sec 69(xii)',
    feeMethod: 'exempt',
    inputFields: [],
    valueBasis: 'No fee on a petition by the person in custody. If someone else files it, confirm the fee with the High Court registry.',
  },
  // ─── GROUP J: Petitions, caveats and complaints (Schedule II) ────────────
  {
    id: 'matrimonial_petition',
    group: 'J',
    label: 'Divorce / Matrimonial Petition',
    section: 'Sch II Art. 1',
    feeMethod: 'fixed_plus_ad_valorem',
    fixedAmount: 100,
    inputFields: [
      {
        id: 'damages',
        label: 'Damages Claimed (Rs.) (optional)',
        placeholder: 'Leave empty if no damages are claimed',
        helpText: 'Fill this only if the petition has a specific claim for damages. A separate fee on the damages is added to the fixed fee.',
        required: false,
      },
    ],
    valueBasis: 'Fixed Rs. 100; plus the Sch I Art. 1 fee on any damages claimed',
  },
  {
    id: 'caveat_succession',
    group: 'J',
    label: 'Caveat under the Indian Succession Act',
    section: 'Sch II Art. 18(1)',
    feeMethod: 'fixed_tiered',
    fixedTiers: [
      { min: 0,     max: 2_000, fee: 6.25 },
      { min: 2_001, max: null,  fee: 12.5 },
    ],
    tierValueLabel: 'Value of the property',
    inputFields: [PROPERTY_VALUE_FIELD],
    valueBasis: 'Value of the property (fixed fee table)',
  },
  {
    id: 'caveat_high_court',
    group: 'J',
    label: 'Other Caveat - High Court or Karnataka Administrative Tribunal',
    section: 'Sch II Art. 18(2)',
    feeMethod: 'fixed',
    fixedAmount: 10,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 10',
  },
  {
    id: 'caveat_other_court',
    group: 'J',
    label: 'Other Caveat - Any Other Court',
    section: 'Sch II Art. 18(2)',
    feeMethod: 'fixed',
    fixedAmount: 5,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 5',
  },
  {
    id: 'criminal_complaint',
    group: 'J',
    label: 'Criminal Complaint (e.g. Cheque Bounce, s.138 NI Act)',
    section: 'Sch II Art. 11(d)',
    feeMethod: 'fixed',
    fixedAmount: 1,
    inputFields: [],
    valueBasis: 'Fixed fee - Rs. 1 (our reading of Art. 11(d); confirm with the court office)',
  },
] as const;

/**
 * Get all suit types for a given group
 */
export function getSuitTypesByGroup(group: string): readonly SuitTypeDefinition[] {
  return SUIT_TYPES.filter((st) => st.group === group);
}

/**
 * Get a single suit type definition by ID
 */
export function getSuitTypeById(id: string): SuitTypeDefinition | undefined {
  return SUIT_TYPES.find((st) => st.id === id);
}
