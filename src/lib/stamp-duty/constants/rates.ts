import type { PlaceType } from '@/types/stamp-duty';

// Source: Karnataka Stamp Act, 1957, DPAL consolidated up to Act 30 of 2025.

// ── Flat conveyance rate, Art. 20(1) ─────────────────────────────────────────
// Flat 5% of market value ("five percent of the value", straight percentage; we round the duty up to the next rupee;
// only articles specifying "for every one hundred rupees or part thereof" round value up to Rs 100 blocks).
// Many other articles say "same duty as a conveyance".
export const CONVEYANCE_RATE_PAISE_PER_HUNDRED = 500;

// ── First sale of a flat or apartment, Art. 20(2A) ───────────────────────────
// The rate applies to the whole value, not to slices.
export const FIRST_SALE_FLAT_BANDS: readonly { readonly upTo: number; readonly ratePaisePerHundred: number }[] = [
  { upTo: 20_00_000, ratePaisePerHundred: 200 },
  { upTo: 45_00_000, ratePaisePerHundred: 300 },
];

// ── Additional duty ("cess"), section 3B(1) ──────────────────────────────────
// 10% of the duty, in urban and rural areas alike.
export const CESS_PERCENT = 10;

// ── Surcharge ────────────────────────────────────────────────────────────────
// Greater Bengaluru Governance Act s.170, Municipal Corporations Act s.140, Municipalities Act s.99(1): 2%.
// Panchayat Raj Act s.205(1): 3% in a taluk panchayat area.
export const SURCHARGE_PERCENT: Record<PlaceType, number> = {
  city: 2,
  town: 2,
  village: 3,
};

// ── Place labels ─────────────────────────────────────────────────────────────

export const PLACE_LABELS: Record<PlaceType, string> = {
  city: 'Greater Bengaluru or a city corporation',
  town: 'City or town municipal council, or town panchayat',
  village: 'Village or gram panchayat',
};

// ── Family fixed duty, Art. 28(b), 45(b), 48A(ii) ────────────────────────────
export const FAMILY_DUTY = { highest: 5_000, middle: 3_000, other: 1_000 } as const;

// ── Registration fee ─────────────────────────────────────────────────────────
// Notification RD/46/MNMU/2025 dated 29-08-2025: 2 rupees for every 1,000 rupees or part thereof
// (was 1 rupee), in force from 31 August 2025.
export const REGISTRATION_FEE_RUPEES_PER_THOUSAND = 20;
export const REGISTRATION_FEE_EFFECTIVE_DATE = '2025-08-31';
export const REGISTRATION_FEE_UNCONFIRMED_NOTE =
  'We could not confirm the current official registration fee for this document. Ask the sub‑registrar before you register.';
