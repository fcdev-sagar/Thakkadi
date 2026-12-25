import assert from 'node:assert/strict';
import test from 'node:test';
import { feeSummary, getFiling, scaleFeePaise } from '../../src/lib/court-fees/engine';
import { HARYANA, KERALA, MAHARASHTRA, PUNJAB, RAJASTHAN } from '../../src/lib/court-fees/states';
import type { StateCourtFees } from '../../src/lib/court-fees/types';
import { paise, rupees } from './helpers';

function check(state: StateCourtFees, filingId: string, rows: readonly (readonly [number, number])[]): void {
  for (const [value, fee] of rows) {
    assert.equal(paise(state, filingId, { value }), rupees(fee), `${state.slug}/${filingId} at ${value}`);
  }
}

test('Kerala: values printed in the check report', () => {
  check(KERALA, 'plaint', [[1000, 40], [15000, 600], [50000, 3400], [100000, 8400], [1000000, 98400], [10000000, 818400], [20000000, 918400], [50000000, 1218400]]);
  check(KERALA, 'probate', [[10000000, 100000], [10000100, 50000.5]]);
});

test('Kerala: trust property, one fifth of the value with a Rs 5,000 cap (section 28)', () => {
  check(KERALA, 'trust', [[100000, 1000], [500000, 5000]]);
  assert.equal(paise(KERALA, 'trust-no-value', {}), rupees(400));
});

test('Kerala: the two arbitration filings', () => {
  check(KERALA, 'arbitration-award', [[1000000, 10000]]);
  check(KERALA, 'arbitration-appeal', [[1000000, 10000]]);
});

test('Haryana: signed Act above Rs 75 lakh, and the High Court demand of 5 December 2026', () => {
  check(HARYANA, 'plaint', [[100000, 5300], [1000000, 58800], [1171500, 66517.5], [7500000, 206300], [7500001, 206325], [10000000, 218800], [50000000, 418800]]);
});

test('Punjab: every slab boundary, with the maximum printed in the district charts', () => {
  check(PUNJAB, 'plaint', [
    [10000, 250], [20000, 600], [30000, 1050], [40000, 1600], [50000, 2250], [60000, 3000], [75000, 3975],
    [100000, 5350], [200000, 8850], [300000, 11100], [400000, 13350], [500000, 15600], [1000000, 26850],
    [10000000, 229350], [50000000, 1129350],
  ]);
  check(PUNJAB, 'plaint', [[10001, 250.04], [75001, 3975.06], [400100, 13352.25]]);
});

test('Punjab: district fixed fees from the charts, and nothing for the High Court', () => {
  assert.equal(paise(PUNJAB, 'civil-suit', {}), rupees(50));
  assert.equal(paise(PUNJAB, 'cheque-bounce', {}), rupees(50));
  assert.equal(paise(PUNJAB, 'caveat', {}), rupees(25));
  assert.equal(paise(PUNJAB, 'arbitration', { option: 's34' }), rupees(300));
  assert.equal(paise(PUNJAB, 'arbitration', { option: 's9' }), rupees(150));
  assert.equal(paise(PUNJAB, 'arbitration', { option: 's36' }), rupees(200));
  assert.equal(paise(PUNJAB, 'vakalatnama', {}), rupees(10));
  assert.equal(PUNJAB.filings.some((f) => /high court|probate|certificate/i.test(f.group)), false);
  assert.ok(PUNJAB.traps.some((t) => /7 January 2010/.test(t.text)));
  assert.ok(PUNJAB.notConfirmed.some((t) => /75,000/.test(t)));
  assert.ok(PUNJAB.notConfirmed.some((t) => /4,00,000/.test(t)));
});

test('Maharashtra: every row printed under the official table', () => {
  check(MAHARASHTRA, 'plaint', [
    [1000, 200], [5000, 680], [10000, 1430], [20000, 2930], [30000, 3930], [50000, 4930], [100000, 6430],
    [200000, 8430], [300000, 10430], [400000, 12430], [500000, 14430], [600000, 16430], [700000, 18430],
    [800000, 20430], [900000, 22430], [1000000, 24430], [1100000, 26430], [1200000, 27630], [1300000, 28830],
    [1400000, 30030], [1500000, 31230],
  ]);
  check(MAHARASHTRA, 'plaint', [[1001, 212], [1100001, 27630], [10000000, 133230]]);
});

test('Maharashtra: the Rs 3,00,000 maximum, also in the chart and in part fees', () => {
  check(MAHARASHTRA, 'plaint', [[23800000, 298830], [23900000, 300000], [50000000, 300000]]);
  check(MAHARASHTRA, 'declaration', [[50000000, 75000]]);
  assert.equal(scaleFeePaise(MAHARASHTRA.scales.main, 50000000), rupees(300000));
});

test('Maharashtra: probate slabs with the Rs 75,000 maximum', () => {
  assert.equal(paise(MAHARASHTRA, 'probate', { value: 1000 }), 0);
  check(MAHARASHTRA, 'probate', [[1001, 20.02], [50000, 1000], [200000, 7000], [300000, 13000], [400000, 20500], [2000000, 75000]]);
  const summary = feeSummary(MAHARASHTRA, getFiling(MAHARASHTRA, 'probate'));
  assert.doesNotMatch(summary, /Plaint fee scale/);
  assert.match(summary, /75,000/);
});

test('Maharashtra: cheque complaint steps and Rs 1,50,000 maximum', () => {
  check(MAHARASHTRA, 'cheque-bounce', [[10000, 200], [10001, 400], [100000, 2000], [100001, 2200], [7500000, 150000], [50000000, 150000]]);
});

test('Maharashtra: valuation rules and fixed fees', () => {
  check(MAHARASHTRA, 'declaration', [[1000, 100], [100000, 1607.5]]);
  check(MAHARASHTRA, 'declaration-injunction', [[100000, 3215]]);
  check(MAHARASHTRA, 'declaration-possession', [[100000, 6430]]);
  check(MAHARASHTRA, 'land-acquisition', [[1000, 100], [100000, 3215]]);
  check(MAHARASHTRA, 'probate-application', [[2000, 10], [2001, 30], [5000, 30], [5001, 50]]);
  assert.equal(paise(MAHARASHTRA, 'writ', { option: 'other' }), rupees(125));
  assert.equal(paise(MAHARASHTRA, 'writ', { option: 'rights' }), rupees(250));
  assert.equal(paise(MAHARASHTRA, 'vakalatnama', { option: 'high-court' }), rupees(15));
  assert.equal(MAHARASHTRA.filings.some((f) => f.id === 'succession-certificate'), false);
});

test('Rajasthan: the base amount printed in each of the 16 clauses', () => {
  check(RAJASTHAN, 'plaint', [
    [15000, 375], [75000, 4875], [250000, 17125], [500000, 33375], [750000, 48375], [1000000, 62125],
    [1500000, 87125], [2000000, 109625], [2500000, 129625], [3000000, 147125], [4000000, 177125],
    [10000000, 327125], [15000000, 427125], [20000000, 502125], [30000000, 602125],
  ]);
  check(RAJASTHAN, 'plaint', [[100000, 6625], [50000000, 702125]]);
  assert.equal(RAJASTHAN.scales.main.bands.length, 16);
});

test('Rajasthan: a fraction of a rupee rounds up, and there is no maximum', () => {
  check(RAJASTHAN, 'plaint', [[101, 3], [15001, 376], [300000001, 1952126]]);
});

test('Rajasthan: defamation maximum, floors and fixed fees', () => {
  check(RAJASTHAN, 'defamation', [[100000, 6625], [5000000, 25000]]);
  check(RAJASTHAN, 'injunction-title', [[100, 8]]);
  check(RAJASTHAN, 'injunction-other', [[100, 10]]);
  check(RAJASTHAN, 'declaration-only', [[100, 20]]);
  check(RAJASTHAN, 'declaration-other', [[100, 25]]);
  check(RAJASTHAN, 'partition-possession', [[5000, 30], [5001, 100], [10000, 100], [10001, 200]]);
  check(RAJASTHAN, 'not-otherwise-provided', [[999, 10], [1000, 30], [3000, 30], [3001, 100], [5000, 100], [10000, 200], [10001, 300]]);
  check(RAJASTHAN, 'probate', [[1001, 21], [5000, 100], [5001, 151], [1000000, 30000]]);
  check(RAJASTHAN, 'succession-certificate', [[5000, 100], [5001, 151]]);
  // Schedule I, Article 6 charges estates that exceed Rs 1,000 only, so there is no fee at or below it.
  check(RAJASTHAN, 'probate', [[1000, 0]]);
  assert.equal(paise(RAJASTHAN, 'writ', {}), rupees(25));
  assert.equal(paise(RAJASTHAN, 'matrimonial', {}), rupees(20));
});

test('Maharashtra says assessed land is not valued at market value', () => {
  for (const id of ['declaration', 'declaration-injunction', 'declaration-possession', 'possession-sra', 'fiduciary-possession', 'partition']) {
    const fee = MAHARASHTRA.filings.find((f) => f.id === id)!.fee;
    assert.ok(fee.kind === 'scale' && /survey assessment/.test(fee.input.help ?? ''), id);
  }
});

test('Punjab does not promise a fixed fee for suits charged by value', () => {
  const suit = PUNJAB.filings.find((f) => f.id === 'civil-suit')!;
  assert.match(suit.hint ?? '', /may be charged by value/);
  assert.ok(PUNJAB.notConfirmed.some((item) => item.includes('section 7')));
});
