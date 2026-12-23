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
 * Haryana Act 16 of 2009, table of ad valorem fees, read from the signed Act copy.
 * The row at Rs 30,00,000 starts at 1,38,000 in the Act as printed; the row before it ends
 * at 1,38,800. India Code prints Rs 500 for the step above Rs 75,00,000; the signed Act says Rs 5,000.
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

/**
 * Punjab table for recovery suits, Punjab Act 1 of 2010, as printed in district court charts.
 * Row 7 ends at 75,000: the charts print 70,000, but only 75,000 gives the printed maximum of 3,975.
 */
export const PUNJAB_SCALE: Scale = {
  label: 'Recovery suit fee table',
  bands: [
    { kind: 'pct', from: 0, upTo: 10000, base: 0, pct: 2.5 },
    { kind: 'pct', from: 10000, upTo: 20000, base: 250, pct: 3.5 },
    { kind: 'pct', from: 20000, upTo: 30000, base: 600, pct: 4.5 },
    { kind: 'pct', from: 30000, upTo: 40000, base: 1050, pct: 5.5 },
    { kind: 'pct', from: 40000, upTo: 50000, base: 1600, pct: 6.5 },
    { kind: 'pct', from: 50000, upTo: 60000, base: 2250, pct: 7.5 },
    { kind: 'pct', from: 60000, upTo: 75000, base: 3000, pct: 6.5 },
    { kind: 'pct', from: 75000, upTo: 1_00_000, base: 3975, pct: 5.5 },
    { kind: 'pct', from: 1_00_000, upTo: 2_00_000, base: 5350, pct: 3.5 },
    { kind: 'pct', from: 2_00_000, upTo: 3_00_000, base: 8850, pct: 2.25 },
    { kind: 'pct', from: 3_00_000, upTo: 4_00_000, base: 11100, pct: 2.25 },
    { kind: 'pct', from: 4_00_000, upTo: null, base: 13350, pct: 2.25 },
  ],
};

/** Maharashtra Court-fees Act 1959, Schedule I, Article 1 (Mah. 18 of 2002). */
export const MAHARASHTRA_SCALE: Scale = {
  label: 'Schedule I, Article 1 fee',
  maxFee: 3_00_000,
  bands: [
    { kind: 'step', from: 0, upTo: 1000, base: 200, step: 100, per: 0 },
    { kind: 'step', from: 1000, upTo: 5000, base: 200, step: 100, per: 12 },
    { kind: 'step', from: 5000, upTo: 10000, base: 680, step: 100, per: 15 },
    { kind: 'step', from: 10000, upTo: 20000, base: 1430, step: 500, per: 75 },
    { kind: 'step', from: 20000, upTo: 30000, base: 2930, step: 1000, per: 100 },
    { kind: 'step', from: 30000, upTo: 50000, base: 3930, step: 2000, per: 100 },
    { kind: 'step', from: 50000, upTo: 1_00_000, base: 4930, step: 5000, per: 150 },
    { kind: 'step', from: 1_00_000, upTo: 11_00_000, base: 6430, step: 10000, per: 200 },
    { kind: 'step', from: 11_00_000, upTo: null, base: 26430, step: 1_00_000, per: 1200 },
  ],
};

/** Maharashtra Schedule I, Article 10: probate and letters of administration. */
export const MAHARASHTRA_PROBATE_SCALE: Scale = {
  label: 'Schedule I, Article 10 fee',
  maxFee: 75000,
  bands: [
    { kind: 'pct', from: 0, upTo: 1000, base: 0, pct: 0 },
    { kind: 'pct', from: 0, overFrom: 1000, upTo: 50000, base: 0, pct: 2 },
    { kind: 'pct', from: 50000, upTo: 2_00_000, base: 1000, pct: 4 },
    { kind: 'pct', from: 2_00_000, upTo: 3_00_000, base: 7000, pct: 6 },
    { kind: 'pct', from: 3_00_000, upTo: null, base: 13000, pct: 7.5 },
  ],
};

/** Maharashtra Schedule I, Article 18: cheque bounce complaint, on the cheque amount. */
export const MAHARASHTRA_CHEQUE_SCALE: Scale = {
  label: 'Schedule I, Article 18 fee',
  maxFee: 1_50_000,
  bands: [
    { kind: 'step', from: 0, upTo: 10000, base: 200, step: 10000, per: 0 },
    { kind: 'step', from: 0, overFrom: 10000, upTo: null, base: 0, step: 10000, per: 200 },
  ],
};

/**
 * Rajasthan Act 4 of 2007, Schedule I, Article 1: sixteen clauses.
 * Clause (xiii) prints its upper limit as 50,00,000. The base of clause (xiv) shows it is 1,50,00,000.
 */
export const RAJASTHAN_SCALE: Scale = {
  label: 'Schedule I, Article 1 fee',
  bands: [
    { kind: 'pct', from: 0, upTo: 15000, base: 0, pct: 2.5 },
    { kind: 'pct', from: 15000, upTo: 75000, base: 375, pct: 7.5 },
    { kind: 'pct', from: 75000, upTo: 2_50_000, base: 4875, pct: 7 },
    { kind: 'pct', from: 2_50_000, upTo: 5_00_000, base: 17125, pct: 6.5 },
    { kind: 'pct', from: 5_00_000, upTo: 7_50_000, base: 33375, pct: 6 },
    { kind: 'pct', from: 7_50_000, upTo: 10_00_000, base: 48375, pct: 5.5 },
    { kind: 'pct', from: 10_00_000, upTo: 15_00_000, base: 62125, pct: 5 },
    { kind: 'pct', from: 15_00_000, upTo: 20_00_000, base: 87125, pct: 4.5 },
    { kind: 'pct', from: 20_00_000, upTo: 25_00_000, base: 109625, pct: 4 },
    { kind: 'pct', from: 25_00_000, upTo: 30_00_000, base: 129625, pct: 3.5 },
    { kind: 'pct', from: 30_00_000, upTo: 40_00_000, base: 147125, pct: 3 },
    { kind: 'pct', from: 40_00_000, upTo: 1_00_00_000, base: 177125, pct: 2.5 },
    { kind: 'pct', from: 1_00_00_000, upTo: 1_50_00_000, base: 327125, pct: 2 },
    { kind: 'pct', from: 1_50_00_000, upTo: 2_00_00_000, base: 427125, pct: 1.5 },
    { kind: 'pct', from: 2_00_00_000, upTo: 3_00_00_000, base: 502125, pct: 1 },
    { kind: 'pct', from: 3_00_00_000, upTo: null, base: 602125, pct: 0.5 },
  ],
};
