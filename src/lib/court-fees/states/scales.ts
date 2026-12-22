import type { Scale } from '../types';

/**
 * Old Punjab table. Used in Delhi and Chandigarh.
 * Checked row by row against the Punjab and Haryana High Court chart:
 * 279 of 280 rows match, and the one difference is a misprint in that chart.
 */
export const PUNJAB_OLD_SCALE: Scale = {
  label: 'Schedule I, Article 1 fee',
  bands: [
    { kind: 'step', from: 0, upTo: 100, base: 0, step: 5, per: 0.5 },
    { kind: 'step', from: 100, upTo: 500, base: 10, step: 10, per: 1 },
    { kind: 'step', from: 0, overFrom: 500, upTo: 1000, base: 0, step: 10, per: 1.5 },
    { kind: 'step', from: 1000, upTo: 5000, base: 150, step: 100, per: 12.2 },
    { kind: 'step', from: 5000, upTo: 10000, base: 638, step: 250, per: 24.4 },
    { kind: 'step', from: 10000, upTo: 20000, base: 1126, step: 500, per: 36.5 },
    { kind: 'step', from: 20000, upTo: 30000, base: 1856, step: 1000, per: 48.8 },
    { kind: 'step', from: 30000, upTo: 50000, base: 2344, step: 2000, per: 48.8 },
    { kind: 'step', from: 50000, upTo: null, base: 2832, step: 5000, per: 48.8 },
  ],
};

/**
 * Plaint scale of the Andhra Pradesh Court-fees and Suits Valuation Act 1956,
 * Schedule I, Article 1(c). Identical in Andhra Pradesh and Telangana.
 */
export const AP_TS_SCALE: Scale = {
  label: 'Schedule I, Article 1(c) fee',
  bands: [
    { kind: 'step', from: 0, upTo: 100, base: 0, step: 5, per: 0.6 },
    { kind: 'step', from: 100, upTo: 1000, base: 12, step: 10, per: 1.1 },
    { kind: 'step', from: 1000, upTo: 10000, base: 111, step: 100, per: 7.5 },
    { kind: 'step', from: 10000, upTo: 20000, base: 786, step: 500, per: 30 },
    { kind: 'step', from: 20000, upTo: 30000, base: 1386, step: 1000, per: 40 },
    { kind: 'step', from: 30000, upTo: 50000, base: 1786, step: 2000, per: 60 },
    { kind: 'step', from: 50000, upTo: 100000, base: 2386, step: 4000, per: 80 },
    { kind: 'step', from: 100000, upTo: null, base: 3426, step: 10000, per: 100 },
  ],
};

/** Tamil Nadu Act 6 of 2017: a flat 3% with no slabs. */
export const TN_SCALE: Scale = {
  label: 'Schedule I, Article 1 fee',
  bands: [{ kind: 'pct', from: 0, upTo: null, base: 0, pct: 3 }],
};

/** Kerala Schedule I, Article 1. Unchanged by the 2025 Finance Act. */
export const KERALA_SCALE: Scale = {
  label: 'Schedule I, Article 1 fee',
  bands: [
    { kind: 'step', from: 0, upTo: 100, base: 4, step: 100, per: 0 },
    { kind: 'step', from: 100, upTo: 15000, base: 4, step: 100, per: 4 },
    { kind: 'step', from: 15000, upTo: 50000, base: 600, step: 100, per: 8 },
    { kind: 'step', from: 50000, upTo: 10_00_000, base: 3400, step: 100, per: 10 },
    { kind: 'step', from: 10_00_000, upTo: 1_00_00_000, base: 98400, step: 100, per: 8 },
    { kind: 'step', from: 1_00_00_000, upTo: null, base: 818400, step: 100, per: 1 },
  ],
};

/**
 * Haryana Act 16 of 2009, table of ad valorem fees.
 * The row at Rs 30,00,000 starts at 1,38,000 in the Act as printed; the row before it ends
 * at 1,38,800. The band above Rs 75,00,000 is NOT confirmed: the English text says Rs 25 per Rs 500,
 * and no source was found for the Rs 5,000 used here. Do not publish Haryana until the Gazette is read.
 */
export const HARYANA_SCALE: Scale = {
  label: 'Schedule I ad valorem fee',
  bands: [
    { kind: 'pct', from: 0, upTo: 15000, base: 0, pct: 2.5 },
    { kind: 'pct', from: 15000, upTo: 27000, base: 375, pct: 3.5 },
    { kind: 'pct', from: 27000, upTo: 39000, base: 795, pct: 4.5 },
    { kind: 'pct', from: 39000, upTo: 51000, base: 1335, pct: 5.5 },
    { kind: 'pct', from: 51000, upTo: 63000, base: 1995, pct: 6.5 },
    { kind: 'pct', from: 63000, upTo: 75000, base: 2775, pct: 7.5 },
    { kind: 'pct', from: 75000, upTo: 5_00_000, base: 3675, pct: 6.5 },
    { kind: 'pct', from: 5_00_000, upTo: 10_00_000, base: 31300, pct: 5.5 },
    { kind: 'pct', from: 10_00_000, upTo: 20_00_000, base: 58800, pct: 4.5 },
    { kind: 'pct', from: 20_00_000, upTo: 30_00_000, base: 103800, pct: 3.5 },
    { kind: 'pct', from: 30_00_000, upTo: 45_00_000, base: 138000, pct: 2.5 },
    { kind: 'pct', from: 45_00_000, upTo: 60_00_000, base: 176300, pct: 1.5 },
    { kind: 'pct', from: 60_00_000, upTo: 75_00_000, base: 198800, pct: 0.5 },
    { kind: 'step', from: 75_00_000, upTo: null, base: 206300, step: 5000, per: 25 },
  ],
};
